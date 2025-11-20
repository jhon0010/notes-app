package com.ensolvers.notes.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.ensolvers.notes.dto.LoginRequest;
import com.ensolvers.notes.dto.LoginResponse;
import com.ensolvers.notes.model.UserAccount;
import com.ensolvers.notes.repository.UserRepository;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder);
    }

    @Test
    void loginAndAuthenticateWithValidCredentials() {
        UserAccount user = new UserAccount();
        user.setId(1L);
        user.setUsername("admin");
        user.setPasswordHash(passwordEncoder.encode("ensolvers"));

        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setUsername("admin");
        request.setPassword("ensolvers");

        LoginResponse response = authService.login(request);

        assertThat(response.getToken()).isNotBlank();

        UserAccount authenticated = authService.authenticate("Bearer " + response.getToken());
        assertThat(authenticated.getId()).isEqualTo(1L);
    }

    @Test
    void loginRejectsInvalidPassword() {
        UserAccount user = new UserAccount();
        user.setId(1L);
        user.setUsername("admin");
        user.setPasswordHash(passwordEncoder.encode("ensolvers"));

        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setUsername("admin");
        request.setPassword("wrong");

        assertThrows(ResponseStatusException.class, () -> authService.login(request));
    }

    @Test
    void authenticateFailsWithoutHeader() {
        assertThrows(ResponseStatusException.class, () -> authService.authenticate(null));
    }
}
