package com.pethaven.backend.dto;

import com.pethaven.backend.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DecisionRequest(
        @NotNull(message = "Decision is required.")
        ApplicationStatus decision,

        @Size(max = 1000, message = "Remarks must be at most 1,000 characters.")
        String remarks
) {}