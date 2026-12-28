package org.example.configuration.scheduler;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.repository.ChatRepository;
import org.example.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DemoAccountCleanupScheduler {

    private static final String LOCK_KEY = "demo_account_cleanup";

    private static final Duration LOCK_TTL = Duration.ofMinutes(5);

    private final UserRepository userRepository;

    private final ChatRepository chatRepository;

    private final SchedulerLockManager schedulerLockManager;

    @Scheduled(fixedDelay = 15, timeUnit = TimeUnit.MINUTES)
    @Transactional
    public void deleteExpiredDemoAccounts() {

        Optional<String> lockToken = schedulerLockManager.acquireLock(LOCK_KEY, LOCK_TTL);

        if (lockToken.isEmpty()) {
            return;
        }

        try {
            LocalDateTime now = LocalDateTime.now();

            userRepository.deleteGroupBlocksOfExpiredDemoUsers(now);
            int deletedUsers = userRepository.deleteExpiredDemoUsers(now);
            int deletedChats = chatRepository.deleteChatsWithoutParticipants();

            if (deletedUsers > 0) {
                log.info("Deleted {} expired demo accounts and {} empty chats",
                        deletedUsers, deletedChats);
            }
        } finally {
            schedulerLockManager.releaseLock(LOCK_KEY, lockToken.get());
        }
    }
}
