package com.pethaven.backend.service;

import com.pethaven.backend.dto.FavoriteResponse;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.exception.BusinessRuleException;
import com.pethaven.backend.repository.FavoriteRepository;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;

    public FavoriteService(FavoriteRepository favoriteRepository,
                           PetRepository petRepository,
                           UserRepository userRepository) {
        this.favoriteRepository = favoriteRepository;
        this.petRepository = petRepository;
        this.userRepository = userRepository;
    }

    // FR-035: add an AVAILABLE pet; saving it twice keeps one favorite
    @Transactional
    public FavoriteResponse add(Long userId, Long petId) {
        var existing = favoriteRepository.findByAdopter_UserIdAndPet_PetId(userId, petId);
        if (existing.isPresent()) {
            return FavoriteResponse.from(existing.get());
        }

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found."));
        if (pet.getStatus() != PetStatus.AVAILABLE
                || pet.getModerationStatus() != ModerationStatus.ACTIVE
                || pet.getShelter().getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new BusinessRuleException("petId", "Only available pets can be added to favorites.");
        }

        User adopter = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));

        return FavoriteResponse.from(favoriteRepository.save(new Favorite(adopter, pet)));
    }

    // FR-036
    @Transactional
    public void remove(Long userId, Long petId) {
        Favorite favorite = favoriteRepository.findByAdopter_UserIdAndPet_PetId(userId, petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "This pet is not in your favorites."));
        favoriteRepository.delete(favorite);
    }

    // FR-037
    @Transactional(readOnly = true)
    public List<FavoriteResponse> listMine(Long userId) {
        return favoriteRepository.findByAdopter_UserIdOrderByCreatedAtDesc(userId)
                .stream().map(FavoriteResponse::from).toList();
    }

    // FR-038: which pets to show as saved on cards and detail pages
    @Transactional(readOnly = true)
    public List<Long> petIds(Long userId) {
        return favoriteRepository.findPetIdsByAdopterId(userId);
    }
}