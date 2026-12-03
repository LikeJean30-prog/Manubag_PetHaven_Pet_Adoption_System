package com.pethaven.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// FR-057: a reason is required to suspend a listing
public record SuspendRequest(
        @NotBlank(message = "Please give a reason for suspending this listing.")
        @Size(max = 500, message = "Reason must be at most 500 characters.")
        String reason
) {
}