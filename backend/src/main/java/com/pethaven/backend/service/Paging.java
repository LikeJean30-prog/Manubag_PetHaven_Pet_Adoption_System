package com.pethaven.backend.service;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

// Hardening: safe page requests. Negative pages become 0 and the size is kept between 1 and 100,
// so a client can never ask the server to load an unlimited list.
public final class Paging {

    public static final int DEFAULT_SIZE = 20;
    public static final int MAX_SIZE = 100;

    private Paging() {
    }

    public static Pageable of(int page, int size, Sort sort) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_SIZE);
        return PageRequest.of(safePage, safeSize, sort);
    }

    public static Sort newestFirst() {
        return Sort.by(Sort.Order.desc("createdAt"));
    }
}
