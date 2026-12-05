package com.pethaven.backend.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pethaven.backend.config.OutboundHttp;
import com.pethaven.backend.exception.BusinessRuleException;
import com.pethaven.backend.exception.ExternalServiceException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

// FR-040: turns a shelter address into latitude and longitude with OpenStreetMap Nominatim
@Service
public class GeocodingService {

    private static final Logger log = LoggerFactory.getLogger(GeocodingService.class);
    private static final String NOT_FOUND =
            "We could not find this address on the map. Please check the street, barangay and city.";
    private static final String UNAVAILABLE =
            "We could not check the address right now. Please try again in a few minutes.";

    private final RestClient restClient;

    public GeocodingService(@Value("${app.geocoding.url}") String baseUrl,
                            @Value("${app.geocoding.user-agent}") String userAgent,
                            @Value("${app.geocoding.connect-timeout-ms:5000}") long connectTimeoutMs,
                            @Value("${app.geocoding.read-timeout-ms:8000}") long readTimeoutMs) {
        // Nominatim's usage policy asks every app to identify itself with a User-Agent
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(OutboundHttp.requestFactory(connectTimeoutMs, readTimeoutMs))   // hardening
                .defaultHeader(HttpHeaders.USER_AGENT, userAgent)
                .build();
    }

    public record GeoPoint(BigDecimal latitude, BigDecimal longitude) {
    }

    public GeoPoint geocode(String address) {
        List<Place> places;
        try {
            places = restClient.get()
                    .uri(uri -> uri.path("/search")
                            .queryParam("q", address)
                            .queryParam("format", "jsonv2")
                            .queryParam("countrycodes", "ph")
                            .queryParam("limit", 1)
                            .build())
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<Place>>() { });
        } catch (RestClientException e) {
            // covers timeouts, connection refused and 4xx/5xx answers from Nominatim
            log.error("Geocoding request failed for Nominatim: {}", e.getMessage());          // NFR-021
            throw new ExternalServiceException(HttpStatus.SERVICE_UNAVAILABLE, UNAVAILABLE);
        }

        if (places == null || places.isEmpty()) {
            throw new BusinessRuleException("address", NOT_FOUND);
        }
        Place best = places.get(0);
        // An address that only matches "Philippines" is too vague to put on the map
        if ("country".equals(best.addresstype()) || best.lat() == null || best.lon() == null) {
            throw new BusinessRuleException("address", NOT_FOUND);
        }
        try {
            return new GeoPoint(
                    new BigDecimal(best.lat()).setScale(6, RoundingMode.HALF_UP),
                    new BigDecimal(best.lon()).setScale(6, RoundingMode.HALF_UP));
        } catch (NumberFormatException e) {
            log.error("Geocoding returned bad coordinates: {}, {}", best.lat(), best.lon());
            throw new ExternalServiceException(HttpStatus.SERVICE_UNAVAILABLE, UNAVAILABLE);
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Place(String lat, String lon, String addresstype, String display_name) {
    }
}
