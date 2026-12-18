USE teambalance;

-- =========================================
-- 1. USERS (Admin user only)
-- Default admin password: admin123 (stored plain as per request)
-- =========================================

INSERT INTO users
(username, password)
VALUES
('admin', 'admin123');

-- =========================================
-- 2. STUDENTS
-- =========================================

INSERT INTO students
(register_number, full_name, email, year_of_study, experience_level, availability)
VALUES
('MCA001', 'Arun Kumar',   'arun@teambalance.com',    2, 'ADVANCED',     'AVAILABLE'),
('MCA002', 'Bharath Raj',  'bharath@teambalance.com', 2, 'INTERMEDIATE', 'AVAILABLE'),
('MCA003', 'Karthik S',    'karthik@teambalance.com', 2, 'INTERMEDIATE', 'AVAILABLE'),
('MCA004', 'Dinesh Kumar', 'dinesh@teambalance.com',  2, 'ADVANCED',     'AVAILABLE'),
('MCA005', 'Gokul M',      'gokul@teambalance.com',   2, 'BEGINNER',     'AVAILABLE'),
('MCA006', 'Harish R',     'harish@teambalance.com',  2, 'ADVANCED',     'AVAILABLE'),
('MCA007', 'Manoj K',      'manoj@teambalance.com',   2, 'INTERMEDIATE', 'AVAILABLE'),
('MCA008', 'Praveen P',    'praveen@teambalance.com', 2, 'INTERMEDIATE', 'AVAILABLE');

-- =========================================
-- 3. SKILLS
-- =========================================

INSERT INTO skills
(skill_name, skill_category, status)
VALUES
('PHP',                'PROGRAMMING',   'ACTIVE'),
('Python',             'PROGRAMMING',   'ACTIVE'),
('Java',               'PROGRAMMING',   'ACTIVE'),
('ReactJS',            'WEB',           'ACTIVE'),
('AngularJS',          'WEB',           'ACTIVE'),
('HTML/CSS',           'WEB',           'ACTIVE'),
('MySQL',              'DATABASE',      'ACTIVE'),
('MongoDB',            'DATABASE',      'ACTIVE'),
('UI/UX Design',       'DESIGN',        'ACTIVE'),
('Manual Testing',     'TESTING',       'ACTIVE'),
('Automation Testing', 'TESTING',       'ACTIVE'),
('Communication',      'COMMUNICATION', 'ACTIVE'),
('Git',                'PROGRAMMING',   'ACTIVE'),
('JavaScript',         'WEB',           'ACTIVE'),
('Documentation',      'COMMUNICATION', 'ACTIVE');

-- =========================================
-- 4. STUDENT SKILLS
-- =========================================

INSERT INTO student_skills
(student_id, skill_id, proficiency, experience_years)
VALUES
-- Arun (student 1)
(1, 1,  'ADVANCED',     2.0),
(1, 7,  'INTERMEDIATE', 1.5),
(1, 13, 'INTERMEDIATE', 1.0),

-- Bharath (student 2)
(2, 4,  'ADVANCED',     2.0),
(2, 14, 'ADVANCED',     2.0),
(2, 6,  'INTERMEDIATE', 1.5),

-- Karthik (student 3)
(3, 7,  'ADVANCED',     2.0),
(3, 8,  'INTERMEDIATE', 1.0),
(3, 15, 'INTERMEDIATE', 1.0),

-- Dinesh (student 4)
(4, 10, 'ADVANCED',     2.0),
(4, 11, 'INTERMEDIATE', 1.0),
(4, 12, 'ADVANCED',     2.0),

-- Gokul (student 5)
(5, 9,  'ADVANCED',     1.5),
(5, 6,  'INTERMEDIATE', 1.0),
(5, 12, 'INTERMEDIATE', 1.0),

-- Harish (student 6)
(6, 1,  'ADVANCED',     2.0),
(6, 7,  'ADVANCED',     2.0),
(6, 14, 'INTERMEDIATE', 1.0),

-- Manoj (student 7)
(7, 4,  'ADVANCED',     2.0),
(7, 14, 'ADVANCED',     2.0),
(7, 13, 'INTERMEDIATE', 1.0),

-- Praveen (student 8)
(8, 10, 'ADVANCED',     1.5),
(8, 7,  'INTERMEDIATE', 1.0),
(8, 15, 'ADVANCED',     1.5);

-- =========================================
-- 5. PROJECTS
-- =========================================

INSERT INTO projects
(project_code, project_name, description, min_team_size, max_team_size, status)
VALUES
('TB001', 'Smart Agriculture Monitoring', 'Web application for monitoring agricultural conditions.', 4, 4, 'OPEN'),
('TB002', 'College Event Management',     'Application for managing college events and participants.',  4, 4, 'OPEN');

-- =========================================
-- 6. PROJECT REQUIREMENTS
-- =========================================

INSERT INTO project_requirements
(project_id, skill_id, required_proficiency, required_count, is_mandatory)
VALUES
-- Smart Agriculture Monitoring (project 1)
(1, 1,  'ADVANCED',     1, TRUE),  -- PHP
(1, 4,  'INTERMEDIATE', 1, TRUE),  -- ReactJS
(1, 7,  'INTERMEDIATE', 1, TRUE),  -- MySQL
(1, 10, 'INTERMEDIATE', 1, TRUE),  -- Testing

-- College Event Management (project 2)
(2, 4,  'INTERMEDIATE', 1, TRUE),  -- ReactJS
(2, 7,  'INTERMEDIATE', 1, TRUE),  -- MySQL
(2, 10, 'INTERMEDIATE', 1, TRUE),  -- Testing
(2, 12, 'INTERMEDIATE', 1, TRUE);  -- Communication