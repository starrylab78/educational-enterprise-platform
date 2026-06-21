package com.platform.enrollment.service;

import com.platform.enrollment.dto.EnrollmentDto;
import com.platform.enrollment.entity.Enrollment;
import com.platform.enrollment.entity.EnrollmentStatus;
import com.platform.enrollment.repository.EnrollmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;

    public List<EnrollmentDto.EnrollmentResponse> getAll() {
        return enrollmentRepository.findAll().stream().map(this::map).toList();
    }

    public List<EnrollmentDto.EnrollmentResponse> getByStudent(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream().map(this::map).toList();
    }

    public List<EnrollmentDto.EnrollmentResponse> getByCourse(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId).stream().map(this::map).toList();
    }

    public List<EnrollmentDto.EnrollmentResponse> getByBatch(Long batchId) {
        return enrollmentRepository.findByBatchId(batchId).stream().map(this::map).toList();
    }

    @Transactional
    public EnrollmentDto.EnrollmentResponse enroll(EnrollmentDto.EnrollRequest req) {
        if (enrollmentRepository.existsByStudentIdAndCourseId(req.getStudentId(), req.getCourseId())) {
            throw new RuntimeException("Student already enrolled in this course");
        }
        Enrollment e = Enrollment.builder()
                .studentId(req.getStudentId())
                .studentName(req.getStudentName())
                .studentEmail(req.getStudentEmail())
                .courseId(req.getCourseId())
                .courseName(req.getCourseName())
                .batchId(req.getBatchId())
                .batchName(req.getBatchName())
                .technologyId(req.getTechnologyId())
                .technologyName(req.getTechnologyName())
                .status(EnrollmentStatus.ACTIVE)
                .build();
        return map(enrollmentRepository.save(e));
    }

    @Transactional
    public List<EnrollmentDto.EnrollmentResponse> bulkEnroll(EnrollmentDto.BulkEnrollRequest req) {
        List<Enrollment> toSave = new ArrayList<>();
        for (Long studentId : req.getStudentIds()) {
            if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, req.getCourseId())) continue;
            toSave.add(Enrollment.builder()
                    .studentId(studentId)
                    .courseId(req.getCourseId())
                    .courseName(req.getCourseName())
                    .batchId(req.getBatchId())
                    .batchName(req.getBatchName())
                    .technologyId(req.getTechnologyId())
                    .technologyName(req.getTechnologyName())
                    .status(EnrollmentStatus.ACTIVE)
                    .build());
        }
        return enrollmentRepository.saveAll(toSave).stream().map(this::map).toList();
    }

    @Transactional
    public EnrollmentDto.EnrollmentResponse updateStatus(Long id, EnrollmentStatus status) {
        Enrollment e = enrollmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enrollment not found: " + id));
        e.setStatus(status);
        return map(enrollmentRepository.save(e));
    }

    @Transactional
    public void deleteEnrollment(Long id) {
        enrollmentRepository.deleteById(id);
    }

    public EnrollmentDto.EnrollmentStats getStats() {
        EnrollmentDto.EnrollmentStats s = new EnrollmentDto.EnrollmentStats();
        s.setTotalEnrollments(enrollmentRepository.count());
        s.setActiveEnrollments(enrollmentRepository.countByStatus(EnrollmentStatus.ACTIVE));
        s.setCompletedEnrollments(enrollmentRepository.countByStatus(EnrollmentStatus.COMPLETED));
        s.setDroppedEnrollments(enrollmentRepository.countByStatus(EnrollmentStatus.DROPPED));
        return s;
    }

    private EnrollmentDto.EnrollmentResponse map(Enrollment e) {
        EnrollmentDto.EnrollmentResponse r = new EnrollmentDto.EnrollmentResponse();
        r.setId(e.getId());
        r.setStudentId(e.getStudentId());
        r.setStudentName(e.getStudentName());
        r.setStudentEmail(e.getStudentEmail());
        r.setCourseId(e.getCourseId());
        r.setCourseName(e.getCourseName());
        r.setBatchId(e.getBatchId());
        r.setBatchName(e.getBatchName());
        r.setTechnologyId(e.getTechnologyId());
        r.setTechnologyName(e.getTechnologyName());
        r.setStatus(e.getStatus());
        r.setEnrolledAt(e.getEnrolledAt());
        return r;
    }
}
