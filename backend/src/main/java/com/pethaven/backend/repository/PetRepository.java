package com.pethaven.backend.repository;

import com.pethaven.backend.entity.Pet;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PetRepository extends JpaRepository<Pet, Long>, JpaSpecificationExecutor<Pet> {

    List<Pet> findByShelter_ShelterIdOrderByCreatedAtDesc(Long shelterId);
}