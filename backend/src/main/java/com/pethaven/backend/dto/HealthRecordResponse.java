package com.pethaven.backend.dto;

import com.pethaven.backend.entity.HealthRecord;
import com.pethaven.backend.entity.RecordType;
import java.time.LocalDate;

public record HealthRecordResponse(
        Long recordId,
        RecordType recordType,
        String title,
        LocalDate dateAdministered,
        LocalDate nextDueDate,
        String notes
) {
    public static HealthRecordResponse from(HealthRecord r) {
        return new HealthRecordResponse(
                r.getRecordId(), r.getRecordType(), r.getTitle(),
                r.getDateAdministered(), r.getNextDueDate(), r.getNotes());
    }
}