package com.vitaberry.backend.dto;

import java.util.List;

public record MergeCartRequest(
        String mergeId,
        List<AddToCartRequest> items
) {
}