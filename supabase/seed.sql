-- ==============================================================================
-- STUDENT LIFECYCLE MANAGEMENT SYSTEM (SLMS) - SAMPLE SEED DATA
-- ==============================================================================

-- 1. DEPARTMENTS
INSERT INTO departments (code, name, hod_name, total_faculty, total_students, established_year) VALUES
('CSE', 'Computer Science & Engineering', 'Dr. Ramesh Kumar, Ph.D.', 28, 480, 2005),
('CSM', 'CSE (Artificial Intelligence & Machine Learning)', 'Dr. Priya Sundaram, Ph.D.', 18, 240, 2021),
('CSD', 'CSE (Data Science)', 'Dr. Arjun Mehta, Ph.D.', 16, 240, 2022),
('ECE', 'Electronics & Communication Engg.', 'Dr. Sunita Sharma, Ph.D.', 20, 360, 2006),
('EEE', 'Electrical & Electronics Engg.', 'Dr. Vikram Reddy, Ph.D.', 15, 220, 2004)
ON CONFLICT (code) DO NOTHING;

-- 2. SAMPLE PROFILES / USERS
INSERT INTO profiles (id, email, name, role, phone, department_code, status) VALUES
('a0000000-0000-0000-0000-000000000001', 'admin@apexuniversity.edu', 'Prof. Arthur Sterling', 'admin', '+91 98765 43210', 'CSE', 'active'),
('a0000000-0000-0000-0000-000000000002', 'faculty@apexuniversity.edu', 'Dr. Priya Sundaram', 'faculty', '+91 98765 43211', 'CSE', 'active'),
('a0000000-0000-0000-0000-000000000003', 'student@apexuniversity.edu', 'Aarav Patel', 'student', '+91 98765 43212', 'CSE', 'active'),
('a0000000-0000-0000-0000-000000000004', 'placement@apexuniversity.edu', 'Capt. Rajesh Verma', 'placement_officer', '+91 98765 43213', 'CSE', 'active'),
('a0000000-0000-0000-0000-000000000005', 'finance@apexuniversity.edu', 'Meenakshi Iyer, CA', 'finance', '+91 98765 43214', 'CSE', 'active')
ON CONFLICT (email) DO NOTHING;

-- 3. COURSES
INSERT INTO courses (code, name, department_code, semester, credits, course_type, syllabus_summary, faculty_in_charge) VALUES
('CS501', 'Data Structures & Algorithms', 'CSE', 3, 4, 'Theory', 'Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, Complexity', 'Dr. Priya Sundaram'),
('CS502', 'Database Management Systems', 'CSE', 4, 4, 'Theory', 'Relational Algebra, SQL, Normalization, Transactions, Indexing', 'Prof. Arvind Menon'),
('CS601', 'Full Stack Web Development', 'CSE', 6, 4, 'Practical', 'React, Node.js, REST APIs, Microservices, Cloud Deployment', 'Dr. Priya Sundaram'),
('CS602', 'Machine Learning & Neural Nets', 'CSE', 6, 3, 'Theory', 'Supervised/Unsupervised Learning, CNN, RNN, Transformers, PyTorch', 'Dr. Arjun Mehta'),
('CS701', 'Cloud Computing & DevOps', 'CSE', 7, 3, 'Theory', 'AWS/GCP, Docker, Kubernetes, CI/CD Pipelines, Terraform', 'Prof. Arthur Sterling'),
('EC401', 'Digital Signal Processing', 'ECE', 4, 4, 'Theory', 'Fourier Transforms, Filter Design, Discrete Time Systems', 'Dr. Sunita Sharma'),
('AI501', 'Natural Language Processing', 'AI_DS', 5, 3, 'Theory', 'Tokenization, Embeddings, LLMs, Attention Mechanisms', 'Dr. Arjun Mehta')
ON CONFLICT (code) DO NOTHING;

-- 4. SAMPLE PLACEMENT DRIVES
INSERT INTO placement_drives (id, company_name, job_title, job_type, package_ctc, package_value, min_cgpa, max_backlogs, eligible_departments, drive_date, deadline, location, description, status) VALUES
('d0000000-0000-0000-0000-000000000001', 'Google', 'Associate Software Engineer', 'Full-time', '24.0 LPA', 24.0, 8.0, 0, ARRAY['CSE', 'AI_DS', 'ECE'], CURRENT_DATE + INTERVAL '14 days', CURRENT_DATE + INTERVAL '7 days', 'Bangalore / Hybrid', 'Core engineering role in Google Cloud & Distributed Infrastructure.', 'open'),
('d0000000-0000-0000-0000-000000000002', 'Microsoft', 'Software Engineer (Azure)', 'Full-time', '21.5 LPA', 21.5, 7.8, 0, ARRAY['CSE', 'AI_DS'], CURRENT_DATE + INTERVAL '20 days', CURRENT_DATE + INTERVAL '10 days', 'Hyderabad', 'Cloud runtime and microservices platform development.', 'open'),
('d0000000-0000-0000-0000-000000000003', 'Amazon', 'SDE Intern (Summer 2027)', 'Intern + FTE', '18.0 LPA', 18.0, 7.5, 1, ARRAY['CSE', 'ECE', 'MECH'], CURRENT_DATE + INTERVAL '5 days', CURRENT_DATE + INTERVAL '2 days', 'Chennai / Bangalore', '6-month paid internship leading to full-time conversion.', 'in_progress'),
('d0000000-0000-0000-0000-000000000004', 'Goldman Sachs', 'Analyst - Engineering', 'Full-time', '22.0 LPA', 22.0, 8.2, 0, ARRAY['CSE', 'AI_DS'], CURRENT_DATE + INTERVAL '30 days', CURRENT_DATE + INTERVAL '18 days', 'Bengaluru', 'Quantitative algorithms and ultra-low latency trading systems.', 'upcoming')
ON CONFLICT DO NOTHING;

-- 5. CAMPUS NOTICES
INSERT INTO notices (title, category, content, priority, target_role, author_name) VALUES
('End Semester Examination Schedule - Spring 2026', 'Examination', 'Final theory and practical examination timetable has been officially published. Hall tickets will be downloadable starting next Monday.', 'urgent', 'all', 'Office of the Controller of Examinations'),
('Google & Microsoft Campus Placement Drive Registration', 'Placement', 'Eligible 6th & 7th semester students with CGPA >= 7.8 are requested to submit applications through the placement hub before the deadline.', 'high', 'students', 'Capt. Rajesh Verma (TPO)'),
('Annual TechFest "INNOVEX 2026" Hackathon Announcement', 'Event', 'Registrations for the 36-hour National Level Hackathon are now live. Grand prize pool worth INR 5,00,000!', 'normal', 'all', 'Student Affairs Committee'),
('Tuition Fee Payment Reminder for Academic Year 2026-27', 'Administrative', 'All students must clear second installment of tuition fees by the 15th to avoid late registration penalties.', 'high', 'students', 'Finance & Accounts Division')
ON CONFLICT DO NOTHING;
