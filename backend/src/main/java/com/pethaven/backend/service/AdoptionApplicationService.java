package com.pethaven.backend.service;

import com.pethaven.backend.dto.ApplicationRequest;
import com.pethaven.backend.dto.ApplicationResponse;
import com.pethaven.backend.dto.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.pethaven.backend.dto.DecisionRequest;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.exception.BusinessRuleException;
import com.pethaven.backend.exception.ConflictException;
import com.pethaven.backend.repository.AdoptionApplicationRepository;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.ShelterRepository;
import com.pethaven.backend.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdoptionApplicationService {

    private static final List<ApplicationStatus> OPEN =
            List.of(ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW);

    private final AdoptionApplicationRepository applicationRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final ShelterRepository shelterRepository;
    private final NotificationService notificationService;

    public AdoptionApplicationService(AdoptionApplicationRepository applicationRepository,
                                      PetRepository petRepository,
                                      UserRepository userRepository,
                                      ShelterRepository shelterRepository,
                                      NotificationService notificationService) {
        this.applicationRepository = applicationRepository;
        this.petRepository = petRepository;
        this.userRepository = userRepository;
        this.shelterRepository = shelterRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ApplicationResponse submit(Long userId, ApplicationRequest req) {
        Pet pet = petRepository.findById(req.petId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found."));

        if (pet.getStatus() != PetStatus.AVAILABLE
                || pet.getModerationStatus() != ModerationStatus.ACTIVE
                || pet.getShelter().getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new BusinessRuleException("petId", "This pet is no longer available for adoption.");
        }

        applicationRepository.findFirstByAdopter_UserIdAndPet_PetIdAndStatusIn(userId, pet.getPetId(), OPEN)
                .ifPresent(existing -> {
                    throw new ConflictException("petId", "You already applied for " + pet.getName()
                            + ". Your application is " + label(existing.getStatus()) + ".");
                });

        User adopter = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));

        AdoptionApplication application = new AdoptionApplication();
        application.setPet(pet);
        application.setAdopter(adopter);
        application.setReason(req.reason().trim());
        application.setHousingType(req.housingType());
        application.setHouseholdDetails(req.householdDetails().trim());
        application.setOtherPets(trimToNull(req.otherPets()));
        application.setPriorExperience(trimToNull(req.priorExperience()));
        application.setConfirmed(true);
        AdoptionApplication saved = applicationRepository.save(application);
        notificationService.newApplication(saved);                         // FR-052
        return ApplicationResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> listMine(Long userId) {
        return applicationRepository.findByAdopter_UserIdOrderByCreatedAtDesc(userId)
                .stream().map(ApplicationResponse::from).toList();
    }

    @Transactional
    public ApplicationResponse withdraw(Long userId, Long applicationId) {
        AdoptionApplication application = find(applicationId);
        if (!application.getAdopter().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only withdraw your own applications.");
        }
        if (!OPEN.contains(application.getStatus())) {
            throw new BusinessRuleException("status", "Only submitted or under-review applications can be withdrawn.");
        }
        application.setStatus(ApplicationStatus.WITHDRAWN);
        return ApplicationResponse.from(applicationRepository.saveAndFlush(application));
    }

    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> listForShelter(Long userId, ApplicationStatus status, int page, int size) {
        Shelter shelter = shelterRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shelter profile not found."));
        Pageable pageable = Paging.of(page, size, Paging.newestFirst());       // hardening: paginated
        Page<AdoptionApplication> applications = status == null
                ? applicationRepository.findByPet_Shelter_ShelterId(shelter.getShelterId(), pageable)
                : applicationRepository.findByPet_Shelter_ShelterIdAndStatus(shelter.getShelterId(), status, pageable);
        return PageResponse.from(applications, ApplicationResponse::from);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getForShelter(Long userId, Long applicationId) {
        return ApplicationResponse.from(findOwnedByShelter(userId, applicationId));
    }

    @Transactional
    public ApplicationResponse decide(Long userId, Long applicationId, DecisionRequest req) {
        AdoptionApplication application = findOwnedByShelter(userId, applicationId);
        if (!OPEN.contains(application.getStatus())) {
            throw new ConflictException("decision",
                    "This application is already " + label(application.getStatus()) + ".");
        }

        User reviewer = userRepository.getReferenceById(userId);
        String remarks = trimToNull(req.remarks());
        Instant now = Instant.now();

        switch (req.decision()) {
            case UNDER_REVIEW -> {
                if (application.getStatus() != ApplicationStatus.SUBMITTED) {
                    throw new ConflictException("decision", "This application is already under review.");
                }
                application.setStatus(ApplicationStatus.UNDER_REVIEW);
                if (remarks != null) {
                    application.setRemarks(remarks);
                }
            }
            case REJECTED -> {
                if (remarks == null || remarks.length() < 10) {
                    throw new BusinessRuleException("remarks", "Please give a reason of at least 10 characters.");
                }
                application.setStatus(ApplicationStatus.REJECTED);
                application.setRemarks(remarks);
                application.setReviewedBy(reviewer);
                application.setDecidedAt(now);
            }
            case APPROVED -> {
                Pet pet = application.getPet();
                if (pet.getStatus() != PetStatus.AVAILABLE) {
                    throw new BusinessRuleException("decision", "This pet is no longer available.");
                }
                application.setStatus(ApplicationStatus.APPROVED);
                application.setRemarks(remarks);
                application.setReviewedBy(reviewer);
                application.setDecidedAt(now);
                pet.setStatus(PetStatus.ADOPTED);

                for (AdoptionApplication other : applicationRepository
                        .findByPet_PetIdAndStatusInAndApplicationIdNot(pet.getPetId(), OPEN, application.getApplicationId())) {
                    other.setStatus(ApplicationStatus.REJECTED);
                    other.setRemarks("Pet already adopted");
                    other.setReviewedBy(reviewer);
                    other.setDecidedAt(now);
                    notificationService.applicationStatusChanged(other);            // FR-048
                }
            }
            default -> throw new BusinessRuleException("decision", "Choose Under review, Approved or Rejected.");
        }

        AdoptionApplication saved = applicationRepository.saveAndFlush(application);
        notificationService.applicationStatusChanged(saved);                  // FR-048, FR-049
        return ApplicationResponse.from(saved);
    }

    private AdoptionApplication find(Long applicationId) {
        return applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found."));
    }

    private AdoptionApplication findOwnedByShelter(Long userId, Long applicationId) {
        AdoptionApplication application = find(applicationId);
        if (!application.getPet().getShelter().getUser().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You can only review applications for your own pets.");
        }
        return application;
    }

    private static String label(ApplicationStatus status) {
        return status.name().toLowerCase().replace('_', ' ');
    }

    private static String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}