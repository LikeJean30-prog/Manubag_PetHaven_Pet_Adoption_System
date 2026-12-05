package com.pethaven.backend.config;

import java.time.Duration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

// Hardening: every call to an external system has a connect and a read timeout,
// so a slow or unreachable service cannot hold a request thread forever
public final class OutboundHttp {

    private OutboundHttp() {
    }

    public static SimpleClientHttpRequestFactory requestFactory(long connectTimeoutMs, long readTimeoutMs) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(connectTimeoutMs));
        factory.setReadTimeout(Duration.ofMillis(readTimeoutMs));
        return factory;
    }
}
