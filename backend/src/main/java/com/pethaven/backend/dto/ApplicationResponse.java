package com.pethaven.backend.dto;

import com.pethaven.backend.entity.*;
import java.time.Instant;

public record ApplicationResponse(
        Long applicationId,
        ApplicationStatus status,
        Instant createdAt,
        Instant decidedAt,
        String remarks,
        Long petId,
        String petName,
        String petPhotoUrl,
        PetStatus petStatus,
        String shelterName,
        String reason,
        HousingType housingType,
        String householdDetails,
        String otherPets,
        String priorExperience,
        String adopterName,
        String adopterEmail,
        String adopterPhone
) {
    public static ApplicationResponse from(AdoptionApplication a) {
        Pet p = a.getPet();
        User u = a.getAdopter();
        String photo = p.getPhotos().stream()
                .filter(PetPhoto::isPrimaryPhoto)
                .map(PetPhoto::getSecureUrl)
                .findFirst()
                .orElse(p.getPhotos().isEmpty() ? null : p.getPhotos().get(0).getSecureUrl());
        return new ApplicationResponse(
                a.getApplicationId(), a.getStatus(), a.getCreatedAt(), a.getDecidedAt(), a.getRemarks(),
                p.getPetId(), p.getName(), photo, p.getStatus(), p.getShelter().getOrganizationName(),
                a.getReason(), a.getHousingType(), a.getHouseholdDetails(), a.getOtherPets(), a.getPriorExperience(),
                u.getFirstName() + " " + u.getLastName(), u.getEmail(), u.getPhoneNumber());
    }
}