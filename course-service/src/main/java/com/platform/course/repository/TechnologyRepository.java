package com.platform.course.repository;

import com.platform.course.entity.Technology;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TechnologyRepository extends JpaRepository<Technology, Long> {
    Optional<Technology> findByName(String name);
    boolean existsByName(String name);
    List<Technology> findByActiveTrue();
}
