package com.pethaven.backend.repository;

import com.pethaven.backend.entity.Pet;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.pethaven.backend.entity.PetStatus;
import com.pethaven.backend.entity.ModerationStatus;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PetRepository extends JpaRepository<Pet, Long>, JpaSpecificationExecutor<Pet> {

    List<Pet> findByShelter_ShelterIdOrderByCreatedAtDesc(Long shelterId);
    
    long countByStatus(PetStatus status);                              // FR-058

    long countByModerationStatus(ModerationStatus moderationStatus);    // FR-058

    long countByShelter_ShelterIdAndStatusAndModerationStatus(
            Long shelterId, PetStatus status, ModerationStatus moderationStatus);   // FR-042
}
