package com.pethaven.backend.dto;

import com.pethaven.backend.entity.ApplicationStatus;
import com.pethaven.backend.entity.PetStatus;
import java.util.Map;

// FR-058: dashboard numbers, computed from pet, adoption_application and shelter
public record AdminStatsResponse(
        Map<PetStatus, Long> listingsByStatus,
        long totalListings,
        long suspendedListings,
        Map<ApplicationStatus, Long> applicationsByStatus,
        long totalApplications,
        long completedAdoptions,
        long verifiedShelters,
        long pendingShelters
) {
}