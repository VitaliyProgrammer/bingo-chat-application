package org.example.service.impl;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.example.configuration.metrics.service.ApplicationMetricsService;
import org.example.dto.request.DemoAccountRequestDto;
import org.example.dto.request.RefreshTokenRequestDto;
import org.example.dto.request.UserLoginRequestDto;
import org.example.dto.request.UserRegistrationRequestDto;
import org.example.dto.response.UserLoginResponseDto;
import org.example.dto.response.UserRegistrationResponseDto;
import org.example.entity.Chat;
import org.example.entity.Role;
import org.example.entity.User;
import org.example.entity.role.RoleName;
import org.example.entity.type.ChatType;
import org.example.exception.AuthenticationException;
import org.example.exception.RegistrationException;
import org.example.exception.UserRoleNotFoundException;
import org.example.mapper.UserMapper;
import org.example.repository.ChatRepository;
import org.example.repository.RoleRepository;
import org.example.repository.UserRepository;
import org.example.security.AdminAccounts;
import org.example.security.SecureTokens;
import org.example.security.audit.SecurityAuditService;
import org.example.security.jwt.JwtUtil;
import org.example.service.AuthenticationService;
import org.example.service.RedisService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private static final Duration REFRESH_TOKEN_TTL = Duration.ofDays(7);
    private static final String REFRESH_TOKEN_PREFIX = "refresh:";

    private static final String SESSION_EPOCH_PREFIX = "session-epoch:";

    private static final String SESSION_SEPARATOR = ":";

    private static final String INITIAL_EPOCH = "0";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Duration DEMO_ACCOUNT_LIFETIME = Duration.ofHours(24);
    private static final String DEMO_HOST_EMAIL = "host@demo.bingochat";
    private static final String DEMO_LAST_NAME = "Демо";
    private static final String DEMO_EMAIL_DOMAIN = "@demo.bingochat";
    private static final String DEMO_NICKNAME_PREFIX = "demo_";
    private static final String DEMO_NICKNAME_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
    private static final int DEMO_NICKNAME_SUFFIX_LENGTH = 8;
    private static final int DEMO_ROOM_VISITOR_LIMIT = 5;

    private final UserRepository userRepository;

    private final RoleRepository roleRepository;

    private final AdminAccounts adminAccounts;

    private final ChatRepository chatRepository;

    private final UserMapper userMapper;

    private final PasswordEncoder passwordEncoder;

    private final JwtUtil jwtUtil;

    private final RedisService redisService;

    private final SecurityAuditService securityAuditService;

    private final ApplicationMetricsService metricsService;

    @Override
    @Transactional
    public UserRegistrationResponseDto registration(UserRegistrationRequestDto request) {

        String email = request.email().trim().toLowerCase();

        String nickname = request.nickName().trim();

        if (userRepository.existsByEmail(email)) {
            throw RegistrationException.emailTaken();
        }

        if (userRepository.existsByNickname(nickname)) {
            throw RegistrationException.nicknameTaken();
        }

        Role userRole = findUserRole();

        User user = userMapper.toEntity(request);

        user.setEmail(email);
        user.setNickname(nickname);
        user.setPassword(passwordEncoder.encode(request.password()));

        user.addRole(userRole);
        adminAccounts.grantIfConfigured(user);

        User savedUser = userRepository.save(user);

        createSelfChat(savedUser);

        return userMapper.toRegistrationDto(savedUser);
    }

    @Override
    public UserLoginResponseDto login(UserLoginRequestDto request) {

        String email = request.email().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AuthenticationException("Invalid email or password!"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {

            securityAuditService.failedLogin(email, "Bad credentials!");
            metricsService.incrementLoginFailed("bad_credentials");

            throw new AuthenticationException("Invalid email or password!");
        }

        return issueTokens(user);
    }

    @Override
    public UserLoginResponseDto refresh(RefreshTokenRequestDto request) {

        Long userId = consumeRefreshToken(request.refreshToken());

        User user = userRepository.findWithRolesById(userId)
                .orElseThrow(() -> new AuthenticationException(
                        "Invalid or expired refresh token!"));

        return issueTokens(user);
    }

    @Override
    @Transactional
    public UserLoginResponseDto startDemo(DemoAccountRequestDto request) {

        User demoUser = new User();

        demoUser.setFirstName(request.name().trim());
        demoUser.setLastName(DEMO_LAST_NAME);
        demoUser.setNickname(DEMO_NICKNAME_PREFIX + randomNicknameSuffix());
        demoUser.setEmail("demo-" + UUID.randomUUID() + DEMO_EMAIL_DOMAIN);
        demoUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        demoUser.setDemoExpiresAt(LocalDateTime.now().plus(DEMO_ACCOUNT_LIFETIME));
        demoUser.addRole(findUserRole());

        User savedUser = userRepository.save(demoUser);

        createSelfChat(savedUser);
        joinDemoRoom(savedUser);

        return issueTokens(savedUser);
    }

    @Override
    public void logout(RefreshTokenRequestDto request) {

        redisService.delete(REFRESH_TOKEN_PREFIX + SecureTokens.hash(request.refreshToken()));
    }

    private UserLoginResponseDto issueTokens(User user) {

        String accessToken = jwtUtil.generateToken(
                user.getEmail(),
                user.getRoles().stream().map(role -> role.getRoleName().name()).toList());

        String refreshToken = issueRefreshToken(user.getId());

        return new UserLoginResponseDto(accessToken, refreshToken);
    }

    @Override
    public void endAllSessions(Long userId) {

        redisService.increment(SESSION_EPOCH_PREFIX + userId);
    }

    private String issueRefreshToken(Long userId) {

        String rawToken = SecureTokens.generate();
        String session = userId + SESSION_SEPARATOR + sessionEpoch(userId);

        redisService.setValue(REFRESH_TOKEN_PREFIX + SecureTokens.hash(rawToken), session,
                REFRESH_TOKEN_TTL);

        return rawToken;
    }

    private Long consumeRefreshToken(String rawToken) {

        String key = REFRESH_TOKEN_PREFIX + SecureTokens.hash(rawToken);
        String session = redisService.getValue(key);

        if (session == null) {
            throw new AuthenticationException("Invalid or expired refresh token!");
        }

        redisService.delete(key);

        String[] parts = session.split(SESSION_SEPARATOR);
        Long userId = Long.parseLong(parts[0]);
        String issuedInEpoch = parts.length > 1 ? parts[1] : INITIAL_EPOCH;

        if (!issuedInEpoch.equals(sessionEpoch(userId))) {
            throw new AuthenticationException("Invalid or expired refresh token!");
        }

        return userId;
    }

    private String sessionEpoch(Long userId) {

        String epoch = redisService.getValue(SESSION_EPOCH_PREFIX + userId);
        return epoch == null ? INITIAL_EPOCH : epoch;
    }

    private Role findUserRole() {

        return roleRepository.findByRoleName(RoleName.USER)
                .orElseThrow(() -> new UserRoleNotFoundException("The USER role not found!"));
    }

    private String randomNicknameSuffix() {

        StringBuilder suffix = new StringBuilder(DEMO_NICKNAME_SUFFIX_LENGTH);

        for (int position = 0; position < DEMO_NICKNAME_SUFFIX_LENGTH; position++) {
            int index = SECURE_RANDOM.nextInt(DEMO_NICKNAME_ALPHABET.length());
            suffix.append(DEMO_NICKNAME_ALPHABET.charAt(index));
        }

        return suffix.toString();
    }

    private void joinDemoRoom(User demoUser) {

        userRepository.findByEmail(DEMO_HOST_EMAIL)
                .flatMap(host -> chatRepository.findByOwnerIdAndChatType(
                        host.getId(), ChatType.GROUP))
                .ifPresent(demoRoom -> {
                    demoRoom.getParticipants().add(demoUser);
                    makeRoomForNewVisitor(demoRoom, demoUser);
                });
    }

    private void makeRoomForNewVisitor(Chat demoRoom, User newVisitor) {

        demoRoom.getParticipants().removeIf(participant -> isEarlierVisitor(participant, newVisitor)
                && participant.getFirstName().equalsIgnoreCase(newVisitor.getFirstName()));

        List<Long> oldestVisitorIds = demoRoom.getParticipants().stream()
                .filter(participant -> isEarlierVisitor(participant, newVisitor))
                .sorted(Comparator.comparing(User::getDemoExpiresAt))
                .map(User::getId)
                .toList();

        int overflow = oldestVisitorIds.size() + 1 - DEMO_ROOM_VISITOR_LIMIT;

        if (overflow > 0) {
            List<Long> leavingIds = oldestVisitorIds.subList(0, overflow);
            demoRoom.getParticipants()
                    .removeIf(participant -> leavingIds.contains(participant.getId()));
        }
    }

    private boolean isEarlierVisitor(User participant, User newVisitor) {

        return participant.getDemoExpiresAt() != null
                && !participant.getId().equals(newVisitor.getId());
    }

    private void createSelfChat(User savedUser) {

        if (chatRepository.existsByOwnerIdAndChatType(savedUser.getId(), ChatType.SELF)) {
            return;
        }

        Chat selfChat = new Chat();

        selfChat.setChatType(ChatType.SELF);

        selfChat.getParticipants().add(savedUser);

        selfChat.setOwnerId(savedUser.getId());

        selfChat.setLastMessageText(null);

        chatRepository.save(selfChat);
    }
}
