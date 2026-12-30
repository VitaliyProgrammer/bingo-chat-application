package org.example.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.example.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);

    boolean existsByNickname(String nickName);

    @EntityGraph(attributePaths = "roles")
    Optional<User> findByEmail(String email);

    @EntityGraph(attributePaths = "roles")
    Optional<User> findWithRolesById(Long id);

    List<User> findTop20ByNicknameContainingIgnoreCaseAndIdNotOrderByNicknameAsc(
            String nickName, Long excludedUserId);

    @Modifying
    @Query(value = """
            DELETE FROM blocked_groups
            WHERE blocked_by_id IN (SELECT id FROM users WHERE demo_expires_at < :now)
               OR unblocked_by_id IN (SELECT id FROM users WHERE demo_expires_at < :now)
            """, nativeQuery = true)
    void deleteGroupBlocksOfExpiredDemoUsers(@Param("now") LocalDateTime now);

    @Modifying
    @Query(value = "DELETE FROM users WHERE demo_expires_at < :now", nativeQuery = true)
    int deleteExpiredDemoUsers(@Param("now") LocalDateTime now);
}
