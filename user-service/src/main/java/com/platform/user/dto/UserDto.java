package com.platform.user.dto;

import com.platform.user.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

public class UserDto {

    @Data
    public static class CreateUserRequest {
        @NotBlank @Email
        private String email;
        @NotBlank
        private String firstName;
        @NotBlank
        private String lastName;
        private UserRole role = UserRole.STUDENT;
        private String phone;
        private String address;
    }

    @Data
    public static class UpdateUserRequest {
        private String firstName;
        private String lastName;
        private String phone;
        private String address;
        private String profileImageUrl;
        private Boolean active;
    }

    @Data
    public static class UserResponse {
        private Long id;
        private String email;
        private String firstName;
        private String lastName;
        private UserRole role;
        private String phone;
        private String address;
        private String profileImageUrl;
        private boolean active;
        private LocalDateTime createdAt;
    }

    @Data
    public static class PagedUserResponse {
        private java.util.List<UserResponse> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;
    }

    @Data
    public static class UserStatsResponse {
        private long totalUsers;
        private long totalStudents;
        private long totalTrainers;
        private long totalEvaluators;
        private long totalAdmins;
        private long activeUsers;
    }
}
