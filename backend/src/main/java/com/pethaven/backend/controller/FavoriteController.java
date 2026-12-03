package com.pethaven.backend.controller;

import com.pethaven.backend.dto.FavoriteRequest;
import com.pethaven.backend.dto.FavoriteResponse;
import com.pethaven.backend.service.FavoriteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public List<FavoriteResponse> mine(@AuthenticationPrincipal Long userId) {
        return favoriteService.listMine(userId);
    }

    @GetMapping("/ids")
    public List<Long> ids(@AuthenticationPrincipal Long userId) {
        return favoriteService.petIds(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FavoriteResponse add(@AuthenticationPrincipal Long userId,
                                @Valid @RequestBody FavoriteRequest req) {
        return favoriteService.add(userId, req.petId());
    }

    @DeleteMapping("/{petId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal Long userId, @PathVariable Long petId) {
        favoriteService.remove(userId, petId);
    }
}