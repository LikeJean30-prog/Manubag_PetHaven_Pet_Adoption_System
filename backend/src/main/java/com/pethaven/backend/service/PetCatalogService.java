package com.pethaven.backend.service;

import com.pethaven.backend.dto.CatalogPageResponse;
import com.pethaven.backend.dto.PetCardResponse;
import com.pethaven.backend.dto.PetDetailResponse;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.repository.PetRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PetCatalogService {

    public static final int PAGE_SIZE = 12;

    private final PetRepository petRepository;

    public PetCatalogService(PetRepository petRepository) {
        this.petRepository = petRepository;
    }

    @Transactional(readOnly = true)
    public CatalogPageResponse search(Species species, String breed, Integer minAge, Integer maxAge,
                                      PetSize size, String location, String keyword,
                                      Long shelterId, String sort, int page) {
        Sort order = "youngest".equalsIgnoreCase(sort)
                ? Sort.by(Sort.Order.asc("ageMonths"), Sort.Order.desc("createdAt"))
                : Sort.by(Sort.Order.desc("createdAt"));
        Pageable pageable = PageRequest.of(Math.max(page, 0), PAGE_SIZE, order);

        Page<Pet> result = petRepository.findAll(
                catalogFilter(species, breed, minAge, maxAge, size, location, keyword, shelterId), pageable);

        return new CatalogPageResponse(
                result.getContent().stream().map(PetCardResponse::from).toList(),
                result.getNumber(),
                result.getTotalPages(),
                result.getTotalElements(),
                PAGE_SIZE);
    }

    @Transactional(readOnly = true)
    public PetDetailResponse getDetail(Long petId) {
        Pet pet = petRepository.findById(petId)
                .filter(this::isPublic)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "This pet is not available for adoption."));
        return PetDetailResponse.from(pet);
    }

    private boolean isPublic(Pet p) {
        return p.getStatus() == PetStatus.AVAILABLE
                && p.getModerationStatus() == ModerationStatus.ACTIVE
                && p.getShelter().getVerificationStatus() == VerificationStatus.VERIFIED
                && !p.getPhotos().isEmpty();
    }

    private Specification<Pet> catalogFilter(Species species, String breed, Integer minAge, Integer maxAge,
                                             PetSize size, String location, String keyword,
                                             Long shelterId) {
        return (root, query, cb) -> {
            Join<Pet, Shelter> shelter = root.join("shelter");
            List<Predicate> rules = new ArrayList<>();

            rules.add(cb.equal(root.get("status"), PetStatus.AVAILABLE));
            rules.add(cb.equal(root.get("moderationStatus"), ModerationStatus.ACTIVE));
            rules.add(cb.equal(shelter.get("verificationStatus"), VerificationStatus.VERIFIED));
            rules.add(cb.isNotEmpty(root.<List<PetPhoto>>get("photos")));

            if (species != null) {
                rules.add(cb.equal(root.get("species"), species));
            }
            if (shelterId != null) {                                    // FR-045: pets of one shelter
                rules.add(cb.equal(shelter.get("shelterId"), shelterId));
            }
            if (size != null) {
                rules.add(cb.equal(root.get("size"), size));
            }
            if (hasText(breed)) {
                rules.add(cb.like(cb.lower(root.<String>get("breed")), contains(breed)));
            }
            if (minAge != null) {
                rules.add(cb.greaterThanOrEqualTo(root.<Integer>get("ageMonths"), minAge));
            }
            if (maxAge != null) {
                rules.add(cb.lessThanOrEqualTo(root.<Integer>get("ageMonths"), maxAge));
            }
            if (hasText(location)) {
                rules.add(cb.like(cb.lower(shelter.<String>get("address")), contains(location)));
            }
            if (hasText(keyword)) {
                String k = contains(keyword);
                rules.add(cb.or(
                        cb.like(cb.lower(root.<String>get("name")), k),
                        cb.like(cb.lower(root.<String>get("breed")), k),
                        cb.like(cb.lower(root.<String>get("description")), k)));
            }
            return cb.and(rules.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String contains(String value) {
        return "%" + value.trim().toLowerCase() + "%";
    }
}