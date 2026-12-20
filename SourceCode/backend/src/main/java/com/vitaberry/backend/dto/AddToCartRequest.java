
package com.vitaberry.backend.dto;

public record AddToCartRequest(
        Long productId,
        Integer quantity
) {
}
