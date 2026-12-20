
package com.vitaberry.backend.dto;

public record AuthResponse(
        String token,
        Long userId,
        String firstName,
        String lastName,
        String email,
        String role
) {
}
