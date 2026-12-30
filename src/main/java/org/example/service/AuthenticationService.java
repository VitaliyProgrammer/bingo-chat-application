package org.example.service;

import org.example.dto.request.DemoAccountRequestDto;
import org.example.dto.request.RefreshTokenRequestDto;
import org.example.dto.request.UserLoginRequestDto;
import org.example.dto.request.UserRegistrationRequestDto;
import org.example.dto.response.UserLoginResponseDto;
import org.example.dto.response.UserRegistrationResponseDto;

public interface AuthenticationService {
    UserRegistrationResponseDto registration(UserRegistrationRequestDto request);

    UserLoginResponseDto login(UserLoginRequestDto request);

    UserLoginResponseDto refresh(RefreshTokenRequestDto request);

    void endAllSessions(Long userId);

    void logout(RefreshTokenRequestDto request);

    UserLoginResponseDto startDemo(DemoAccountRequestDto request);
}
