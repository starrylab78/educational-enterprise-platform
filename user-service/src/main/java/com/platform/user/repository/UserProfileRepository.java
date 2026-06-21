package com.platform.user.repository;

import com.platform.user.entity.UserProfile;
import com.platform.user.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByEmail(String email);
    boolean existsByEmail(String email);
    List<UserProfile> findByRole(UserRole role);
    Page<UserProfile> findByRoleAndActiveTrue(UserRole role, Pageable pageable);
    Page<UserProfile> findByActiveTrue(Pageable pageable);

    @Query("SELECT u FROM UserProfile u WHERE u.active = true AND " +
           "(LOWER(u.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<UserProfile> searchUsers(String search, Pageable pageable);

    long countByRole(UserRole role);
    long countByActiveTrue();
}
