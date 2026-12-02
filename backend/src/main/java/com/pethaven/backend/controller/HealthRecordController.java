package com.pethaven.backend.controller;

import com.pethaven.backend.dto.HealthRecordRequest;
import com.pethaven.backend.dto.PetResponse;
import com.pethaven.backend.service.HealthRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pets/{petId}/health-records")
public class HealthRecordController {

    private final HealthRecordService healthRecordService;

    public HealthRecordController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PetResponse add(@AuthenticationPrincipal Long userId, @PathVariable Long petId,
                        @Valid @RequestBody HealthRecordRequest req) {
        return healthRecordService.add(userId, petId, req);
    }

    @DeleteMapping("/{recordId}")
    public PetResponse delete(@AuthenticationPrincipal Long userId, @PathVariable Long petId,
                            @PathVariable Long recordId) {
        return healthRecordService.delete(userId, petId, recordId);
    }
}