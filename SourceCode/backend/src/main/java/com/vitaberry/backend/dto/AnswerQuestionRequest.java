package com.vitaberry.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerQuestionRequest(

        @NotBlank
        @Size(max = 2000)
        String answer

) {
}