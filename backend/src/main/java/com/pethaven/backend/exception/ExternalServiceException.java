package com.pethaven.backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

// An external system (Cloudinary, OpenStreetMap Nominatim) is down, slow or returned an error.
// Carries a friendly message for the user; the technical detail is only logged.
public class ExternalServiceException extends ResponseStatusException {

    public ExternalServiceException(HttpStatus status, String userMessage) {
        super(status, userMessage);
    }
}
