package com.pethaven.backend.dto;

import java.util.List;
import java.util.function.Function;
import org.springframework.data.domain.Page;

// Hardening: one page of a list that can grow, plus the numbers React needs for Previous / Next
public record PageResponse<T>(
        List<T> items,
        int page,
        int totalPages,
        long totalItems,
        int pageSize
) {
    public static <E, T> PageResponse<T> from(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getTotalPages(),
                page.getTotalElements(),
                page.getSize());
    }
}
