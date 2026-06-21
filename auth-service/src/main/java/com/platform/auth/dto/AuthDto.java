package com.platform.auth.dto;

import com.platform.auth.entity.ApprovalStatus;
import com.platform.auth.entity.Role;
import com.platform.auth.entity.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class AuthDto {

    @Data
    public static class LoginRequest {
        @NotBlank @Email
        private String email;
        @NotBlank
        private String password;
    }

    @Data
    public static class StudentRegisterRequest {
        @NotBlank
        private String name;
        @NotBlank @Email
        private String email;
        @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
        private String password;
        private String phone;
    }

    @Data
    public static class TrainerRegisterRequest {
        @NotBlank
        private String name;
        @NotBlank @Email
        private String email;
        @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
        private String password;
        private String phone;
        private String expertise;
        private String bio;
    }

    // kept for admin/internal use
    @Data
    public static class RegisterRequest {
        @NotBlank @Email
        private String email;
        @NotBlank @Size(min = 8)
        private String password;
        @NotBlank
        private String firstName;
        @NotBlank
        private String lastName;
        private Role role = Role.STUDENT;
    }

    @Data
    public static class AuthResponse {
        private String accessToken;
        private String refreshToken;
        private String tokenType = "Bearer";
        private Long   id;
        private String name;
        private String email;
        private String firstName;
        private String lastName;
        private String role;
        private String status;
        private String approvalStatus;

        public AuthResponse(String accessToken, String refreshToken,
                            Long id, String name, String email,
                            String firstName, String lastName,
                            String role, String status, String approvalStatus) {
            this.accessToken    = accessToken;
            this.refreshToken   = refreshToken;
            this.id             = id;
            this.name           = name;
            this.email          = email;
            this.firstName      = firstName;
            this.lastName       = lastName;
            this.role           = role;
            this.status         = status;
            this.approvalStatus = approvalStatus;
        }
    }

    @Data
    public static class RefreshTokenRequest {
        @NotBlank
        private String refreshToken;
    }

    @Data
    public static class ForgotPasswordRequest {
        @NotBlank @Email
        private String email;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank
        private String currentPassword;
        @NotBlank @Size(min = 8)
        private String newPassword;
    }

    @Data
    public static class ApproveTrainerRequest {
        @NotBlank
        private String action; // "APPROVE" or "REJECT"
        private String reason;
    }
}
