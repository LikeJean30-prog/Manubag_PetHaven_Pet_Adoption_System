package com.pethaven.backend.dto;

import com.pethaven.backend.entity.HousingType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApplicationRequest(
        @NotNull(message = "Pet is required.")
        Long petId,

        @NotBlank(message = "Please tell the shelter why you want to adopt.")
        @Size(max = 1000, message = "Reason must be at most 1,000 characters.")
        String reason,

        @NotNull(message = "Housing type is required.")
        HousingType housingType,

        @NotBlank(message = "Household details are required.")
        @Size(max = 1000, message = "Household details must be at most 1,000 characters.")
        String householdDetails,

        @Size(max = 500, message = "Other pets must be at most 500 characters.")
        String otherPets,

        @Size(max = 1000, message = "Prior experience must be at most 1,000 characters.")
        String priorExperience,

        @AssertTrue(message = "Please confirm that your answers are true.")
        boolean confirmed
) {}