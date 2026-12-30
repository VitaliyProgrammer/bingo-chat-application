package org.example.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;
import org.example.entity.Role;
import org.example.entity.User;
import org.example.entity.role.RoleName;
import org.example.repository.RoleRepository;
import org.example.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdminAccountsTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Test
    void grantIfConfigured_listedEmail_addsAdmin() {

        Role adminRole = new Role();
        adminRole.setRoleName(RoleName.ADMIN);
        when(roleRepository.findByRoleName(RoleName.ADMIN)).thenReturn(Optional.of(adminRole));
        User user = userWithEmail("vitaliy@example.com");

        accounts(" Vitaliy@example.com , other@example.com").grantIfConfigured(user);

        assertThat(user.getRoles()).containsExactly(adminRole);
    }

    @Test
    void grantIfConfigured_otherEmail_keepsRoles() {

        User user = userWithEmail("olena@example.com");

        accounts("vitaliy@example.com").grantIfConfigured(user);

        assertThat(user.getRoles()).isEmpty();
    }

    @Test
    void grantIfConfigured_demoUser_keepsRoles() {

        User user = userWithEmail("vitaliy@example.com");
        user.setDemoExpiresAt(LocalDateTime.now().plusDays(1));

        accounts("vitaliy@example.com").grantIfConfigured(user);

        assertThat(user.getRoles()).isEmpty();
    }

    private AdminAccounts accounts(String adminEmails) {

        return new AdminAccounts(adminEmails, userRepository, roleRepository);
    }

    private User userWithEmail(String email) {

        User user = new User();
        user.setEmail(email);
        return user;
    }
}
