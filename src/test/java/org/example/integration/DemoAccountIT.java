package org.example.integration;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import org.example.configuration.scheduler.DemoAccountCleanupScheduler;
import org.example.dto.request.DemoAccountRequestDto;
import org.example.entity.Chat;
import org.example.entity.User;
import org.example.entity.type.ChatType;
import org.example.repository.ChatRepository;
import org.example.repository.UserRepository;
import org.example.service.AuthenticationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.support.TransactionTemplate;

class DemoAccountIT extends AbstractIntegrationTest {

    private static final String DEMO_HOST_EMAIL = "host@demo.bingochat";

    @Autowired
    private AuthenticationService authenticationService;

    @Autowired
    private DemoAccountCleanupScheduler demoAccountCleanupScheduler;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ChatRepository chatRepository;

    @Autowired
    private TransactionTemplate transactionTemplate;

    @Test
    void startDemo_newVisitor_joinsTheSharedDemoRoom() {
        authenticationService.startDemo(new DemoAccountRequestDto("Віталій"));

        boolean visitorInRoom = transactionTemplate.execute(status -> demoRoom()
                .getParticipants()
                .stream()
                .anyMatch(participant -> "Віталій".equals(participant.getFirstName())));

        assertThat(visitorInRoom).isTrue();
    }

    @Test
    void cleanup_expiredDemoAccount_isDeletedAndHostStays() {
        authenticationService.startDemo(new DemoAccountRequestDto("Марія"));
        User visitor = userRepository.findAll().stream()
                .filter(user -> "Марія".equals(user.getFirstName()))
                .findFirst()
                .orElseThrow();
        visitor.setDemoExpiresAt(LocalDateTime.now().minusMinutes(1));
        userRepository.save(visitor);

        demoAccountCleanupScheduler.deleteExpiredDemoAccounts();

        assertThat(userRepository.findById(visitor.getId())).isEmpty();
        assertThat(userRepository.findByEmail(DEMO_HOST_EMAIL)).isPresent();
    }

    private Chat demoRoom() {
        User host = userRepository.findByEmail(DEMO_HOST_EMAIL).orElseThrow();
        return chatRepository.findByOwnerIdAndChatType(host.getId(), ChatType.GROUP)
                .orElseThrow();
    }
}
