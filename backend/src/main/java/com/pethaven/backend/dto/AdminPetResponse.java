package com.pethaven.backend.dto;

import com.pethaven.backend.entity.*;
import java.time.Instant;

// FR-056: one row in the administrator's listings table
public record AdminPetResponse(
        Long petId,
        String name,
        Species species,
        String breed,
        String primaryPhotoUrl,
        Long shelterId,
        String shelterName,
        PetStatus status,
        ModerationStatus moderationStatus,
        String suspensionReason,
        Instant createdAt
) {
    public static AdminPetResponse from(Pet p, String suspensionReason) {
        String photo = p.getPhotos().stream()
                .filter(PetPhoto::isPrimaryPhoto)
                .map(PetPhoto::getSecureUrl)
                .findFirst()
                .orElse(p.getPhotos().isEmpty() ? null : p.getPhotos().get(0).getSecureUrl());
        return new AdminPetResponse(
                p.getPetId(), p.getName(), p.getSpecies(), p.getBreed(), photo,
                p.getShelter().getShelterId(), p.getShelter().getOrganizationName(),
                p.getStatus(), p.getModerationStatus(),
                p.getModerationStatus() == ModerationStatus.SUSPENDED ? suspensionReason : null,
                p.getCreatedAt());
    }
}