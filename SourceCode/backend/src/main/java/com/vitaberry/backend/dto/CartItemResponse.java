package com.vitaberry.backend.dto;

import java.math.BigDecimal;

public record CartItemResponse(
        Long id,
        Long productId,
        String productName,
        String image,
        Integer weight,
        String unit,
        BigDecimal price,
        Integer quantity,
        BigDecimal subtotal,
        Integer availableStock
) {
}