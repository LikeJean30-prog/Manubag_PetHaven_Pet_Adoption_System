package com.pethaven.backend.controller;

import com.pethaven.backend.dto.AdminStatsResponse;
import com.pethaven.backend.service.AdminStatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// FR-058 (SRS endpoint: GET /admin/statistics)
@RestController
public class AdminStatsController {

    private final AdminStatsService adminStatsService;

    public AdminStatsController(AdminStatsService adminStatsService) {
        this.adminStatsService = adminStatsService;
    }

    @GetMapping("/api/admin/statistics")
    public AdminStatsResponse stats() {
        return adminStatsService.stats();
    }
}