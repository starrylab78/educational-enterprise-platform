package com.platform.user.service;

import com.platform.user.dto.UserDto;
import com.platform.user.entity.UserProfile;
import com.platform.user.entity.UserRole;
import com.platform.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserProfileRepository userProfileRepository;

    public UserDto.UserResponse getUserById(Long id) {
        UserProfile user = userProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        return mapToResponse(user);
    }

    public UserDto.UserResponse getUserByEmail(String email) {
        UserProfile user = userProfileRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
        return mapToResponse(user);
    }

    public UserDto.PagedUserResponse getAllUsers(int page, int size, String sortBy, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
        Page<UserProfile> users;
        if (search != null && !search.isBlank()) {
            users = userProfileRepository.searchUsers(search, pageable);
        } else {
            users = userProfileRepository.findByActiveTrue(pageable);
        }
        return buildPagedResponse(users);
    }

    public List<UserDto.UserResponse> getUsersByRole(String role) {
        UserRole userRole = UserRole.valueOf(role.toUpperCase());
        return userProfileRepository.findByRole(userRole).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public UserDto.UserResponse createUser(UserDto.CreateUserRequest request) {
        if (userProfileRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        UserProfile user = UserProfile.builder()
                .email(request.getEmail())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(request.getRole())
                .phone(request.getPhone())
                .address(request.getAddress())
                .active(true)
                .build();
        return mapToResponse(userProfileRepository.save(user));
    }

    @Transactional
    public UserDto.UserResponse updateUser(Long id, UserDto.UpdateUserRequest request) {
        UserProfile user = userProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getAddress() != null) user.setAddress(request.getAddress());
        if (request.getProfileImageUrl() != null) user.setProfileImageUrl(request.getProfileImageUrl());
        if (request.getActive() != null) user.setActive(request.getActive());
        return mapToResponse(userProfileRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        UserProfile user = userProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setActive(false);
        userProfileRepository.save(user);
    }

  @Transactional
public List<UserDto.UserResponse> bulkUploadStudents(MultipartFile file) {

    List<UserProfile> users = new ArrayList<>();

    try (BufferedReader reader = new BufferedReader(
            new InputStreamReader(file.getInputStream()))) {

        String line;
        boolean firstLine = true;

        while ((line = reader.readLine()) != null) {

            // Skip header row
            if (firstLine) {
                firstLine = false;
                continue;
            }

            // Skip empty lines
            if (line.trim().isEmpty()) {
                continue;
            }

            String[] parts = line.split(",");

            // Require minimum columns
            if (parts.length < 3) {
                continue;
            }

            String email = parts[0].trim();
            String firstName = parts[1].trim();
            String lastName = parts[2].trim();
            String phone = parts.length > 3
                    ? parts[3].trim()
                    : null;

            // Skip invalid email
            if (email.isEmpty()) {
                continue;
            }

            // Skip duplicate users
            if (userProfileRepository.existsByEmail(email)) {
                continue;
            }

            UserProfile user = UserProfile.builder()
                    .email(email)
                    .firstName(firstName)
                    .lastName(lastName)
                    .role(UserRole.STUDENT)
                    .phone(phone)
                    .active(true)
                    .build();

            users.add(user);
        }

    } catch (Exception e) {
        throw new RuntimeException(
                "Failed to parse CSV: " + e.getMessage()
        );
    }

    List<UserProfile> saved = userProfileRepository.saveAll(users);

    return saved.stream()
            .map(this::mapToResponse)
            .toList();
}

    public UserDto.UserStatsResponse getStats() {
        UserDto.UserStatsResponse stats = new UserDto.UserStatsResponse();
        stats.setTotalUsers(userProfileRepository.count());
        stats.setTotalStudents(userProfileRepository.countByRole(UserRole.STUDENT));
        stats.setTotalTrainers(userProfileRepository.countByRole(UserRole.TRAINER));
        stats.setTotalEvaluators(userProfileRepository.countByRole(UserRole.EVALUATOR));
        stats.setTotalAdmins(userProfileRepository.countByRole(UserRole.ADMIN));
        stats.setActiveUsers(userProfileRepository.countByActiveTrue());
        return stats;
    }

    private UserDto.UserResponse mapToResponse(UserProfile user) {
        UserDto.UserResponse response = new UserDto.UserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRole(user.getRole());
        response.setPhone(user.getPhone());
        response.setAddress(user.getAddress());
        response.setProfileImageUrl(user.getProfileImageUrl());
        response.setActive(user.isActive());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }

    private UserDto.PagedUserResponse buildPagedResponse(Page<UserProfile> page) {
        UserDto.PagedUserResponse response = new UserDto.PagedUserResponse();
        response.setContent(page.getContent().stream().map(this::mapToResponse).toList());
        response.setPage(page.getNumber());
        response.setSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        return response;
    }
}
