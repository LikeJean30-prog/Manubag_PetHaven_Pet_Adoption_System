package com.pethaven.backend.event;

import java.util.Map;

// Published inside the transaction; the push is sent only after the transaction commits
public record PushRequestedEvent(Long userId, String title, String body, Map<String, String> data) {
}
