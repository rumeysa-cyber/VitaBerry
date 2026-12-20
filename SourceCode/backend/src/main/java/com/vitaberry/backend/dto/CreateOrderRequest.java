
package com.vitaberry.backend.dto;

public record CreateOrderRequest(
        Long addressId,
        String shippingAddress,
        String phone,
        String note
) {
}
