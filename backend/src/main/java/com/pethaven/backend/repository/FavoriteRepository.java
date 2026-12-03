package com.pethaven.backend.repository;

import com.pethaven.backend.entity.Favorite;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    List<Favorite> findByAdopter_UserIdOrderByCreatedAtDesc(Long adopterId);

    Optional<Favorite> findByAdopter_UserIdAndPet_PetId(Long adopterId, Long petId);

    @Query("select f.pet.petId from Favorite f where f.adopter.userId = :adopterId")
    List<Long> findPetIdsByAdopterId(@Param("adopterId") Long adopterId);
}