package com.pethaven.backend.service;

import com.pethaven.backend.dto.AdminStatsResponse;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.repository.AdoptionApplicationRepository;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.ShelterRepository;
import java.util.EnumMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// FR-058: statistics are computed from PET, ADOPTION_APPLICATION and SHELTER (no extra table)
@Service
public class AdminStatsService {

    private final PetRepository petRepository;
    private final AdoptionApplicationRepository applicationRepository;
    private final ShelterRepository shelterRepository;

    public AdminStatsService(PetRepository petRepository,
                             AdoptionApplicationRepository applicationRepository,
                             ShelterRepository shelterRepository) {
        this.petRepository = petRepository;
        this.applicationRepository = applicationRepository;
        this.shelterRepository = shelterRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        Map<PetStatus, Long> listings = new EnumMap<>(PetStatus.class);
        for (PetStatus s : PetStatus.values()) {
            listings.put(s, petRepository.countByStatus(s));
        }

        Map<ApplicationStatus, Long> applications = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus s : ApplicationStatus.values()) {
            applications.put(s, applicationRepository.countByStatus(s));
        }

        return new AdminStatsResponse(
                listings,
                petRepository.count(),
                petRepository.countByModerationStatus(ModerationStatus.SUSPENDED),
                applications,
                applicationRepository.count(),
                applications.get(ApplicationStatus.APPROVED),
                shelterRepository.countByVerificationStatus(VerificationStatus.VERIFIED),
                shelterRepository.countByVerificationStatus(VerificationStatus.PENDING));
    }
}