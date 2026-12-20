
import {
  createContext,
  useState,
  useEffect,
  useRef,
} from 'react';

import useAuth from '../hooks/useAuth';
import * as cartApi from '../api/cartApi';

export const CartContext = createContext(null);

const GUEST_CART_KEY = 'vitaberry-cart';
const PENDING_MERGE_KEY = 'vitaberry-pending-merge';

function loadGuestCart() {
  try {
    const savedCart = localStorage.getItem(GUEST_CART_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
}

function loadPendingMerge() {
  const saved = localStorage.getItem(PENDING_MERGE_KEY);

  return saved ? JSON.parse(saved) : null;
}

function prepareGuestMerge(userId) {
  const pending = loadPendingMerge();

  // Retry an unfinished merge with the same ID
  if (pending) {
    if (pending.userId !== userId) {
      throw new Error(
        'Bekleyen sepet aktarımı başka bir müşteri hesabına ait.'
      );
    }

    return pending;
  }

  const guestCart = loadGuestCart();

  if (guestCart.length === 0) return null;

  const items = guestCart.map((item) => ({
    productId: item.id,
    quantity: item.quantity,
  }));

  const merge = {
    userId,
    mergeId: crypto.randomUUID(),
    items,
  };

  localStorage.setItem(
    PENDING_MERGE_KEY,
    JSON.stringify(merge)
  );

  return merge;
}

function normalizeCart(cart) {
  return (cart.items || []).map((item) => ({
    id: item.productId,
    cartItemId: item.id,
    name: item.productName,
    image: item.image,
    weight: item.weight,
    unit: item.unit ?? 'g',
    price: Number(item.price),
    quantity: item.quantity,
    stock: item.availableStock,
  }));
}

export function CartProvider({ children }) {
  const { user, isCustomer, isAdmin } = useAuth();

  return (
    <CartSession
      key={user ? `${user.role}-${user.id}` : 'guest'}
      userId={user?.id}
      isCustomer={isCustomer}
      isAdmin={isAdmin}
    >
      {children}
    </CartSession>
  );
}

function CartSession({
  children,
  userId,
  isCustomer,
  isAdmin,
}) {
  const [cartItems, setCartItems] = useState(() =>
    isCustomer || isAdmin ? [] : loadGuestCart()
  );

  const [loading, setLoading] = useState(isCustomer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const requestLock = useRef(false);
  const active = useRef(true);

  // Load customer cart and merge guest cart
  useEffect(() => {
    active.current = true;

    let cancelled = false;

    const token = sessionStorage.getItem(
      'vitaberry_token'
    );

    function sameSession() {
      return (
        !cancelled &&
        active.current &&
        sessionStorage.getItem('vitaberry_token') === token
      );
    }

    async function loadCart() {
      try {
        setLoading(true);
        setError('');

        let cart = await cartApi.getCart();

        if (!sameSession()) return;

        setCartItems(normalizeCart(cart));

        try {
          const merge = prepareGuestMerge(userId);

          if (merge) {
            cart = await cartApi.mergeCart(
              merge.mergeId,
              merge.items
            );

            if (!sameSession()) return;

            const pending = loadPendingMerge();

            if (
              pending?.mergeId === merge.mergeId &&
              pending?.userId === userId
            ) {
              localStorage.removeItem(GUEST_CART_KEY);
              localStorage.removeItem(PENDING_MERGE_KEY);
            }

            setCartItems(normalizeCart(cart));
          }
        } catch (mergeError) {
          if (!sameSession()) return;

          const status = mergeError.response?.status;

          // A rejected request did not change the server cart
          if (status === 400 || status === 404) {
            const pending = loadPendingMerge();

            if (pending?.userId === userId) {
              localStorage.removeItem(PENDING_MERGE_KEY);
            }
          }

          const message =
            'Misafir sepetiniz aktarılamadı. ' +
            'Ürünleriniz tarayıcıda korunuyor.';

          setError(message);
          window.alert(message);
        }
      } catch {
        if (sameSession()) {
          setError('Sepetiniz yüklenemedi.');
        }
      } finally {
        if (sameSession()) {
          setLoading(false);
        }
      }
    }

    if (isCustomer) {
      loadCart();
    }

    return () => {
      cancelled = true;
      active.current = false;
    };
  }, [isCustomer, userId]);

  // Save guest cart locally
  useEffect(() => {
    if (!isCustomer && !isAdmin) {
      if (!loadPendingMerge()) {
        localStorage.setItem(
          GUEST_CART_KEY,
          JSON.stringify(cartItems)
        );
      }
    }
  }, [cartItems, isCustomer, isAdmin]);

  // Prevent editing an unfinished guest merge
  function canEditGuestCart() {
    if (loadPendingMerge()) {
      window.alert(
        'Bekleyen sepet aktarımını tamamlamak için ' +
        'ilgili müşteri hesabıyla tekrar giriş yapınız.'
      );

      return false;
    }

    return true;
  }

  // Backend cart operations
  async function runCartOperation(operation) {
    if (requestLock.current || loading) return;

    requestLock.current = true;
    setBusy(true);
    setError('');

    const token = sessionStorage.getItem(
      'vitaberry_token'
    );

    function sameSession() {
      return (
        active.current &&
        sessionStorage.getItem('vitaberry_token') === token
      );
    }

    try {
      await operation();

      if (!sameSession()) return;

      const cart = await cartApi.getCart();

      if (sameSession()) {
        setCartItems(normalizeCart(cart));
      }
    } catch (err) {
      if (!sameSession()) return;

      const message = err.response?.data?.message;

      const errorMessage =
        typeof message === 'string'
          ? message
          : 'Sepet işlemi gerçekleştirilemedi.';

      setError(errorMessage);
      window.alert(errorMessage);

      try {
        const cart = await cartApi.getCart();

        if (sameSession()) {
          setCartItems(normalizeCart(cart));
        }
      } catch {
        // Preserve current cart if connection fails
      }
    } finally {
      requestLock.current = false;

      if (sameSession()) {
        setBusy(false);
      }
    }
  }

  // Add product
  async function addToCart(product, quantity = 1) {
    if (product.stock <= 0 || quantity <= 0) return;

    if (isAdmin) {
      window.alert(
        'Alışveriş yapmak için müşteri hesabıyla giriş yapınız.'
      );

      return;
    }

    if (isCustomer) {
      await runCartOperation(() =>
        cartApi.addToCart(product.id, quantity)
      );

      return;
    }

    if (!canEditGuestCart()) return;

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: Math.min(
                  item.quantity + quantity,
                  product.stock
                ),
              }
            : item
        );
      }

      return [
        ...previousItems,
        {
          ...product,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
  }

  // Remove product
  async function removeFromCart(productId) {
    if (isAdmin) return;

    if (isCustomer) {
      const item = cartItems.find(
        (item) => item.id === productId
      );

      if (!item) return;

      await runCartOperation(() =>
        cartApi.removeCartItem(item.cartItemId)
      );

      return;
    }

    if (!canEditGuestCart()) return;

    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => item.id !== productId
      )
    );
  }

  // Update quantity
  async function updateQuantity(productId, quantity) {
    if (isAdmin) return;

    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    if (isCustomer) {
      const item = cartItems.find(
        (item) => item.id === productId
      );

      if (!item) return;

      await runCartOperation(() =>
        cartApi.updateCartItem(
          item.cartItemId,
          quantity
        )
      );

      return;
    }

    if (!canEditGuestCart()) return;

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: Math.min(quantity, item.stock),
            }
          : item
      )
    );
  }

  // Clear shopping cart
  async function clearCart() {
    if (isAdmin) return;

    if (isCustomer) {
      await runCartOperation(() =>
        cartApi.clearCart()
      );

      return;
    }

    if (!canEditGuestCart()) return;

    setCartItems([]);
  }

  // Total product quantity
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Total cart price
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        loading,
        busy,
        error,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
