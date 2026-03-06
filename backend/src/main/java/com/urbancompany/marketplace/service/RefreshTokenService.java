package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.entity.RefreshToken;
import com.urbancompany.marketplace.entity.User;
import com.urbancompany.marketplace.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    @Value("${jwt.refresh-expiration:604800000}") // default 7 days
    private long refreshTokenExpiry;

    private final RefreshTokenRepository refreshTokenRepository;

    @Transactional
    public RefreshToken createRefreshToken(User user) {
        // Revoke existing tokens for this user
        refreshTokenRepository.revokeAllUserTokens(user);

        RefreshToken token = RefreshToken.builder()
                .token(UUID.randomUUID().toString())
                .user(user)
                .expiresAt(LocalDateTime.now().plusNanos(refreshTokenExpiry * 1_000_000L))
                .build();
        return refreshTokenRepository.save(token);
    }

    public RefreshToken verifyAndGet(String tokenStr) {
        return refreshTokenRepository.findByToken(tokenStr)
                .filter(t -> !t.isRevoked())
                .filter(t -> t.getExpiresAt().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new IllegalStateException("Refresh token expired or invalid. Please log in again."));
    }

    @Transactional
    public void revokeAllForUser(User user) {
        refreshTokenRepository.revokeAllUserTokens(user);
    }
}
