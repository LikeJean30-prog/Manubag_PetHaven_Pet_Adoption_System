package com.pethaven.backend.controller;

import com.pethaven.backend.dto.CatalogPageResponse;
import com.pethaven.backend.dto.PetDetailResponse;
import com.pethaven.backend.entity.PetSize;
import com.pethaven.backend.entity.Species;
import com.pethaven.backend.service.PetCatalogService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pets")
public class PetCatalogController {

    private final PetCatalogService petCatalogService;

    public PetCatalogController(PetCatalogService petCatalogService) {
        this.petCatalogService = petCatalogService;
    }

    @GetMapping
    public CatalogPageResponse catalog(@RequestParam(required = false) Species species,
                                    @RequestParam(required = false) String breed,
                                    @RequestParam(required = false) Integer minAge,
                                    @RequestParam(required = false) Integer maxAge,
                                    @RequestParam(required = false) PetSize size,
                                    @RequestParam(required = false) String location,
                                    @RequestParam(required = false) String q,
                                    @RequestParam(required = false) Long shelterId,
                                    @RequestParam(defaultValue = "newest") String sort,
                                    @RequestParam(defaultValue = "0") int page) {
        return petCatalogService.search(species, breed, minAge, maxAge, size, location, q, shelterId, sort, page);
    }

    @GetMapping("/{petId}")
    public PetDetailResponse detail(@PathVariable Long petId) {
        return petCatalogService.getDetail(petId);
    }
}