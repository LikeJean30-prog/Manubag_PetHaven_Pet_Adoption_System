package com.pethaven.backend.exception;

// A request that clashes with the current state of a record (duplicate or already decided): HTTP 409
public class ConflictException extends BusinessRuleException {

    public ConflictException(String field, String message) {
        super(field, message);
    }
}
