package com.pethaven.backend.dto;

import com.pethaven.backend.entity.ModerationAction;
import com.pethaven.backend.entity.ModerationActionType;
import java.time.Instant;

// FR-062: administrator, listing, action, reason, timestamp
public record ModerationActionResponse(
        Long actionId,
        Long petId,
        String petName,
        String shelterName,
        ModerationActionType action,
        String reason,
        String adminName,
        Instant createdAt
) {
    public static ModerationActionResponse from(ModerationAction a) {
        return new ModerationActionResponse(
                a.getActionId(), a.getPet().getPetId(), a.getPet().getName(),
                a.getPet().getShelter().getOrganizationName(),
                a.getAction(), a.getReason(),
                a.getAdmin().getFirstName() + " " + a.getAdmin().getLastName(),
                a.getCreatedAt());
    }
}