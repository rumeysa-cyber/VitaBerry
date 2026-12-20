
package com.vitaberry.backend.dto;

import com.vitaberry.backend.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        Long userId,
        String customerName,
        String customerEmail,
        List<OrderItemResponse> items,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal totalPrice,
        OrderStatus status,
        String shippingAddress,
        String phone,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
