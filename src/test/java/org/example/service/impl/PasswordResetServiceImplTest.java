package org.example.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;
import org.example.entity.User;
import org.example.exception.BadRequestException;
import org.example.repository.UserRepository;
import org.example.service.AuthenticationService;
import org.example.service.RedisService;
import org.example.service.mail.PasswordResetMailer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RedisService redisService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationService authenticationService;

    @Mock
    private PasswordResetMailer passwordResetMailer;

    @InjectMocks
    private PasswordResetServiceImpl passwordResetService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(7L);
        user.setEmail("olena@example.com");
    }

    @Test
    void requestReset_knownEmail_mailsAOneTimeLink() {

        when(userRepository.findByEmail("olena@example.com")).thenReturn(Optional.of(user));

        passwordResetService.requestReset("  Olena@Example.com ");

        ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(passwordResetMailer).sendResetLink(eq(user), token.capture(),
                eq(PasswordResetServiceImpl.LINK_LIFETIME));
        verify(redisService).setValue(startsWith("password-reset:"), eq("7"),
                eq(PasswordResetServiceImpl.LINK_LIFETIME));
        assertThat(token.getValue()).hasSizeGreaterThan(30);
    }

    @Test
    void requestReset_unknownEmail_sendsNothing() {

        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        passwordResetService.requestReset("nobody@example.com");

        verify(passwordResetMailer, never()).sendResetLink(any(), anyString(), any());
    }

    @Test
    void requestReset_demoAccount_sendsNothing() {

        user.setDemoExpiresAt(LocalDateTime.now().plusHours(1));
        when(userRepository.findByEmail("olena@example.com")).thenReturn(Optional.of(user));

        passwordResetService.requestReset("olena@example.com");

        verify(passwordResetMailer, never()).sendResetLink(any(), anyString(), any());
    }

    @Test
    void resetPassword_validToken_changesPasswordAndEndsSessions() {

        when(redisService.getValue(startsWith("password-reset:"))).thenReturn("7");
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("new-secret-123")).thenReturn("encoded");

        passwordResetService.resetPassword("raw-token", "new-secret-123");

        assertThat(user.getPassword()).isEqualTo("encoded");
        verify(redisService).delete("password-reset-user:7");
        verify(authenticationService).endAllSessions(7L);
    }

    @Test
    void resetPassword_unknownToken_throwsBadRequest() {

        when(redisService.getValue(anyString())).thenReturn(null);

        assertThatThrownBy(() -> passwordResetService.resetPassword("expired", "new-secret-123"))
                .isInstanceOf(BadRequestException.class);
        verify(authenticationService, never()).endAllSessions(any());
    }
}
