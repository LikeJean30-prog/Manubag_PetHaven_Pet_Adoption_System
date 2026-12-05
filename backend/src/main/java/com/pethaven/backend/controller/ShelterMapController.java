package com.pethaven.backend.controller;

import com.pethaven.backend.dto.ShelterMapResponse;
import com.pethaven.backend.service.ShelterService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// FR-041: public, guests can view the map
@RestController
public class ShelterMapController {

    private final ShelterService shelterService;

    public ShelterMapController(ShelterService shelterService) {
        this.shelterService = shelterService;
    }

    @GetMapping("/api/shelters/map")
    public List<ShelterMapResponse> map() {
        return shelterService.listForMap();
    }
}
