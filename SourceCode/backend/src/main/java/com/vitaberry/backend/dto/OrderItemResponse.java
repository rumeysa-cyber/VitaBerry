package com.vitaberry.backend.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long productId,
        String productName,
        Integer weight,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
}