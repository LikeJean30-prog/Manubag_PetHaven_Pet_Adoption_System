package com.pethaven.backend.dto;

import com.pethaven.backend.entity.*;

public record PetCardResponse(
        Long petId,
        String name,
        Species species,
        String breed,
        Integer ageMonths,
        PetSex sex,
        PetSize size,
        String primaryPhotoUrl,
        String shelterName,
        String shelterAddress
) {
    public static PetCardResponse from(Pet p) {
        String photo = p.getPhotos().stream()
                .filter(PetPhoto::isPrimaryPhoto)
                .map(PetPhoto::getSecureUrl)
                .findFirst()
                .orElse(p.getPhotos().isEmpty() ? null : p.getPhotos().get(0).getSecureUrl());
        return new PetCardResponse(
                p.getPetId(), p.getName(), p.getSpecies(), p.getBreed(), p.getAgeMonths(),
                p.getSex(), p.getSize(), photo,
                p.getShelter().getOrganizationName(), p.getShelter().getAddress());
    }
}