
package com.vitaberry.backend.controller;

import com.vitaberry.backend.dto.AddToCartRequest;
import com.vitaberry.backend.dto.UpdateCartRequest;
import com.vitaberry.backend.dto.CartResponse;
import com.vitaberry.backend.service.CartService;
import com.vitaberry.backend.dto.MergeCartRequest;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Get shopping cart
    @GetMapping
    public CartResponse getCart(Principal principal) {

        return cartService.getCart(
                principal.getName());
    }

    // Add product to cart
    @PostMapping("/items")
    public CartResponse addToCart(
            Principal principal,
            @RequestBody AddToCartRequest request) {

        return cartService.addToCart(
                principal.getName(),
                request);
    }
// Merge guest cart
@PostMapping("/merge")
public CartResponse mergeCart(
        Principal principal,
        @RequestBody MergeCartRequest request) {

    return cartService.mergeCart(
            principal.getName(),
            request);
}
    // Update product quantity
    @PutMapping("/items/{id}")
    public CartResponse updateCartItem(
            Principal principal,
            @PathVariable Long id,
            @RequestBody UpdateCartRequest request) {

        return cartService.updateCartItem(
                principal.getName(),
                id,
                request);
    }

    // Remove product from cart
    @DeleteMapping("/items/{id}")
    public CartResponse removeCartItem(
            Principal principal,
            @PathVariable Long id) {

        return cartService.removeCartItem(
                principal.getName(),
                id);
    }

    // Clear shopping cart
    @DeleteMapping
    public CartResponse clearCart(
            Principal principal) {

        return cartService.clearCart(
                principal.getName());
    }
}
