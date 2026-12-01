package com.pethaven.backend.dto;

import com.pethaven.backend.entity.RecordType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record HealthRecordRequest(
        @NotNull(message = "Record type is required.")
        RecordType recordType,

        @NotBlank(message = "Title is required.")
        @Size(max = 150, message = "Title must be at most 150 characters.")
        String title,

        @NotNull(message = "Date administered is required.")
        @PastOrPresent(message = "Date administered cannot be in the future.")
        LocalDate dateAdministered,

        LocalDate nextDueDate,

        @Size(max = 1000, message = "Notes must be at most 1,000 characters.")
        String notes
) {}