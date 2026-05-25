package com.foodDelivery.foodDelivery_Auth.service;

import com.foodDelivery.foodDelivery_Auth.dto.*;
import com.foodDelivery.foodDelivery_Auth.model.User;
import com.foodDelivery.foodDelivery_Auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class AuthService {
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;

    public AuthResponse register(AuthRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password cannot be empty");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        
        // Fix: Force role to uppercase to avoid 401/403 security mismatches
        String processedRole = request.getRole() != null && !request.getRole().isBlank() 
            ? request.getRole().toUpperCase().trim() 
            : "USER";
        user.setRole(processedRole);

        user.setName(request.getName() != null && !request.getName().isBlank() ? request.getName().trim() : normalizedEmail);
        user.setPhone(request.getPhone());

        List<String> cleanedAddresses = request.getAddresses() != null
            ? request.getAddresses().stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(addr -> !addr.isBlank())
                .collect(Collectors.toList())
            : new ArrayList<>();
        user.setAddresses(cleanedAddresses);

        if (!cleanedAddresses.isEmpty()) {
            user.setAddress(cleanedAddresses.get(0));
        } else if (request.getAddress() != null && !request.getAddress().isBlank()) {
            user.setAddress(request.getAddress().trim());
        }

        userRepository.save(user);
        System.out.println(">>> Auth Success: Registered new user with email: " + normalizedEmail + " and role: " + processedRole);
        return buildAuthResponse(user);
    }

    public AuthResponse login(AuthRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            System.out.println(">>> Auth Failure: Login payload contains null values.");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String lookupEmail = request.getEmail().trim().toLowerCase();
        System.out.println(">>> Auth Attempt: Trying to login email: " + lookupEmail);

        User user = userRepository.findByEmail(lookupEmail)
            .orElseThrow(() -> {
                System.out.println(">>> Auth Failure: Email '" + lookupEmail + "' not found in database.");
                return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
            });

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            System.out.println(">>> Auth Failure: Password mismatch for email: " + lookupEmail);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        System.out.println(">>> Auth Success: User '" + lookupEmail + "' successfully authenticated.");
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        return new AuthResponse(
            user.getId(),
            jwtService.generateToken(user.getEmail(), user.getRole()),
            user.getEmail(),
            user.getRole(),
            user.getName(),
            user.getPhone(),
            user.getAddress(),
            user.getAddresses()
        );
    }
}