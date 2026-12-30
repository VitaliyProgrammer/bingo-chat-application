package org.example.controller.http;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.dto.request.DemoAccountRequestDto;
import org.example.dto.request.ForgotPasswordRequestDto;
import org.example.dto.request.RefreshTokenRequestDto;
import org.example.dto.request.ResetPasswordRequestDto;
import org.example.dto.request.UserLoginRequestDto;
import org.example.dto.request.UserRegistrationRequestDto;
import org.example.dto.response.UserLoginResponseDto;
import org.example.dto.response.UserRegistrationResponseDto;
import org.example.service.AuthenticationService;
import org.example.service.PasswordResetService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "User", description = "Operations related to users: profile management")
public class AuthenticationController {

    private final AuthenticationService authenticationService;

    private final PasswordResetService passwordResetService;

    @PostMapping("/registration")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registration a new user",
            description = "Registration a new user in the chat system")
    public UserRegistrationResponseDto registration(
            @RequestBody @Valid UserRegistrationRequestDto request) {

        return authenticationService.registration(request);
    }

    @PostMapping("/authentication")
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Authentication an existing user",
            description = "Authentication an existing user in the chat system")
    public UserLoginResponseDto login(
            @RequestBody @Valid UserLoginRequestDto request) {

        return authenticationService.login(request);
    }

    @PostMapping("/password/forgot")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Request a password reset link",
            description = "Emails a one-time reset link valid for 30 minutes. Always answers 204, "
                    + "so the response does not reveal whether the email is registered.")
    public void forgotPassword(@RequestBody @Valid ForgotPasswordRequestDto request) {

        passwordResetService.requestReset(request.email());
    }

    @PostMapping("/password/reset")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Set a new password with a reset link",
            description = "Uses the one-time token from the email, sets the new password "
                    + "and signs the user out on every device.")
    public void resetPassword(@RequestBody @Valid ResetPasswordRequestDto request) {

        passwordResetService.resetPassword(request.token(), request.newPassword());
    }

    @PostMapping("/refresh")
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Refresh access token",
            description = "Exchanges a valid refresh token for a new access/refresh token pair. "
                    + "The refresh token used in the call is invalidated immediately (rotation).")
    public UserLoginResponseDto refresh(
            @RequestBody @Valid RefreshTokenRequestDto request) {

        return authenticationService.refresh(request);
    }

    @PostMapping("/demo")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Start a demo session",
            description = "Creates a temporary account with the given name, adds it to the "
                    + "shared demo room and signs it in. The account is deleted after 24 hours.")
    public UserLoginResponseDto startDemo(
            @RequestBody @Valid DemoAccountRequestDto request) {

        return authenticationService.startDemo(request);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Log out",
            description = "Invalidates the given refresh token, ending that session")
    public void logout(
            @RequestBody @Valid RefreshTokenRequestDto request) {

        authenticationService.logout(request);
    }
}
