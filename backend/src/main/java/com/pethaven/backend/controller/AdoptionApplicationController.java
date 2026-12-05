package com.pethaven.backend.controller;

import com.pethaven.backend.dto.ApplicationRequest;
import com.pethaven.backend.dto.ApplicationResponse;
import com.pethaven.backend.dto.PageResponse;
import com.pethaven.backend.dto.DecisionRequest;
import com.pethaven.backend.entity.ApplicationStatus;
import com.pethaven.backend.service.AdoptionApplicationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class AdoptionApplicationController {

    private final AdoptionApplicationService applicationService;

    public AdoptionApplicationController(AdoptionApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/api/applications")
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationResponse submit(@AuthenticationPrincipal Long userId,
                                    @Valid @RequestBody ApplicationRequest req) {
        return applicationService.submit(userId, req);
    }

    @GetMapping("/api/applications/mine")
    public List<ApplicationResponse> mine(@AuthenticationPrincipal Long userId) {
        return applicationService.listMine(userId);
    }

    @PatchMapping("/api/applications/{applicationId}/withdraw")
    public ApplicationResponse withdraw(@AuthenticationPrincipal Long userId,
                                        @PathVariable Long applicationId) {
        return applicationService.withdraw(userId, applicationId);
    }

    @PatchMapping("/api/applications/{applicationId}/decision")
    public ApplicationResponse decide(@AuthenticationPrincipal Long userId,
                                    @PathVariable Long applicationId,
                                    @Valid @RequestBody DecisionRequest req) {
        return applicationService.decide(userId, applicationId, req);
    }

    @GetMapping("/api/shelter/applications")
    public PageResponse<ApplicationResponse> forShelter(@AuthenticationPrincipal Long userId,
                                                        @RequestParam(required = false) ApplicationStatus status,
                                                        @RequestParam(defaultValue = "0") int page,
                                                        @RequestParam(defaultValue = "20") int size) {
        return applicationService.listForShelter(userId, status, page, size);
    }

    @GetMapping("/api/shelter/applications/{applicationId}")
    public ApplicationResponse oneForShelter(@AuthenticationPrincipal Long userId,
                                            @PathVariable Long applicationId) {
        return applicationService.getForShelter(userId, applicationId);
    }
}