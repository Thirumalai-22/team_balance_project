-- TeamBalance — Simplified Database Schema
-- MCA Mini Project
-- Run in phpMyAdmin: first CREATE DATABASE teambalance; then run this file.

USE teambalance;

-- =========================================
-- 1. USERS (Admin login only)
-- =========================================
CREATE TABLE IF NOT EXISTS users (
    user_id  INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50)  NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 2. STUDENTS
-- =========================================
CREATE TABLE IF NOT EXISTS students (
    student_id      INT AUTO_INCREMENT PRIMARY KEY,
    register_number VARCHAR(30)  NOT NULL UNIQUE,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(100) NOT NULL,
    year_of_study   INT          NOT NULL DEFAULT 1,
    experience_level ENUM('BEGINNER','INTERMEDIATE','ADVANCED') DEFAULT 'BEGINNER',
    availability    ENUM('AVAILABLE','UNAVAILABLE') DEFAULT 'AVAILABLE',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 3. SKILLS
-- =========================================
CREATE TABLE IF NOT EXISTS skills (
    skill_id       INT AUTO_INCREMENT PRIMARY KEY,
    skill_name     VARCHAR(100) NOT NULL UNIQUE,
    skill_category ENUM('PROGRAMMING','DATABASE','WEB','DESIGN','TESTING','COMMUNICATION','OTHER') NOT NULL,
    status         ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 4. STUDENT SKILLS
-- =========================================
CREATE TABLE IF NOT EXISTS student_skills (
    student_skill_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id       INT NOT NULL,
    skill_id         INT NOT NULL,
    proficiency      ENUM('BEGINNER','INTERMEDIATE','ADVANCED') NOT NULL DEFAULT 'BEGINNER',
    experience_years DECIMAL(3,1) DEFAULT 0,
    is_primary_skill BOOLEAN DEFAULT FALSE,

    UNIQUE (student_id, skill_id),

    FOREIGN KEY (student_id)
        REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id)
        REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- =========================================
-- 5. PROJECTS
-- =========================================
CREATE TABLE IF NOT EXISTS projects (
    project_id   INT AUTO_INCREMENT PRIMARY KEY,
    project_code VARCHAR(30)  NOT NULL UNIQUE,
    project_name VARCHAR(150) NOT NULL,
    description  TEXT,
    min_team_size INT NOT NULL DEFAULT 2,
    max_team_size INT NOT NULL DEFAULT 5,
    status       ENUM('OPEN','TEAM_FORMATION','COMPLETED') DEFAULT 'OPEN',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 6. PROJECT REQUIREMENTS
-- =========================================
CREATE TABLE IF NOT EXISTS project_requirements (
    requirement_id       INT AUTO_INCREMENT PRIMARY KEY,
    project_id           INT NOT NULL,
    skill_id             INT NOT NULL,
    required_proficiency ENUM('BEGINNER','INTERMEDIATE','ADVANCED') DEFAULT 'BEGINNER',
    required_count       INT     DEFAULT 1,
    is_mandatory         BOOLEAN DEFAULT TRUE,

    UNIQUE (project_id, skill_id),

    FOREIGN KEY (project_id)
        REFERENCES projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id)
        REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- =========================================
-- 7. TEAMS
-- =========================================
CREATE TABLE IF NOT EXISTS teams (
    team_id             INT AUTO_INCREMENT PRIMARY KEY,
    project_id          INT NOT NULL,
    team_code           VARCHAR(30)  NOT NULL,
    team_name           VARCHAR(100) NOT NULL,
    target_size         INT NOT NULL,
    compatibility_score DECIMAL(5,2) DEFAULT 0,
    status              ENUM('GENERATED','CONFIRMED') DEFAULT 'GENERATED',
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (project_id)
        REFERENCES projects(project_id) ON DELETE CASCADE,

    UNIQUE (project_id, team_code)
);

-- =========================================
-- 8. TEAM MEMBERS
-- =========================================
CREATE TABLE IF NOT EXISTS team_members (
    team_member_id INT AUTO_INCREMENT PRIMARY KEY,
    team_id        INT NOT NULL,
    student_id     INT NOT NULL,
    assigned_role  VARCHAR(100),
    joined_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (team_id)
        REFERENCES teams(team_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id)
        REFERENCES students(student_id) ON DELETE CASCADE,

    UNIQUE (team_id, student_id)
);

-- =========================================
-- INDEXES
-- =========================================
CREATE INDEX idx_student_skills_student ON student_skills(student_id);
CREATE INDEX idx_student_skills_skill   ON student_skills(skill_id);
CREATE INDEX idx_projects_status        ON projects(status);
CREATE INDEX idx_project_req_project    ON project_requirements(project_id);
CREATE INDEX idx_team_project           ON teams(project_id);
CREATE INDEX idx_team_members_team      ON team_members(team_id);
CREATE INDEX idx_team_members_student   ON team_members(student_id);