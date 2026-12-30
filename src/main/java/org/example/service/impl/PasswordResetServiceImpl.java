package org.example.service.impl;

import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.example.entity.User;
import org.example.exception.BadRequestException;
import org.example.repository.UserRepository;
import org.example.security.SecureTokens;
import org.example.service.AuthenticationService;
import org.example.service.PasswordResetService;
import org.example.service.RedisService;
import org.example.service.mail.PasswordResetMailer;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PasswordResetServiceImpl implements PasswordResetService {

    static final Duration LINK_LIFETIME = Duration.ofMinutes(30);

    private static final String TOKEN_PREFIX = "password-reset:";

    private static final String USER_PREFIX = "password-reset-user:";

    private static final String INVALID_LINK = "The reset link is invalid or has expired!";

    private final UserRepository userRepository;

    private final RedisService redisService;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationService authenticationService;

    private final PasswordResetMailer passwordResetMailer;

    @Override
    public void requestReset(String email) {

        userRepository.findByEmail(email.trim().toLowerCase())
                .filter(user -> user.getDemoExpiresAt() == null)
                .ifPresent(this::sendResetLink);
    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {

        String tokenKey = TOKEN_PREFIX + SecureTokens.hash(token);
        String userId = redisService.getValue(tokenKey);

        if (userId == null) {
            throw new BadRequestException(INVALID_LINK);
        }

        User user = userRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new BadRequestException(INVALID_LINK));

        user.setPassword(passwordEncoder.encode(newPassword));
        redisService.delete(tokenKey);
        redisService.delete(USER_PREFIX + user.getId());
        authenticationService.endAllSessions(user.getId());
    }

    private void sendResetLink(User user) {

        String previousHash = redisService.getValue(USER_PREFIX + user.getId());
        if (previousHash != null) {
            redisService.delete(TOKEN_PREFIX + previousHash);
        }

        String token = SecureTokens.generate();
        String tokenHash = SecureTokens.hash(token);

        redisService.setValue(TOKEN_PREFIX + tokenHash, user.getId().toString(), LINK_LIFETIME);
        redisService.setValue(USER_PREFIX + user.getId(), tokenHash, LINK_LIFETIME);
        passwordResetMailer.sendResetLink(user, token, LINK_LIFETIME);
    }
}
