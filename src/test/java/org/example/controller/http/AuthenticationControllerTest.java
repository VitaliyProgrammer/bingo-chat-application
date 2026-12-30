package org.example.controller.http;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.example.dto.response.UserLoginResponseDto;
import org.example.dto.response.UserRegistrationResponseDto;
import org.example.exception.AuthenticationException;
import org.example.exception.BadRequestException;
import org.example.exception.RegistrationException;
import org.example.security.AuthRateLimitFilter;
import org.example.security.jwt.JwtAuthenticationFilter;
import org.example.service.AuthenticationService;
import org.example.service.PasswordResetService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(
        controllers = AuthenticationController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {JwtAuthenticationFilter.class, AuthRateLimitFilter.class}))
@AutoConfigureMockMvc(addFilters = false)
class AuthenticationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthenticationService authenticationService;

    @MockBean
    private PasswordResetService passwordResetService;

    @Test
    void registration_validRequest_returnsCreated() throws Exception {
        when(authenticationService.registration(any()))
                .thenReturn(new UserRegistrationResponseDto(1L, "user@example.com",
                        "John", "Doe", "johnny"));

        mockMvc.perform(post("/auth/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationJson("user@example.com", "password123",
                                "password123")))
                .andExpect(status().isCreated());
    }

    @Test
    void registration_duplicateEmail_returnsConflictWithEmailTakenCode() throws Exception {
        when(authenticationService.registration(any()))
                .thenThrow(RegistrationException.emailTaken());

        mockMvc.perform(post("/auth/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationJson("user@example.com", "password123",
                                "password123")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
    }

    @Test
    void registration_duplicateNickname_returnsConflictWithNicknameTakenCode() throws Exception {
        when(authenticationService.registration(any()))
                .thenThrow(RegistrationException.nicknameTaken());

        mockMvc.perform(post("/auth/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationJson("user@example.com", "password123",
                                "password123")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("NICKNAME_TAKEN"));
    }

    @Test
    void startDemo_validName_returnsCreatedWithTokens() throws Exception {
        when(authenticationService.startDemo(any()))
                .thenReturn(new UserLoginResponseDto("jwt-token", "refresh-token"));

        mockMvc.perform(post("/auth/demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Олена\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("jwt-token"));
    }

    @Test
    void startDemo_blankName_isRejectedByBeanValidation() throws Exception {
        mockMvc.perform(post("/auth/demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"  \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void registration_emailWithLeadingWhitespace_isRejectedByBeanValidation() throws Exception {
        mockMvc.perform(post("/auth/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationJson(" user@example.com", "password123",
                                "password123")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void registration_passwordsDoNotMatch_isRejectedByBeanValidation() throws Exception {
        mockMvc.perform(post("/auth/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationJson("user@example.com", "password123",
                                "different456")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void login_validCredentials_returnsOkWithTokenAndRefreshToken() throws Exception {
        when(authenticationService.login(any()))
                .thenReturn(new UserLoginResponseDto("jwt-token-value", "refresh-token-value"));

        mockMvc.perform(post("/auth/authentication")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "user@example.com", "password": "password123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt-token-value"))
                .andExpect(jsonPath("$.refreshToken").value("refresh-token-value"));
    }

    @Test
    void refresh_validRefreshToken_returnsNewTokenPair() throws Exception {
        when(authenticationService.refresh(any()))
                .thenReturn(new UserLoginResponseDto("new-jwt-token", "new-refresh-token"));

        mockMvc.perform(post("/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken": "old-refresh-token"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("new-jwt-token"))
                .andExpect(jsonPath("$.refreshToken").value("new-refresh-token"));
    }

    @Test
    void refresh_invalidRefreshToken_returnsUnauthorized() throws Exception {
        when(authenticationService.refresh(any()))
                .thenThrow(new AuthenticationException("Invalid or expired refresh token!"));

        mockMvc.perform(post("/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken": "stolen-or-expired-token"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTHENTICATION_FAILED"));
    }

    @Test
    void refresh_blankRefreshToken_isRejectedByBeanValidation() throws Exception {
        mockMvc.perform(post("/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken": ""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void logout_validRefreshToken_returnsNoContent() throws Exception {
        mockMvc.perform(post("/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken": "some-refresh-token"}
                                """))
                .andExpect(status().isNoContent());
    }

    @Test
    void login_invalidCredentials_returnsUnauthorized() throws Exception {
        when(authenticationService.login(any()))
                .thenThrow(new AuthenticationException("Invalid email or password!"));

        mockMvc.perform(post("/auth/authentication")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "user@example.com", "password": "wrong-password"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTHENTICATION_FAILED"));
    }

    private String registrationJson(String email, String password, String repeatPassword) {
        return """
                {
                    "email": "%s",
                    "password": "%s",
                    "repeatPassword": "%s",
                    "firstName": "John",
                    "lastName": "Doe",
                    "nickName": "johnny"
                }
                """.formatted(email, password, repeatPassword);
    }

    @Test
    void forgotPassword_anyEmail_returnsNoContent() throws Exception {
        mockMvc.perform(post("/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"olena@example.com\"}"))
                .andExpect(status().isNoContent());

        verify(passwordResetService).requestReset("olena@example.com");
    }

    @Test
    void resetPassword_expiredLink_returnsBadRequest() throws Exception {
        doThrow(new BadRequestException("The reset link is invalid or has expired!"))
                .when(passwordResetService).resetPassword("old-token", "new-secret-123");

        mockMvc.perform(post("/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"old-token\",\"newPassword\":\"new-secret-123\"}"))
                .andExpect(status().isBadRequest());
    }
}
