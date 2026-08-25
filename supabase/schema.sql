-- ==============================================================================
-- STUDENT LIFECYCLE MANAGEMENT SYSTEM (SLMS) - SUPABASE DATABASE SCHEMA
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    hod_name VARCHAR(100),
    total_faculty INT DEFAULT 0,
    total_students INT DEFAULT 0,
    established_year INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. USERS / PROFILES TABLE
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'faculty', 'student', 'placement_officer', 'finance')),
    avatar_url TEXT,
    phone VARCHAR(20),
    department_code VARCHAR(10) REFERENCES departments(code) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. STUDENTS TABLE (CORE LIFECYCLE ENTITY)
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    roll_number VARCHAR(30) UNIQUE NOT NULL,
    admission_number VARCHAR(30) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(15),
    blood_group VARCHAR(5),
    address TEXT,
    guardian_name VARCHAR(150),
    guardian_phone VARCHAR(20),
    guardian_email VARCHAR(255),
    department_code VARCHAR(10) REFERENCES departments(code) ON DELETE RESTRICT,
    batch_year VARCHAR(20) NOT NULL, -- e.g. "2023-2027"
    current_semester INT NOT NULL DEFAULT 1 CHECK (current_semester BETWEEN 1 AND 8),
    current_year INT NOT NULL DEFAULT 1 CHECK (current_year BETWEEN 1 AND 4),
    section VARCHAR(5) DEFAULT 'A',
    admission_date DATE DEFAULT CURRENT_DATE,
    lifecycle_stage VARCHAR(30) DEFAULT 'active' CHECK (lifecycle_stage IN ('inquiry', 'admitted', 'active', 'internship', 'placement', 'graduated', 'alumni', 'tc_issued')),
    cgpa NUMERIC(4, 2) DEFAULT 0.00 CHECK (cgpa BETWEEN 0.00 AND 10.00),
    attendance_rate NUMERIC(5, 2) DEFAULT 100.00 CHECK (attendance_rate BETWEEN 0.00 AND 100.00),
    fee_status VARCHAR(20) DEFAULT 'paid' CHECK (fee_status IN ('paid', 'partial', 'pending', 'overdue')),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. COURSES & SUBJECTS
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    department_code VARCHAR(10) REFERENCES departments(code) ON DELETE CASCADE,
    semester INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    credits INT NOT NULL DEFAULT 3,
    course_type VARCHAR(20) DEFAULT 'Theory' CHECK (course_type IN ('Theory', 'Practical', 'Elective', 'Seminar', 'Project')),
    syllabus_summary TEXT,
    faculty_in_charge VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. ATTENDANCE SESSIONS & LOGS
CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    course_code VARCHAR(20) REFERENCES courses(code) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    slot_time VARCHAR(30), -- e.g. "09:00 - 10:00 AM"
    status VARCHAR(15) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks TEXT,
    marked_by VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. EXAMINATIONS & MARKS
CREATE TABLE IF NOT EXISTS exam_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150) NOT NULL,
    course_code VARCHAR(20) REFERENCES courses(code) ON DELETE CASCADE,
    exam_type VARCHAR(30) CHECK (exam_type IN ('Mid-Term 1', 'Mid-Term 2', 'Lab Practical', 'Semester Final')),
    exam_date DATE NOT NULL,
    start_time VARCHAR(20),
    end_time VARCHAR(20),
    room_number VARCHAR(30),
    max_marks INT DEFAULT 100
);

CREATE TABLE IF NOT EXISTS student_grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    course_code VARCHAR(20) REFERENCES courses(code) ON DELETE CASCADE,
    semester INT NOT NULL,
    internal1_marks NUMERIC(5, 2) DEFAULT 0,
    internal2_marks NUMERIC(5, 2) DEFAULT 0,
    assignment_marks NUMERIC(5, 2) DEFAULT 0,
    end_sem_marks NUMERIC(5, 2) DEFAULT 0,
    total_marks NUMERIC(5, 2) DEFAULT 0,
    grade_letter VARCHAR(5),
    grade_points NUMERIC(3, 1),
    status VARCHAR(15) DEFAULT 'Passed' CHECK (status IN ('Passed', 'Failed', 'Arrear', 'Pending')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. FEE STRUCTURE & TRANSACTIONS
CREATE TABLE IF NOT EXISTS fee_structures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academic_year VARCHAR(20) NOT NULL,
    semester INT NOT NULL,
    department_code VARCHAR(10) REFERENCES departments(code),
    tuition_fee NUMERIC(10, 2) NOT NULL,
    hostel_fee NUMERIC(10, 2) DEFAULT 0,
    exam_fee NUMERIC(10, 2) DEFAULT 0,
    library_fee NUMERIC(10, 2) DEFAULT 0,
    total_amount NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS fee_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    receipt_no VARCHAR(50) UNIQUE NOT NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    fee_type VARCHAR(50) DEFAULT 'Tuition Fee',
    payment_mode VARCHAR(30) CHECK (payment_mode IN ('Online / UPI', 'Credit Card', 'Net Banking', 'Cheque / DD', 'Cash')),
    transaction_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed', 'refunded')),
    payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. PLACEMENT & INTERNSHIP DRIVES
CREATE TABLE IF NOT EXISTS placement_drives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(150) NOT NULL,
    company_logo TEXT,
    job_title VARCHAR(150) NOT NULL,
    job_type VARCHAR(30) CHECK (job_type IN ('Full-time', 'Internship', 'Intern + FTE')),
    package_ctc VARCHAR(50) NOT NULL, -- e.g. "12.5 LPA"
    package_value NUMERIC(6, 2), -- e.g. 12.50
    min_cgpa NUMERIC(4, 2) DEFAULT 6.0,
    max_backlogs INT DEFAULT 0,
    eligible_departments TEXT[], -- e.g. ARRAY['CSE', 'ECE', 'IT']
    drive_date DATE NOT NULL,
    deadline DATE NOT NULL,
    location VARCHAR(100),
    description TEXT,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('upcoming', 'open', 'in_progress', 'completed'))
);

CREATE TABLE IF NOT EXISTS placement_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    drive_id UUID REFERENCES placement_drives(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    stage VARCHAR(30) DEFAULT 'Applied' CHECK (stage IN ('Applied', 'Shortlisted', 'OA Cleared', 'Interview Round', 'Offered', 'Rejected')),
    offer_letter_url TEXT,
    package_offered VARCHAR(50),
    remarks TEXT
);

-- 9. DIGITAL CERTIFICATES & CLEARANCE REQUESTS
CREATE TABLE IF NOT EXISTS document_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_number VARCHAR(50) UNIQUE NOT NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('Bonafide Certificate', 'Transfer Certificate (TC)', 'Migration Certificate', 'Course Completion', 'Character Certificate')),
    purpose TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'issued', 'rejected')),
    approved_by VARCHAR(150),
    issue_date DATE,
    certificate_code VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. CAMPUS NOTICES & CIRCULARS
CREATE TABLE IF NOT EXISTS notices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) CHECK (category IN ('Academic', 'Examination', 'Placement', 'Event', 'Holiday', 'Administrative')),
    content TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    target_role VARCHAR(30) DEFAULT 'all' CHECK (target_role IN ('all', 'students', 'faculty', 'parents')),
    author_name VARCHAR(150) NOT NULL,
    attachment_url TEXT,
    published_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students(roll_number);
CREATE INDEX IF NOT EXISTS idx_students_department ON students(department_code);
CREATE INDEX IF NOT EXISTS idx_students_stage ON students(lifecycle_stage);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance_records(student_id, date);
CREATE INDEX IF NOT EXISTS idx_grades_student_sem ON student_grades(student_id, semester);
CREATE INDEX IF NOT EXISTS idx_payments_student ON fee_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_placements_drive ON placement_applications(drive_id);
