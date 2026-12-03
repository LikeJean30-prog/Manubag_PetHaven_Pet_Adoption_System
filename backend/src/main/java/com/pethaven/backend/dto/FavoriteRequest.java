package com.pethaven.backend.dto;

import jakarta.validation.constraints.NotNull;

public record FavoriteRequest(
        @NotNull(message = "Pet is required.")
        Long petId
) {
}