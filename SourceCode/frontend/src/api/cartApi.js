
import api from './axios';

export const getCart = async () => {
  const response = await api.get('/cart');
  return response.data;
};

export const addToCart = async (productId, quantity) => {
  const response = await api.post('/cart/items', {
    productId,
    quantity,
  });

  return response.data;
};

export const updateCartItem = async (cartItemId, quantity) => {
  const response = await api.put(
    `/cart/items/${cartItemId}`,
    { quantity }
  );

  return response.data;
};

export const removeCartItem = async (cartItemId) => {
  await api.delete(`/cart/items/${cartItemId}`);
};

export const clearCart = async () => {
  await api.delete('/cart');
};
export const mergeCart = async (mergeId, items) => {
  const response = await api.post('/cart/merge', {
    mergeId,
    items,
  });

  return response.data;
};