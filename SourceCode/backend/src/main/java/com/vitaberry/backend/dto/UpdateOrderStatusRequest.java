
package com.vitaberry.backend.dto;

import com.vitaberry.backend.entity.OrderStatus;

public record UpdateOrderStatusRequest(
        OrderStatus status
) {
}
