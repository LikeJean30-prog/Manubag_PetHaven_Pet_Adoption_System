package com.pethaven.backend.service;

import com.pethaven.backend.dto.PageResponse;

import com.pethaven.backend.dto.AdminPetResponse;
import com.pethaven.backend.dto.ModerationActionResponse;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.exception.BusinessRuleException;
import com.pethaven.backend.repository.ModerationActionRepository;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminPetService {

    private final PetRepository petRepository;
    private final ModerationActionRepository actionRepository;
    private final UserRepository userRepository;

    public AdminPetService(PetRepository petRepository,
                           ModerationActionRepository actionRepository,
                           UserRepository userRepository) {
        this.petRepository = petRepository;
        this.actionRepository = actionRepository;
        this.userRepository = userRepository;
    }

    // FR-056: all listings, filtered by shelter, pet status and moderation status
    @Transactional(readOnly = true)
    public PageResponse<AdminPetResponse> list(Long shelterId, PetStatus status, ModerationStatus moderationStatus,
                                              int page, int size) {
        Specification<Pet> filter = (root, query, cb) -> {
            List<Predicate> rules = new ArrayList<>();
            if (shelterId != null) {
                rules.add(cb.equal(root.get("shelter").get("shelterId"), shelterId));
            }
            if (status != null) {
                rules.add(cb.equal(root.get("status"), status));
            }
            if (moderationStatus != null) {
                rules.add(cb.equal(root.get("moderationStatus"), moderationStatus));
            }
            return cb.and(rules.toArray(new Predicate[0]));
        };
        return PageResponse.from(                                              // hardening: paginated
                petRepository.findAll(filter, Paging.of(page, size, Paging.newestFirst())),
                p -> AdminPetResponse.from(p, latestSuspendReason(p)));
    }

    // FR-057: suspend with a required reason; hidden from the catalog and logged
    @Transactional
    public AdminPetResponse suspend(Long adminId, Long petId, String reason) {
        Pet pet = findPet(petId);
        if (pet.getModerationStatus() == ModerationStatus.SUSPENDED) {
            throw new BusinessRuleException("reason", "This listing is already suspended.");
        }
        String cleanReason = reason.trim();
        pet.setModerationStatus(ModerationStatus.SUSPENDED);
        actionRepository.save(new ModerationAction(pet, admin(adminId), ModerationActionType.SUSPEND, cleanReason));
        return AdminPetResponse.from(pet, cleanReason);
    }

    // FR-059: reinstate restores moderation status ACTIVE; also logged
    @Transactional
    public AdminPetResponse reinstate(Long adminId, Long petId) {
        Pet pet = findPet(petId);
        if (pet.getModerationStatus() != ModerationStatus.SUSPENDED) {
            throw new BusinessRuleException("petId", "Only suspended listings can be reinstated.");
        }
        pet.setModerationStatus(ModerationStatus.ACTIVE);
        actionRepository.save(new ModerationAction(pet, admin(adminId), ModerationActionType.REINSTATE, null));
        return AdminPetResponse.from(pet, null);
    }

    // FR-062: moderation log, newest first
    @Transactional(readOnly = true)
    public List<ModerationActionResponse> log() {
        return actionRepository.findTop100ByOrderByCreatedAtDesc().stream()
                .map(ModerationActionResponse::from)
                .toList();
    }

    private Pet findPet(Long petId) {
        return petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found."));
    }

    private User admin(Long adminId) {
        return userRepository.findById(adminId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }

    private String latestSuspendReason(Pet pet) {
        if (pet.getModerationStatus() != ModerationStatus.SUSPENDED) {
            return null;
        }
        return actionRepository.findByPet_PetIdOrderByCreatedAtDesc(pet.getPetId()).stream()
                .filter(a -> a.getAction() == ModerationActionType.SUSPEND)
                .map(ModerationAction::getReason)
                .findFirst()
                .orElse(null);
    }
}