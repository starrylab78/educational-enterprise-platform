-- ============================================================
-- Enterprise Mock Evaluation & Scheduling Platform
-- Full RBAC Database Schema — v2
-- ============================================================

CREATE DATABASE IF NOT EXISTS platform_auth       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS platform_users      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS platform_courses    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS platform_scheduling CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS platform_evaluation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS platform_enrollment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ── AUTH DB ──────────────────────────────────────────────────────────────────
USE platform_auth;

CREATE TABLE IF NOT EXISTS users (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(200) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    password         VARCHAR(255) NOT NULL,
    first_name       VARCHAR(100),
    last_name        VARCHAR(100),
    role             ENUM('ADMIN','TRAINER','STUDENT','EVALUATOR') NOT NULL DEFAULT 'STUDENT',
    status           ENUM('ACTIVE','INACTIVE','SUSPENDED','PENDING_VERIFICATION') NOT NULL DEFAULT 'ACTIVE',
    approval_status  ENUM('NOT_REQUIRED','PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'NOT_REQUIRED',
    phone            VARCHAR(20),
    profile_image_url VARCHAR(500),
    refresh_token    TEXT,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email          (email),
    INDEX idx_role           (role),
    INDEX idx_status         (status),
    INDEX idx_approval_status(approval_status)
) ENGINE=InnoDB;

-- Seed default users (passwords hashed separately by Spring on startup)
-- Seeds are created by DataInitializer.java on boot

-- ── USERS DB ─────────────────────────────────────────────────────────────────
USE platform_users;

CREATE TABLE IF NOT EXISTS users (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    email             VARCHAR(255) NOT NULL UNIQUE,
    first_name        VARCHAR(100) NOT NULL,
    last_name         VARCHAR(100) NOT NULL,
    role              ENUM('ADMIN','TRAINER','STUDENT','EVALUATOR') NOT NULL DEFAULT 'STUDENT',
    phone             VARCHAR(20),
    address           TEXT,
    profile_image_url VARCHAR(500),
    active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email  (email),
    INDEX idx_role   (role),
    INDEX idx_active (active)
) ENGINE=InnoDB;

-- ── COURSES DB ───────────────────────────────────────────────────────────────
USE platform_courses;

CREATE TABLE IF NOT EXISTS technologies (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon_url    VARCHAR(500),
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courses (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(200) NOT NULL,
    description   TEXT,
    batch_name    VARCHAR(100),
    start_date    DATE,
    end_date      DATE,
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    technology_id BIGINT,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_course_tech FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE SET NULL,
    INDEX idx_technology (technology_id),
    INDEX idx_active     (active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS modules (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(200) NOT NULL,
    description    TEXT,
    duration_hours INT,
    order_index    INT,
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    course_id      BIGINT,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_module_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course (course_id)
) ENGINE=InnoDB;

-- Seed technologies
INSERT IGNORE INTO technologies (name, description) VALUES
    ('Java',        'Core Java and enterprise development'),
    ('Python',      'Python programming and frameworks'),
    ('Data Science','ML, statistics, and data analysis'),
    ('React',       'Frontend development with React.js'),
    ('Spring Boot', 'Enterprise Java with Spring Boot'),
    ('DevOps',      'CI/CD, Docker, Kubernetes, and cloud');

-- ── SCHEDULING DB ────────────────────────────────────────────────────────────
USE platform_scheduling;

CREATE TABLE IF NOT EXISTS schedules (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    week_label      VARCHAR(100) NOT NULL,
    week_start_date DATE NOT NULL,
    week_end_date   DATE NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS timetable_slots (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    schedule_id  BIGINT NOT NULL,
    day_of_week  ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY') NOT NULL,
    start_time   TIME NOT NULL,
    end_time     TIME NOT NULL,
    slot_label   VARCHAR(50),
    module_id    BIGINT,
    module_name  VARCHAR(200),
    trainer_id   BIGINT,
    trainer_name VARCHAR(200),
    course_id    BIGINT,
    course_name  VARCHAR(200),
    allocated    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_slot_schedule FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    INDEX idx_schedule  (schedule_id),
    INDEX idx_trainer   (trainer_id),
    INDEX idx_allocated (allocated)
) ENGINE=InnoDB;

-- ── EVALUATION DB ────────────────────────────────────────────────────────────
USE platform_evaluation;

CREATE TABLE IF NOT EXISTS evaluations (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    batch_id        BIGINT,
    batch_name      VARCHAR(100),
    technology_id   BIGINT,
    technology_name VARCHAR(100),
    total_rounds    INT NOT NULL DEFAULT 1,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS evaluation_rounds (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    evaluation_id  BIGINT NOT NULL,
    round_number   INT NOT NULL,
    round_name     VARCHAR(100) NOT NULL,
    evaluator_id   BIGINT,
    evaluator_name VARCHAR(200),
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_round_eval FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE,
    INDEX idx_evaluation (evaluation_id),
    INDEX idx_evaluator  (evaluator_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS participant_scores (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    round_id          BIGINT NOT NULL,
    participant_id    BIGINT NOT NULL,
    participant_name  VARCHAR(200),
    participant_email VARCHAR(255),
    score             DOUBLE,
    max_score         DOUBLE NOT NULL DEFAULT 100,
    comments          TEXT,
    status            ENUM('PENDING','SUBMITTED','REVIEWED') NOT NULL DEFAULT 'PENDING',
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_score_round FOREIGN KEY (round_id) REFERENCES evaluation_rounds(id) ON DELETE CASCADE,
    INDEX idx_round       (round_id),
    INDEX idx_participant (participant_id)
) ENGINE=InnoDB;

-- ── ENROLLMENT DB ────────────────────────────────────────────────────────────
USE platform_enrollment;

CREATE TABLE IF NOT EXISTS enrollments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id      BIGINT NOT NULL,
    student_name    VARCHAR(200),
    student_email   VARCHAR(255),
    course_id       BIGINT NOT NULL,
    course_name     VARCHAR(200),
    batch_id        BIGINT,
    batch_name      VARCHAR(100),
    technology_id   BIGINT,
    technology_name VARCHAR(100),
    status          ENUM('ACTIVE','COMPLETED','DROPPED') NOT NULL DEFAULT 'ACTIVE',
    enrolled_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_student_course (student_id, course_id),
    INDEX idx_student (student_id),
    INDEX idx_course  (course_id),
    INDEX idx_status  (status)
) ENGINE=InnoDB;
