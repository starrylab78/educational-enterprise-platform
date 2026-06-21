package com.platform.enrollment.repository;

import com.platform.enrollment.entity.Enrollment;
import com.platform.enrollment.entity.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentId(Long studentId);
    List<Enrollment> findByCourseId(Long courseId);
    List<Enrollment> findByBatchId(Long batchId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    long countByStatus(EnrollmentStatus status);
}
