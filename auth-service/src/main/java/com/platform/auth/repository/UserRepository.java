package com.platform.auth.repository;

import com.platform.auth.entity.ApprovalStatus;
import com.platform.auth.entity.Role;
import com.platform.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByRefreshToken(String refreshToken);
    List<User> findByRole(Role role);
    List<User> findByRoleAndApprovalStatus(Role role, ApprovalStatus approvalStatus);
    long countByRole(Role role);
}
