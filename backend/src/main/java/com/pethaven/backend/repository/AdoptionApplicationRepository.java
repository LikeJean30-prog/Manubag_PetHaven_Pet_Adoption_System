package com.pethaven.backend.repository;

import com.pethaven.backend.entity.AdoptionApplication;
import com.pethaven.backend.entity.ApplicationStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdoptionApplicationRepository extends JpaRepository<AdoptionApplication, Long> {

    Optional<AdoptionApplication> findFirstByAdopter_UserIdAndPet_PetIdAndStatusIn(
            Long adopterId, Long petId, Collection<ApplicationStatus> statuses);

    List<AdoptionApplication> findByAdopter_UserIdOrderByCreatedAtDesc(Long adopterId);

    List<AdoptionApplication> findByPet_Shelter_ShelterIdOrderByCreatedAtDesc(Long shelterId);

    List<AdoptionApplication> findByPet_Shelter_ShelterIdAndStatusOrderByCreatedAtDesc(
            Long shelterId, ApplicationStatus status);

    List<AdoptionApplication> findByPet_PetIdAndStatusInAndApplicationIdNot(
            Long petId, Collection<ApplicationStatus> statuses, Long applicationId);
             long countByStatus(ApplicationStatus status);                      // FR-058
}