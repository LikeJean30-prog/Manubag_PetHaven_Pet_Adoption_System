package com.pethaven.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// FR-047: sent by the mobile app after login
public record DeviceTokenRequest(
        @NotBlank(message = "Device token is required.")
        @Size(max = 512, message = "Device token is too long.")
        String token,
        @Size(max = 20)
        String platform
) {
}
