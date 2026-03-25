package com.hotel.config;

import com.hotel.entity.Permission;
import com.hotel.entity.Role;
import com.hotel.enums.RoleType;
import com.hotel.repository.PermissionRepository;
import com.hotel.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    @Bean
    @Transactional
    public CommandLineRunner initData() {
        return args -> {
            List<String> permissionNames = Arrays.asList(
                    "VIEW_DASHBOARD",
                    "MANAGE_USERS", "VIEW_USERS",
                    "MANAGE_ROOMS", "VIEW_ROOMS",
                    "MANAGE_BOOKINGS", "VIEW_BOOKINGS",
                    "MANAGE_PAYMENTS", "VIEW_PAYMENTS",
                    "VIEW_REPORTS",
                    "MANAGE_PROPERTIES"
            );

            for (String permName : permissionNames) {
                if (permissionRepository.findByName(permName).isEmpty()) {
                    permissionRepository.save(Permission.builder().name(permName).description(permName).build());
                }
            }

            for (RoleType roleType : RoleType.values()) {
                Role role = roleRepository.findByName(roleType).orElse(null);
                if (role == null) {
                    role = Role.builder()
                            .name(roleType)
                            .description(roleType.name() + " role")
                            .build();
                    role = roleRepository.save(role);
                    log.info("Created role: {}", roleType);
                }

                Set<Permission> perms = new HashSet<>();
                switch (roleType) {
                    case ADMIN:
                        perms.addAll(permissionRepository.findAll());
                        break;
                    case MANAGER:
                        perms.addAll(permissionRepository.findAll());
                        perms.removeIf(p -> p.getName().equals("MANAGE_USERS") || p.getName().equals("MANAGE_PROPERTIES"));
                        break;
                    case RECEPTIONIST:
                        perms.add(permissionRepository.findByName("VIEW_DASHBOARD").get());
                        perms.add(permissionRepository.findByName("VIEW_ROOMS").get());
                        perms.add(permissionRepository.findByName("VIEW_BOOKINGS").get());
                        perms.add(permissionRepository.findByName("MANAGE_BOOKINGS").get());
                        perms.add(permissionRepository.findByName("VIEW_PAYMENTS").get());
                        break;
                    case TENANT:
                        perms.add(permissionRepository.findByName("VIEW_ROOMS").get());
                        perms.add(permissionRepository.findByName("VIEW_BOOKINGS").get());
                        perms.add(permissionRepository.findByName("VIEW_PAYMENTS").get());
                        break;
                }
                
                role.setPermissions(perms);
                roleRepository.save(role);
            }
            log.info("Roles and Permissions initialized successfully.");
        };
    }
}
