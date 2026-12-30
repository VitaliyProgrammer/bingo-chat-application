package org.example.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.example.configuration.metrics.service.ApplicationMetricsService;
import org.example.dto.request.DemoAccountRequestDto;
import org.example.dto.request.RefreshTokenRequestDto;
import org.example.dto.request.UserLoginRequestDto;
import org.example.dto.response.UserLoginResponseDto;
import org.example.entity.Chat;
import org.example.entity.Role;
import org.example.entity.User;
import org.example.entity.role.RoleName;
import org.example.entity.type.ChatType;
import org.example.exception.AuthenticationException;
import org.example.mapper.UserMapper;
import org.example.repository.ChatRepository;
import org.example.repository.RoleRepository;
import org.example.repository.UserRepository;
import org.example.security.AdminAccounts;
import org.example.security.audit.SecurityAuditService;
import org.example.security.jwt.JwtUtil;
import org.example.service.RedisService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private AdminAccounts adminAccounts;

    @Mock
    private ChatRepository chatRepository;

    @Mock
    private UserMapper userMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private RedisService redisService;

    @Mock
    private SecurityAuditService securityAuditService;

    @Mock
    private ApplicationMetricsService metricsService;

    @InjectMocks
    private AuthenticationServiceImpl authenticationService;

    private User user;

    @BeforeEach
    void setUp() {

        Role userRole = new Role();
        userRole.setRoleName(RoleName.USER);

        user = new User();
        user.setId(5L);
        user.setEmail("user@example.com");
        user.setPassword("hashed-password");
        user.setRoles(Set.of(userRole));
    }

    @Test
    void login_validCredentials_returnsAccessAndRefreshToken() {

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "hashed-password")).thenReturn(true);
        when(jwtUtil.generateToken(eq("user@example.com"), any())).thenReturn("jwt-token");

        UserLoginResponseDto response = authenticationService.login(
                new UserLoginRequestDto("user@example.com", "password123"));

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.refreshToken()).isNotBlank();

        verify(redisService).setValue(anyString(), eq("5:0"), eq(Duration.ofDays(7)));
    }

    @Test
    void login_unknownEmail_throwsAuthenticationException() {

        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authenticationService.login(
                new UserLoginRequestDto("ghost@example.com", "password123")))
                .isInstanceOf(AuthenticationException.class);

        verify(redisService, never()).setValue(anyString(), anyString(), any(Duration.class));
    }

    @Test
    void login_wrongPassword_throwsAuthenticationExceptionAndRecordsFailure() {

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hashed-password")).thenReturn(false);

        assertThatThrownBy(() -> authenticationService.login(
                new UserLoginRequestDto("user@example.com", "wrong-password")))
                .isInstanceOf(AuthenticationException.class);

        verify(securityAuditService).failedLogin("user@example.com", "Bad credentials!");
        verify(metricsService).incrementLoginFailed("bad_credentials");
    }

    @Test
    void refresh_validToken_rotatesItAndReturnsNewPair() {

        when(redisService.getValue(startsWith("refresh:"))).thenReturn("5:0");
        when(userRepository.findWithRolesById(5L)).thenReturn(Optional.of(user));
        when(jwtUtil.generateToken(eq("user@example.com"), any())).thenReturn("new-jwt-token");

        UserLoginResponseDto response = authenticationService.refresh(
                new RefreshTokenRequestDto("some-refresh-token"));

        assertThat(response.token()).isEqualTo("new-jwt-token");
        assertThat(response.refreshToken()).isNotBlank();

        verify(redisService, times(1)).delete(anyString());
        verify(redisService, times(1)).setValue(anyString(), eq("5:0"), eq(Duration.ofDays(7)));
    }

    @Test
    void refresh_afterAllSessionsEnded_throwsAuthenticationException() {

        when(redisService.getValue(startsWith("refresh:"))).thenReturn("5:0");
        when(redisService.getValue("session-epoch:5")).thenReturn("1");

        assertThatThrownBy(() -> authenticationService.refresh(
                new RefreshTokenRequestDto("token-from-before-reset")))
                .isInstanceOf(AuthenticationException.class);
    }

    @Test
    void endAllSessions_movesTheSessionEpoch() {

        authenticationService.endAllSessions(5L);

        verify(redisService).increment("session-epoch:5");
    }

    @Test
    void refresh_unknownOrExpiredToken_throwsAuthenticationException() {

        when(redisService.getValue(anyString())).thenReturn(null);

        assertThatThrownBy(() -> authenticationService.refresh(
                new RefreshTokenRequestDto("stolen-or-expired-token")))
                .isInstanceOf(AuthenticationException.class);

        verify(userRepository, never()).findWithRolesById(any());
    }

    @Test
    void refresh_userNoLongerExists_throwsAuthenticationException() {

        when(redisService.getValue(startsWith("refresh:"))).thenReturn("999:0");
        when(userRepository.findWithRolesById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authenticationService.refresh(
                new RefreshTokenRequestDto("token-for-deleted-user")))
                .isInstanceOf(AuthenticationException.class);
    }

    @Test
    void logout_deletesTheStoredRefreshToken() {

        authenticationService.logout(new RefreshTokenRequestDto("some-refresh-token"));

        verify(redisService, times(1)).delete(anyString());
    }

    @Test
    void startDemo_validName_createsExpiringAccountInsideTheDemoRoom() {

        Role userRole = new Role();
        userRole.setRoleName(RoleName.USER);
        User host = new User();
        host.setId(1L);
        Chat demoRoom = new Chat();

        when(roleRepository.findByRoleName(RoleName.USER)).thenReturn(Optional.of(userRole));
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-random-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(42L);
            return saved;
        });
        when(userRepository.findByEmail("host@demo.bingochat")).thenReturn(Optional.of(host));
        when(chatRepository.findByOwnerIdAndChatType(1L, ChatType.GROUP))
                .thenReturn(Optional.of(demoRoom));
        when(jwtUtil.generateToken(anyString(), any())).thenReturn("jwt-token");

        UserLoginResponseDto response = authenticationService.startDemo(
                new DemoAccountRequestDto("  Олена  "));

        User demoUser = demoRoom.getParticipants().iterator().next();
        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(demoUser.getFirstName()).isEqualTo("Олена");
        assertThat(demoUser.getLastName()).isEqualTo("Демо");
        assertThat(demoUser.getNickname()).startsWith("demo_").hasSize(13);
        assertThat(demoUser.getEmail()).endsWith("@demo.bingochat");
        assertThat(demoUser.getDemoExpiresAt())
                .isBetween(LocalDateTime.now().plusHours(23), LocalDateTime.now().plusHours(25));
    }

    @Test
    void startDemo_fullRoom_oldestVisitorLeaves() {

        Role userRole = new Role();
        userRole.setRoleName(RoleName.USER);
        User host = new User();
        host.setId(1L);
        Chat demoRoom = new Chat();
        demoRoom.getParticipants().add(host);
        for (long id = 2; id <= 6; id++) {
            demoRoom.getParticipants().add(visitor(id, "Guest " + id));
        }

        when(roleRepository.findByRoleName(RoleName.USER)).thenReturn(Optional.of(userRole));
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-random-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(42L);
            return saved;
        });
        when(userRepository.findByEmail("host@demo.bingochat")).thenReturn(Optional.of(host));
        when(chatRepository.findByOwnerIdAndChatType(1L, ChatType.GROUP))
                .thenReturn(Optional.of(demoRoom));
        when(jwtUtil.generateToken(anyString(), any())).thenReturn("jwt-token");

        authenticationService.startDemo(new DemoAccountRequestDto("Віталій"));

        assertThat(demoRoom.getParticipants())
                .extracting(User::getId)
                .containsExactlyInAnyOrder(1L, 3L, 4L, 5L, 6L, 42L);
    }

    @Test
    void startDemo_sameName_replacesEarlierVisitor() {

        Role userRole = new Role();
        userRole.setRoleName(RoleName.USER);
        User host = new User();
        host.setId(1L);
        Chat demoRoom = new Chat();
        demoRoom.getParticipants()
                .addAll(List.of(host, visitor(2L, "віталій"), visitor(3L, "Олена")));

        when(roleRepository.findByRoleName(RoleName.USER)).thenReturn(Optional.of(userRole));
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-random-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(42L);
            return saved;
        });
        when(userRepository.findByEmail("host@demo.bingochat")).thenReturn(Optional.of(host));
        when(chatRepository.findByOwnerIdAndChatType(1L, ChatType.GROUP))
                .thenReturn(Optional.of(demoRoom));
        when(jwtUtil.generateToken(anyString(), any())).thenReturn("jwt-token");

        authenticationService.startDemo(new DemoAccountRequestDto("Віталій"));

        assertThat(demoRoom.getParticipants())
                .extracting(User::getId)
                .containsExactlyInAnyOrder(1L, 3L, 42L);
    }

    private User visitor(Long id, String firstName) {
        User visitor = new User();
        visitor.setId(id);
        visitor.setFirstName(firstName);
        visitor.setDemoExpiresAt(LocalDateTime.now().plusHours(id));
        return visitor;
    }
}
