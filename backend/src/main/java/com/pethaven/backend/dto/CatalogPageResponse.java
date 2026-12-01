package com.pethaven.backend.dto;

import java.util.List;

public record CatalogPageResponse(
        List<PetCardResponse> items,
        int page,
        int totalPages,
        long totalItems,
        int pageSize
) {}