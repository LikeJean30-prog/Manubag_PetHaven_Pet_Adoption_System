package com.pethaven.backend.repository;

import com.pethaven.backend.entity.ModerationAction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModerationActionRepository extends JpaRepository<ModerationAction, Long> {

    List<ModerationAction> findTop100ByOrderByCreatedAtDesc();          // FR-062: latest actions

    List<ModerationAction> findByPet_PetIdOrderByCreatedAtDesc(Long petId);
}