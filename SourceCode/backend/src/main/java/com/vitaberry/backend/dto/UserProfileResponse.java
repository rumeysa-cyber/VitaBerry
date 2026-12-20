package com.vitaberry.backend.dto;

public record UserProfileResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String role
) {
}