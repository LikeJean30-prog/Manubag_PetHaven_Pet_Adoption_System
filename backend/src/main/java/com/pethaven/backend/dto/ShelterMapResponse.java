package com.pethaven.backend.dto;

import com.pethaven.backend.entity.OrganizationType;
import com.pethaven.backend.entity.Shelter;
import java.math.BigDecimal;

// FR-041, FR-042: one map marker and its info window
public record ShelterMapResponse(
        Long shelterId,
        String name,
        OrganizationType organizationType,
        String address,
        String contactNumber,
        BigDecimal latitude,
        BigDecimal longitude,
        long availablePets
) {
    public static ShelterMapResponse from(Shelter s, long availablePets) {
        return new ShelterMapResponse(
                s.getShelterId(), s.getOrganizationName(), s.getOrganizationType(), s.getAddress(),
                s.getContactNumber(), s.getLatitude(), s.getLongitude(), availablePets);
    }
}
