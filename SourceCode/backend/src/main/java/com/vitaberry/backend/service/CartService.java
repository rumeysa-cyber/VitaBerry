
package com.vitaberry.backend.service;

import com.vitaberry.backend.dto.AddToCartRequest;
import com.vitaberry.backend.dto.UpdateCartRequest;
import com.vitaberry.backend.dto.CartItemResponse;
import com.vitaberry.backend.dto.CartResponse;

import com.vitaberry.backend.entity.CartItem;
import com.vitaberry.backend.entity.Product;
import com.vitaberry.backend.entity.User;

import com.vitaberry.backend.repository.CartItemRepository;
import com.vitaberry.backend.repository.ProductRepository;
import com.vitaberry.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import com.vitaberry.backend.dto.MergeCartRequest;
import java.util.Map;
import java.util.LinkedHashMap;
import com.vitaberry.backend.entity.CartMerge;
import com.vitaberry.backend.repository.CartMergeRepository;
import java.util.UUID;

@Service
@Transactional
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartMergeRepository cartMergeRepository;

    public CartService(
        CartItemRepository cartItemRepository,
        ProductRepository productRepository,
        UserRepository userRepository,
        CartMergeRepository cartMergeRepository) {

    this.cartItemRepository = cartItemRepository;
    this.productRepository = productRepository;
    this.userRepository = userRepository;
    this.cartMergeRepository = cartMergeRepository;
}
    // Find current user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }
    private User getUserForUpdate(String email) {

    return userRepository.findByEmailForUpdate(email)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found"));
}

    // Get shopping cart
    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {

        User user = getUser(email);

        return buildCartResponse(user.getId());
    }

    // Add product to cart
    public CartResponse addToCart(
            String email,
            AddToCartRequest request) {

        validateQuantity(request.quantity());

        if (request.productId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product ID is required");
        }

        User user = getUserForUpdate(email);

        Product product = productRepository
                .findById(request.productId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        CartItem cartItem = cartItemRepository
                .findByUserIdAndProductId(
                    user.getId(), product.getId())
                .orElseGet(() -> {

                    CartItem newItem = new CartItem();
                    newItem.setUser(user);
                    newItem.setProduct(product);
                    newItem.setQuantity(0);

                    return newItem;
                });

        long newQuantity = (long) cartItem.getQuantity()
                + request.quantity();

        validateStock(product, newQuantity);

        cartItem.setQuantity((int) newQuantity);

        cartItemRepository.save(cartItem);

        return buildCartResponse(user.getId());
    }

   
    // Merge guest cart with customer cart
    public CartResponse mergeCart(
            String email,
            MergeCartRequest request) {

        User user = getUserForUpdate(email);

        // Validate merge ID
        String mergeId;

        try {
            mergeId = UUID.fromString(
                    request.mergeId()
            ).toString();

        } catch (IllegalArgumentException |
                 NullPointerException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid merge ID");
        }

        // Prevent duplicate cart merges
        if (cartMergeRepository.existsByUserIdAndMergeId(
                user.getId(), mergeId)) {

            return buildCartResponse(user.getId());
        }

        if (request.items() == null ||
                request.items().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Guest cart is empty");
        }

        Map<Long, Long> mergedItems =
                new LinkedHashMap<>();

        // Validate and combine duplicate products
        for (AddToCartRequest item : request.items()) {

            if (item == null || item.productId() == null) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product ID is required");
            }

            validateQuantity(item.quantity());

            mergedItems.merge(
                    item.productId(),
                    item.quantity().longValue(),
                    Long::sum);
        }

        // Merge products into customer cart
        for (Map.Entry<Long, Long> entry :
                mergedItems.entrySet()) {

            Product product = productRepository
                    .findById(entry.getKey())
                    .orElseThrow(() ->
                        new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found"));

            CartItem cartItem = cartItemRepository
                    .findByUserIdAndProductId(
                        user.getId(), product.getId())
                    .orElseGet(() -> {

                        CartItem newItem = new CartItem();

                        newItem.setUser(user);
                        newItem.setProduct(product);
                        newItem.setQuantity(0);

                        return newItem;
                    });

            long newQuantity =
                    (long) cartItem.getQuantity()
                    + entry.getValue();

            validateStock(product, newQuantity);

            cartItem.setQuantity((int) newQuantity);

            cartItemRepository.save(cartItem);
        }

        // Save successful merge operation
        CartMerge cartMerge = new CartMerge();

        cartMerge.setUser(user);
        cartMerge.setMergeId(mergeId);

        cartMergeRepository.save(cartMerge);

        return buildCartResponse(user.getId());
    }


    // Update product quantity
    public CartResponse updateCartItem(
            String email,
            Long cartItemId,
            UpdateCartRequest request) {

        validateQuantity(request.quantity());

        User user = getUserForUpdate(email);

        CartItem cartItem = cartItemRepository
                .findByIdAndUserId(
                    cartItemId, user.getId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cart item not found"));

        validateStock(
                cartItem.getProduct(),
                request.quantity());

        cartItem.setQuantity(request.quantity());

        cartItemRepository.save(cartItem);

        return buildCartResponse(user.getId());
    }

    // Remove product from cart
    public CartResponse removeCartItem(
            String email,
            Long cartItemId) {

        User user = getUserForUpdate(email);

        CartItem cartItem = cartItemRepository
                .findByIdAndUserId(
                    cartItemId, user.getId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cart item not found"));

        cartItemRepository.delete(cartItem);

        return buildCartResponse(user.getId());
    }

    // Clear shopping cart
    public CartResponse clearCart(String email) {

        User user = getUserForUpdate(email);
        cartItemRepository.deleteByUserId(user.getId());

        return buildCartResponse(user.getId());
    }

    // Validate quantity
    private void validateQuantity(Integer quantity) {

        if (quantity == null || quantity <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero");
        }
    }

    // Validate product stock
    private void validateStock(
            Product product, long quantity) {

        if (!Boolean.TRUE.equals(product.getActive())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is not available");
        }

        if (product.getStock() == null ||
                quantity > product.getStock()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock");
        }
    }

    // Convert entity to DTO
    private CartItemResponse toCartItemResponse(
            CartItem item) {

        Product product = item.getProduct();

        BigDecimal subtotal = product.getPrice()
                .multiply(
                    BigDecimal.valueOf(item.getQuantity()));

        return new CartItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getImage(),
                product.getWeight(),
                product.getUnit(),
                product.getPrice(),
                item.getQuantity(),
                subtotal,
                product.getStock()
        );
    }

    // Calculate cart totals
    private CartResponse buildCartResponse(Long userId) {

        List<CartItemResponse> items =
                cartItemRepository.findByUserId(userId)
                        .stream()
                        .map(this::toCartItemResponse)
                        .toList();

        int totalItems = items.stream()
                .mapToInt(CartItemResponse::quantity)
                .sum();

        BigDecimal totalPrice = items.stream()
                .map(CartItemResponse::subtotal)
                .reduce(
                    BigDecimal.ZERO,
                    BigDecimal::add);

        return new CartResponse(
                items,
                totalItems,
                totalPrice
        );
    }
}
