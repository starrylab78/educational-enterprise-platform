package com.platform.course.service;

import com.platform.course.dto.CourseDto;
import com.platform.course.entity.Course;
import com.platform.course.entity.Module;
import com.platform.course.entity.Technology;
import com.platform.course.repository.CourseRepository;
import com.platform.course.repository.ModuleRepository;
import com.platform.course.repository.TechnologyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final TechnologyRepository technologyRepository;

    public List<CourseDto.TechnologyResponse> getAllTechnologies() {
        return technologyRepository.findByActiveTrue().stream().map(this::mapTech).toList();
    }

    @Transactional
    public CourseDto.TechnologyResponse createTechnology(CourseDto.TechnologyRequest req) {
        if (technologyRepository.existsByName(req.getName()))
            throw new RuntimeException("Technology already exists: " + req.getName());
        Technology tech = Technology.builder()
                .name(req.getName()).description(req.getDescription())
                .iconUrl(req.getIconUrl()).active(true).build();
        return mapTech(technologyRepository.save(tech));
    }

    @Transactional
    public CourseDto.TechnologyResponse updateTechnology(Long id, CourseDto.TechnologyRequest req) {
        Technology tech = technologyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technology not found"));
        tech.setName(req.getName());
        tech.setDescription(req.getDescription());
        tech.setIconUrl(req.getIconUrl());
        return mapTech(technologyRepository.save(tech));
    }

    @Transactional
    public void deleteTechnology(Long id) {
        Technology tech = technologyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technology not found"));
        tech.setActive(false);
        technologyRepository.save(tech);
    }

    public List<CourseDto.CourseResponse> getAllCourses() {
        return courseRepository.findByActiveTrue().stream().map(this::mapCourse).toList();
    }

    public CourseDto.CourseResponse getCourseById(Long id) {
        return mapCourse(courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found: " + id)));
    }

    @Transactional
    public CourseDto.CourseResponse createCourse(CourseDto.CourseRequest req) {
        Course.CourseBuilder builder = Course.builder()
                .name(req.getName()).description(req.getDescription())
                .batchName(req.getBatchName()).startDate(req.getStartDate())
                .endDate(req.getEndDate()).active(true);
        if (req.getTechnologyId() != null) {
            Technology tech = technologyRepository.findById(req.getTechnologyId())
                    .orElseThrow(() -> new RuntimeException("Technology not found"));
            builder.technology(tech);
        }
        return mapCourse(courseRepository.save(builder.build()));
    }

    @Transactional
    public CourseDto.CourseResponse updateCourse(Long id, CourseDto.CourseRequest req) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        course.setName(req.getName());
        course.setDescription(req.getDescription());
        course.setBatchName(req.getBatchName());
        course.setStartDate(req.getStartDate());
        course.setEndDate(req.getEndDate());
        if (req.getTechnologyId() != null) {
            Technology tech = technologyRepository.findById(req.getTechnologyId())
                    .orElseThrow(() -> new RuntimeException("Technology not found"));
            course.setTechnology(tech);
        }
        return mapCourse(courseRepository.save(course));
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        course.setActive(false);
        courseRepository.save(course);
    }

    public List<CourseDto.ModuleResponse> getModulesByCourse(Long courseId) {
        return moduleRepository.findByCourseIdAndActiveTrueOrderByOrderIndexAsc(courseId)
                .stream().map(this::mapModule).toList();
    }

    public List<CourseDto.ModuleResponse> getAllModules() {
        return moduleRepository.findByActiveTrue().stream().map(this::mapModule).toList();
    }

    @Transactional
    public CourseDto.ModuleResponse createModule(CourseDto.ModuleRequest req) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));
        Module module = Module.builder()
                .name(req.getName()).description(req.getDescription())
                .durationHours(req.getDurationHours()).orderIndex(req.getOrderIndex())
                .course(course).active(true).build();
        return mapModule(moduleRepository.save(module));
    }

    @Transactional
    public CourseDto.ModuleResponse updateModule(Long id, CourseDto.ModuleRequest req) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Module not found"));
        module.setName(req.getName());
        module.setDescription(req.getDescription());
        module.setDurationHours(req.getDurationHours());
        module.setOrderIndex(req.getOrderIndex());
        return mapModule(moduleRepository.save(module));
    }

    @Transactional
    public void deleteModule(Long id) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Module not found"));
        module.setActive(false);
        moduleRepository.save(module);
    }

    private CourseDto.TechnologyResponse mapTech(Technology t) {
        CourseDto.TechnologyResponse r = new CourseDto.TechnologyResponse();
        r.setId(t.getId()); r.setName(t.getName()); r.setDescription(t.getDescription());
        r.setIconUrl(t.getIconUrl()); r.setActive(t.isActive()); r.setCreatedAt(t.getCreatedAt());
        return r;
    }

    private CourseDto.CourseResponse mapCourse(Course c) {
        CourseDto.CourseResponse r = new CourseDto.CourseResponse();
        r.setId(c.getId()); r.setName(c.getName()); r.setDescription(c.getDescription());
        r.setBatchName(c.getBatchName()); r.setStartDate(c.getStartDate()); r.setEndDate(c.getEndDate());
        r.setActive(c.isActive()); r.setCreatedAt(c.getCreatedAt());
        if (c.getTechnology() != null) r.setTechnology(mapTech(c.getTechnology()));
        if (c.getModules() != null)
            r.setModules(c.getModules().stream().filter(Module::isActive).map(this::mapModule).toList());
        return r;
    }

    private CourseDto.ModuleResponse mapModule(Module m) {
        CourseDto.ModuleResponse r = new CourseDto.ModuleResponse();
        r.setId(m.getId()); r.setName(m.getName()); r.setDescription(m.getDescription());
        r.setDurationHours(m.getDurationHours()); r.setOrderIndex(m.getOrderIndex());
        r.setActive(m.isActive());
        if (m.getCourse() != null) {
            r.setCourseId(m.getCourse().getId());
            r.setCourseName(m.getCourse().getName());
        }
        return r;
    }
}
