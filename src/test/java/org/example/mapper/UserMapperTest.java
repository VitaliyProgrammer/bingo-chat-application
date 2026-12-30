package org.example.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import org.example.entity.Role;
import org.example.entity.User;
import org.example.entity.role.RoleName;
import org.junit.jupiter.api.Test;

class UserMapperTest {

    private final UserMapper userMapper = new UserMapperImpl();

    @Test
    void toProfileDto_demoAccount_isMarked() {
        User visitor = new User();
        visitor.setDemoExpiresAt(LocalDateTime.now().plusHours(24));

        assertThat(userMapper.toProfileDto(visitor, true, 0).demo()).isTrue();
    }

    @Test
    void toProfileDto_regularAccount_isNotMarked() {
        assertThat(userMapper.toProfileDto(new User(), true, 0).demo()).isFalse();
    }

    @Test
    void toProfileDto_admin_isMarked() {
        Role adminRole = new Role();
        adminRole.setRoleName(RoleName.ADMIN);
        User admin = new User();
        admin.getRoles().add(adminRole);

        assertThat(userMapper.toProfileDto(admin, true, 0).admin()).isTrue();
        assertThat(userMapper.toProfileDto(new User(), true, 0).admin()).isFalse();
    }
}
