package com.vitaberry.backend.dto;

import java.time.LocalDateTime;

public record ProductQuestionResponse(
        Long id,
        Long productId,
        String productName,
        String question,
        String answer,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {
}