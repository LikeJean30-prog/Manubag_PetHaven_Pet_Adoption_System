package com.pethaven.backend.service;

import com.pethaven.backend.exception.ExternalServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.pethaven.backend.dto.ShelterMapResponse;
import com.pethaven.backend.dto.ShelterSummaryResponse;
import com.pethaven.backend.dto.UpdateShelterProfileRequest;
import com.pethaven.backend.entity.ModerationStatus;
import com.pethaven.backend.entity.PetStatus;
import com.pethaven.backend.entity.Shelter;
import com.pethaven.backend.entity.VerificationStatus;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.ShelterRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ShelterService {

    private static final Logger log = LoggerFactory.getLogger(ShelterService.class);

    private final ShelterRepository shelterRepository;
    private final PetRepository petRepository;
    private final GeocodingService geocodingService;

    public ShelterService(ShelterRepository shelterRepository,
                          PetRepository petRepository,
                          GeocodingService geocodingService) {
        this.shelterRepository = shelterRepository;
        this.petRepository = petRepository;
        this.geocodingService = geocodingService;
    }

    @Transactional(readOnly = true)
    public ShelterSummaryResponse getMyShelter(Long userId) {
        return ShelterSummaryResponse.from(findOwnShelter(userId));
    }

    @Transactional
    public ShelterSummaryResponse updateMyShelter(Long userId, UpdateShelterProfileRequest req) {   // FR-007
        Shelter shelter = findOwnShelter(userId);
        String newAddress = req.address().trim();

        // FR-040: geocode when the address changes (or was never geocoded); an unknown address is rejected
        boolean addressChanged = !newAddress.equalsIgnoreCase(shelter.getAddress());
        if (addressChanged || shelter.getLatitude() == null || shelter.getLongitude() == null) {
            try {
                GeocodingService.GeoPoint point = geocodingService.geocode(newAddress);
                shelter.setLatitude(point.latitude());
                shelter.setLongitude(point.longitude());
            } catch (ExternalServiceException e) {
                // Fallback: save the profile anyway; coordinates are cleared so the next save tries again
                log.warn("Shelter {} saved without map location because geocoding is unavailable", shelter.getShelterId());
                shelter.setLatitude(null);
                shelter.setLongitude(null);
            }
        }

        shelter.setOrganizationName(req.organizationName().trim());
        shelter.setContactNumber(req.contactNumber().trim());
        shelter.setAddress(newAddress);
        shelter.setDescription(req.description() == null || req.description().isBlank()
                ? null : req.description().trim());
        return ShelterSummaryResponse.from(shelter);
    }

    // FR-041, FR-042: verified shelters that have coordinates, with their number of available pets
    @Transactional(readOnly = true)
    public List<ShelterMapResponse> listForMap() {
        return shelterRepository.findByVerificationStatus(VerificationStatus.VERIFIED).stream()
                .filter(s -> s.getLatitude() != null && s.getLongitude() != null)
                .map(s -> ShelterMapResponse.from(s,
                        petRepository.countByShelter_ShelterIdAndStatusAndModerationStatus(
                                s.getShelterId(), PetStatus.AVAILABLE, ModerationStatus.ACTIVE)))
                .toList();
    }

    private Shelter findOwnShelter(Long userId) {
        return shelterRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shelter profile not found."));
    }
}
