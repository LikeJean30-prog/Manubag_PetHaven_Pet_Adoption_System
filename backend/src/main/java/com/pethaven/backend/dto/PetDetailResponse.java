package com.pethaven.backend.dto;

import com.pethaven.backend.entity.OrganizationType;
import com.pethaven.backend.entity.Pet;
import com.pethaven.backend.entity.Shelter;

public record PetDetailResponse(
        PetResponse pet,
        String shelterName,
        OrganizationType organizationType,
        String shelterAddress,
        String shelterContactNumber
) {
    public static PetDetailResponse from(Pet p) {
        Shelter s = p.getShelter();
        return new PetDetailResponse(
                PetResponse.from(p),
                s.getOrganizationName(),
                s.getOrganizationType(),
                s.getAddress(),
                s.getContactNumber());
    }
}