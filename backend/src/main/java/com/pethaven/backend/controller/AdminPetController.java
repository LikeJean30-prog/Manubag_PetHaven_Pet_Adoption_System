package com.pethaven.backend.controller;

import com.pethaven.backend.dto.AdminPetResponse;
import com.pethaven.backend.dto.ModerationActionResponse;
import com.pethaven.backend.dto.PageResponse;
import com.pethaven.backend.dto.SuspendRequest;
import com.pethaven.backend.entity.ModerationStatus;
import com.pethaven.backend.entity.PetStatus;
import com.pethaven.backend.service.AdminPetService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

// /api/admin/** is Admin only (SecurityConfig)
@RestController
@RequestMapping("/api/admin")
public class AdminPetController {

    private final AdminPetService adminPetService;

    public AdminPetController(AdminPetService adminPetService) {
        this.adminPetService = adminPetService;
    }

    @GetMapping("/pets")
    public PageResponse<AdminPetResponse> list(@RequestParam(required = false) Long shelterId,
                                               @RequestParam(required = false) PetStatus status,
                                               @RequestParam(required = false) ModerationStatus moderationStatus,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "20") int size) {
        return adminPetService.list(shelterId, status, moderationStatus, page, size);
    }

    @PatchMapping("/pets/{petId}/suspend")
    public AdminPetResponse suspend(@AuthenticationPrincipal Long adminId,
                                    @PathVariable Long petId,
                                    @Valid @RequestBody SuspendRequest req) {
        return adminPetService.suspend(adminId, petId, req.reason());
    }

    @PatchMapping("/pets/{petId}/reinstate")
    public AdminPetResponse reinstate(@AuthenticationPrincipal Long adminId,
                                      @PathVariable Long petId) {
        return adminPetService.reinstate(adminId, petId);
    }

    @GetMapping("/moderation-actions")
    public List<ModerationActionResponse> log() {
        return adminPetService.log();
    }
}