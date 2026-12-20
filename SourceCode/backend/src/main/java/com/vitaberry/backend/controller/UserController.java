package com.vitaberry.backend.controller;

import com.vitaberry.backend.dto.UserProfileResponse;
import com.vitaberry.backend.dto.UpdateProfileRequest;
import com.vitaberry.backend.dto.ChangePasswordRequest;
import com.vitaberry.backend.service.ProfileService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final ProfileService profileService;

    public UserController(ProfileService profileService) {
        this.profileService = profileService;
    }

    // Get my profile
    @GetMapping("/me")
    public UserProfileResponse getProfile(
            Principal principal) {

        return profileService.getProfile(
                principal.getName()
        );
    }

    // Update my profile
    @PutMapping("/me")
    public UserProfileResponse updateProfile(
            Principal principal,
            @Valid @RequestBody UpdateProfileRequest request) {

        return profileService.updateProfile(
                principal.getName(),
                request
        );
    }

    // Change my password
    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(
            Principal principal,
            @Valid @RequestBody ChangePasswordRequest request) {

        profileService.changePassword(
                principal.getName(),
                request
        );
    }
}