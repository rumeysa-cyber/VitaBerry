
package com.vitaberry.backend.dto;

import java.time.LocalDateTime;

public record AddressResponse(
        Long id,
        String title,
        String fullName,
        String phone,
        String city,
        String district,
        String neighborhood,
        String addressLine,
        String postalCode,
        Boolean defaultAddress,
        LocalDateTime createdAt
) {
}
