package com.platform.auth.service;

import com.platform.auth.dto.AuthDto;
import com.platform.auth.entity.*;
import com.platform.auth.repository.UserRepository;
import com.platform.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository        userRepository;
    private final PasswordEncoder       passwordEncoder;
    private final JwtService            jwtService;
    private final AuthenticationManager authenticationManager;

    // ── Student Registration ────────────────────────────────────────────
    @Transactional
    public AuthDto.AuthResponse registerStudent(AuthDto.StudentRegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered: " + req.getEmail());

        String[] parts = req.getName().split(" ", 2);
        User user = User.builder()
                .name(req.getName())
                .firstName(parts[0])
                .lastName(parts.length > 1 ? parts[1] : "")
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(Role.STUDENT)
                .status(UserStatus.ACTIVE)
                .approvalStatus(ApprovalStatus.NOT_REQUIRED)
                .build();

        user = userRepository.save(user);
        log.info("Student registered: {}", user.getEmail());
        return issueTokens(user);
    }

    // ── Trainer Registration ────────────────────────────────────────────
    @Transactional
    public AuthDto.AuthResponse registerTrainer(AuthDto.TrainerRegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered: " + req.getEmail());

        String[] parts = req.getName().split(" ", 2);
        User user = User.builder()
                .name(req.getName())
                .firstName(parts[0])
                .lastName(parts.length > 1 ? parts[1] : "")
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(Role.TRAINER)
                .status(UserStatus.ACTIVE)
                .approvalStatus(ApprovalStatus.PENDING)
                .build();

        user = userRepository.save(user);
        log.info("Trainer registered (pending approval): {}", user.getEmail());
        return issueTokens(user);
    }

    // ── Generic Register (admin use) ────────────────────────────────────
    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered: " + req.getEmail());

        String fullName = req.getFirstName() + " " + req.getLastName();
        Role role = req.getRole() != null ? req.getRole() : Role.STUDENT;
        ApprovalStatus approval = role == Role.TRAINER
                ? ApprovalStatus.APPROVED : ApprovalStatus.NOT_REQUIRED;

        User user = User.builder()
                .name(fullName)
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(role)
                .status(UserStatus.ACTIVE)
                .approvalStatus(approval)
                .build();

        user = userRepository.save(user);
        return issueTokens(user);
    }

    // ── Login ───────────────────────────────────────────────────────────
    @Transactional
    public AuthDto.AuthResponse login(AuthDto.LoginRequest req) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        } catch (Exception e) {
            throw new BadCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == Role.TRAINER && user.getApprovalStatus() == ApprovalStatus.PENDING)
            throw new RuntimeException("Your trainer account is pending admin approval.");
        if (user.getRole() == Role.TRAINER && user.getApprovalStatus() == ApprovalStatus.REJECTED)
            throw new RuntimeException("Your trainer application was rejected.");

        return issueTokens(user);
    }

    // ── Refresh Token ───────────────────────────────────────────────────
    @Transactional
    public AuthDto.AuthResponse refreshToken(AuthDto.RefreshTokenRequest req) {
        User user = userRepository.findByRefreshToken(req.getRefreshToken())
                .orElseThrow(() -> new RuntimeException("Invalid refresh token"));
        if (jwtService.isTokenExpired(req.getRefreshToken()))
            throw new RuntimeException("Refresh token expired");
        return issueTokens(user);
    }

    // ── Trainer Approval ────────────────────────────────────────────────
    @Transactional
    public void approveTrainer(Long trainerId, AuthDto.ApproveTrainerRequest req) {
        User trainer = userRepository.findById(trainerId)
                .orElseThrow(() -> new RuntimeException("User not found: " + trainerId));
        if (trainer.getRole() != Role.TRAINER)
            throw new RuntimeException("User is not a trainer");

        if ("APPROVE".equalsIgnoreCase(req.getAction())) {
            trainer.setApprovalStatus(ApprovalStatus.APPROVED);
            trainer.setStatus(UserStatus.ACTIVE);
        } else if ("REJECT".equalsIgnoreCase(req.getAction())) {
            trainer.setApprovalStatus(ApprovalStatus.REJECTED);
        } else {
            throw new RuntimeException("Invalid action: " + req.getAction());
        }
        userRepository.save(trainer);
        log.info("Trainer {} {}d", trainer.getEmail(), req.getAction());
    }

    // ── Set User Status ─────────────────────────────────────────────────
    @Transactional
    public void setUserStatus(Long userId, UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(status);
        userRepository.save(user);
    }

    // ── Change Password ─────────────────────────────────────────────────
    @Transactional
    public void changePassword(String email, AuthDto.ChangePasswordRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword()))
            throw new RuntimeException("Current password is incorrect");
        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
    }

    // ── Queries ─────────────────────────────────────────────────────────
    public List<User> getPendingTrainers() {
        return userRepository.findByRoleAndApprovalStatus(Role.TRAINER, ApprovalStatus.PENDING);
    }

    public List<User> getAllApprovedTrainers() {
        return userRepository.findByRoleAndApprovalStatus(Role.TRAINER, ApprovalStatus.APPROVED);
    }

    public List<User> getAllStudents() {
        return userRepository.findByRole(Role.STUDENT);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // ── Seed ────────────────────────────────────────────────────────────
    public void initAdminUser() {
        if (!userRepository.existsByEmail("admin@example.com")) {
            userRepository.save(User.builder()
                    .name("System Admin").firstName("System").lastName("Admin")
                    .email("admin@example.com")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(Role.ADMIN).status(UserStatus.ACTIVE)
                    .approvalStatus(ApprovalStatus.NOT_REQUIRED).build());
            log.info("Admin seeded: admin@example.com / Admin@123");
        }
        if (!userRepository.existsByEmail("trainer@example.com")) {
            userRepository.save(User.builder()
                    .name("Demo Trainer").firstName("Demo").lastName("Trainer")
                    .email("trainer@example.com")
                    .password(passwordEncoder.encode("Trainer@123"))
                    .role(Role.TRAINER).status(UserStatus.ACTIVE)
                    .approvalStatus(ApprovalStatus.APPROVED).build());
            log.info("Trainer seeded: trainer@example.com / Trainer@123");
        }
        if (!userRepository.existsByEmail("student@example.com")) {
            userRepository.save(User.builder()
                    .name("Demo Student").firstName("Demo").lastName("Student")
                    .email("student@example.com")
                    .password(passwordEncoder.encode("Student@123"))
                    .role(Role.STUDENT).status(UserStatus.ACTIVE)
                    .approvalStatus(ApprovalStatus.NOT_REQUIRED).build());
            log.info("Student seeded: student@example.com / Student@123");
        }
    }

    // ── Helper ──────────────────────────────────────────────────────────
    private AuthDto.AuthResponse issueTokens(User user) {
        String accessToken  = jwtService.generateToken(user, user.getRole().name());
        String refreshToken = jwtService.generateRefreshToken(user);
        user.setRefreshToken(refreshToken);
        userRepository.save(user);
        return new AuthDto.AuthResponse(
                accessToken, refreshToken,
                user.getId(), user.getName(), user.getEmail(),
                user.getFirstName(), user.getLastName(),
                user.getRole().name(),
                user.getStatus().name(),
                user.getApprovalStatus().name()
        );
    }
}
