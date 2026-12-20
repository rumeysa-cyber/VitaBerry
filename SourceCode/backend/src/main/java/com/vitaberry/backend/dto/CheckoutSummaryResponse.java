package com.vitaberry.backend.dto;

import java.math.BigDecimal;

public record CheckoutSummaryResponse(
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal totalPrice,
        BigDecimal freeShippingThreshold,
        BigDecimal remainingForFreeShipping
) {
}