
package com.vitaberry.backend.dto;

public record LoginRequest(
        String email,
        String password
) {
}
