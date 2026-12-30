package org.example.security;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.example.entity.Role;
import org.example.entity.User;
import org.example.entity.role.RoleName;
import org.example.exception.UserRoleNotFoundException;
import org.example.repository.RoleRepository;
import org.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminAccounts {

    private final Set<String> adminEmails;

    private final UserRepository userRepository;

    private final RoleRepository roleRepository;

    public AdminAccounts(@Value("${bingo.admin-emails:}") String adminEmails,
                         UserRepository userRepository,
                         RoleRepository roleRepository) {

        this.adminEmails = Arrays.stream(adminEmails.split(","))
                .map(email -> email.trim().toLowerCase())
                .filter(email -> !email.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void grantConfiguredAdmins() {

        adminEmails.forEach(email -> userRepository.findByEmail(email)
                .ifPresent(this::grantIfConfigured));
    }

    public void grantIfConfigured(User user) {

        boolean isListed = adminEmails.contains(user.getEmail());
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> role.getRoleName() == RoleName.ADMIN);

        if (isListed && !isAdmin && user.getDemoExpiresAt() == null) {
            user.addRole(findAdminRole());
        }
    }

    private Role findAdminRole() {

        return roleRepository.findByRoleName(RoleName.ADMIN)
                .orElseThrow(() -> new UserRoleNotFoundException("The ADMIN role not found!"));
    }
}
