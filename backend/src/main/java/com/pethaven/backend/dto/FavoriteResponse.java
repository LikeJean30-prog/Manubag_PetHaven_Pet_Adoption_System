package com.pethaven.backend.dto;

import com.pethaven.backend.entity.*;
import java.time.Instant;

public record FavoriteResponse(
        Long favoriteId,
        Long petId,
        String name,
        Species species,
        String breed,
        Integer ageMonths,
        String primaryPhotoUrl,
        String shelterName,
        PetStatus status,           // FR-037: Available, Adopted or Archived
        boolean viewable,           // true when the public detail page can be opened
        Instant savedAt
) {
    public static FavoriteResponse from(Favorite f) {
        Pet p = f.getPet();
        String photo = p.getPhotos().stream()
                .filter(PetPhoto::isPrimaryPhoto)
                .map(PetPhoto::getSecureUrl)
                .findFirst()
                .orElse(p.getPhotos().isEmpty() ? null : p.getPhotos().get(0).getSecureUrl());
        boolean viewable = p.getStatus() == PetStatus.AVAILABLE
                && p.getModerationStatus() == ModerationStatus.ACTIVE
                && p.getShelter().getVerificationStatus() == VerificationStatus.VERIFIED;
        return new FavoriteResponse(
                f.getFavoriteId(), p.getPetId(), p.getName(), p.getSpecies(), p.getBreed(),
                p.getAgeMonths(), photo, p.getShelter().getOrganizationName(),
                p.getStatus(), viewable, f.getCreatedAt());
    }
}