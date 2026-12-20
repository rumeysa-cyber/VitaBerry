
package com.vitaberry.backend.dto;

public record AddressRequest(
        String title,
        String fullName,
        String phone,
        String city,
        String district,
        String neighborhood,
        String addressLine,
        String postalCode,
        Boolean defaultAddress
) {
}
