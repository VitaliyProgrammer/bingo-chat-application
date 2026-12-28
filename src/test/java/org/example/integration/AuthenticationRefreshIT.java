package org.example.integration;

import static org.assertj.core.api.Assertions.assertThat;

import org.example.dto.request.RefreshTokenRequestDto;
import org.example.dto.request.UserLoginRequestDto;
import org.example.dto.request.UserRegistrationRequestDto;
import org.example.dto.response.UserLoginResponseDto;
import org.example.service.AuthenticationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class AuthenticationRefreshIT extends AbstractIntegrationTest {

    @Autowired
    private AuthenticationService authenticationService;

    @Test
    void refresh_outsideAnyTransaction_issuesNewTokenPair() {
        authenticationService.registration(new UserRegistrationRequestDto(
                "refresh@auth.test", "Secret123", "Secret123", "Olena", "Koval", "refreshUser"));
        UserLoginResponseDto loginTokens = authenticationService.login(
                new UserLoginRequestDto("refresh@auth.test", "Secret123"));

        UserLoginResponseDto refreshedTokens = authenticationService.refresh(
                new RefreshTokenRequestDto(loginTokens.refreshToken()));

        assertThat(refreshedTokens.token()).isNotBlank();
        assertThat(refreshedTokens.refreshToken()).isNotEqualTo(loginTokens.refreshToken());
    }
}
