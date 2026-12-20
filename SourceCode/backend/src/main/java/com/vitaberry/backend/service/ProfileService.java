package com.vitaberry.backend.service;

import com.vitaberry.backend.dto.UserProfileResponse;
import com.vitaberry.backend.dto.UpdateProfileRequest;
import com.vitaberry.backend.dto.ChangePasswordRequest;
import com.vitaberry.backend.entity.User;
import com.vitaberry.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;

@Service
@Transactional
public class ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Get current user profile
    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        return toResponse(user);
    }

    // Update current user profile
    public UserProfileResponse updateProfile(
            String email,
            UpdateProfileRequest request) {

        User user = getUserForUpdate(email);

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());

        user.setPhone(
                request.phone() == null
                        ? null
                        : request.phone().trim()
        );

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    // Change current user's password
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user = getUserForUpdate(email);

        if (request.currentPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72
                || !passwordEncoder.matches(
                request.currentPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect");
        }

        if (request.newPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password is too long");
        }

        if (passwordEncoder.matches(
                request.newPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must be different");
        }

        user.setPassword(
                passwordEncoder.encode(request.newPassword())
        );

        userRepository.save(user);
    }

    private User getUserForUpdate(String email) {

        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));
    }

    private UserProfileResponse toResponse(User user) {

        return new UserProfileResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name()
        );
    }
}