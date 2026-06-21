package com.platform.course.repository;

import com.platform.course.entity.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, Long> {
    List<Module> findByCourseIdAndActiveTrueOrderByOrderIndexAsc(Long courseId);
    List<Module> findByActiveTrue();
}
