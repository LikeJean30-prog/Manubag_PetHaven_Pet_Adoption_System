package com.pethaven.backend.service;

import com.pethaven.backend.entity.DeviceToken;
import com.pethaven.backend.entity.User;
import com.pethaven.backend.repository.DeviceTokenRepository;
import com.pethaven.backend.repository.UserRepository;
import java.util.Collection;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeviceTokenService {

    private final DeviceTokenRepository tokenRepository;
    private final UserRepository userRepository;

    public DeviceTokenService(DeviceTokenRepository tokenRepository, UserRepository userRepository) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
    }

    // FR-047: register (or move) a device token; a user may have many devices
    @Transactional
    public void register(Long userId, String token, String platform) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
        String cleanPlatform = platform == null || platform.isBlank() ? "ANDROID" : platform.trim().toUpperCase();
        DeviceToken existing = tokenRepository.findByFcmToken(token.trim()).orElse(null);
        if (existing == null) {
            tokenRepository.save(new DeviceToken(user, token.trim(), cleanPlatform));
        } else {
            existing.setUser(user);           // the same phone logged in with another account
            existing.setPlatform(cleanPlatform);
            existing.touch();
        }
    }

    // FR-051: remove the token when the user logs out on that device
    @Transactional
    public void unregister(Long userId, String token) {
        tokenRepository.deleteForUser(token.trim(), userId);
    }

    // FR-051: remove tokens that FCM reports as invalid or unregistered
    @Transactional
    public void removeInvalid(Collection<String> tokens) {
        if (!tokens.isEmpty()) {
            tokenRepository.deleteByFcmTokenIn(tokens);
        }
    }

    @Transactional(readOnly = true)
    public List<String> tokensOf(Long userId) {
        return tokenRepository.findByUser_UserId(userId).stream().map(DeviceToken::getFcmToken).toList();
    }
}
