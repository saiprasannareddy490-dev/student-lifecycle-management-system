// Comprehensive In-Memory Mock Store - All Student Data Cleared
let departments = [
  { id: 'dept-1', code: 'CSE', name: 'Computer Science & Engineering', hod_name: 'Dr. Ramesh Kumar, Ph.D.', total_faculty: 28, total_students: 0, established_year: 2005 },
  { id: 'dept-2', code: 'CSM', name: 'CSE (AI & Machine Learning)', hod_name: 'Dr. Priya Sundaram, Ph.D.', total_faculty: 18, total_students: 0, established_year: 2021 },
  { id: 'dept-3', code: 'CSD', name: 'CSE (Data Science)', hod_name: 'Dr. Arjun Mehta, Ph.D.', total_faculty: 16, total_students: 0, established_year: 2022 },
  { id: 'dept-4', code: 'ECE', name: 'Electronics & Communication Engg.', hod_name: 'Dr. Sunita Sharma, Ph.D.', total_faculty: 20, total_students: 0, established_year: 2006 },
  { id: 'dept-5', code: 'EEE', name: 'Electrical & Electronics Engg.', hod_name: 'Dr. Vikram Reddy, Ph.D.', total_faculty: 15, total_students: 0, established_year: 2004 }
];

let profiles = [
  {
    id: 'user-admin',
    email: 'admin@apexuniversity.edu',
    name: 'Dr. Thanveer Jahan',
    role: 'admin',
    designation: 'Dean of Academic Affairs',
    department_code: 'CSE',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'active'
  },
  {
    id: 'user-faculty',
    email: 'faculty@apexuniversity.edu',
    name: 'Dr. Priya Sundaram',
    role: 'faculty',
    designation: 'Associate Professor & HOD-in-charge',
    department_code: 'CSE',
    phone: '+91 98765 43211',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    status: 'active'
  },
  {
    id: 'user-student',
    email: 'student@apexuniversity.edu',
    name: 'Student Login',
    role: 'student',
    student_id: '2023CSE101',
    roll_number: '2023CSE101',
    department_code: 'CSE',
    phone: '+91 90000 00000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student',
    status: 'active'
  },
  {
    id: 'user-placement',
    email: 'placement@apexuniversity.edu',
    name: 'Capt. Rajesh Verma',
    role: 'placement_officer',
    designation: 'Head - Training & Corporate Relations',
    department_code: 'CSE',
    phone: '+91 98765 43213',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'active'
  },
  {
    id: 'user-finance',
    email: 'finance@apexuniversity.edu',
    name: 'Meenakshi Iyer, CA',
    role: 'finance',
    designation: 'Chief Accounts & Comptroller',
    department_code: 'ADMIN',
    phone: '+91 98765 43214',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'active'
  }
];

let students = [];

let courses = [
  { id: 'c-1', code: 'CS501', name: 'Data Structures & Algorithms', department_code: 'CSE', semester: 3, credits: 4, course_type: 'Theory', syllabus: 'Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, Complexity', faculty: 'Dr. Priya Sundaram', room: 'Hall 301', timing: 'Mon, Wed 09:30 AM' },
  { id: 'c-2', code: 'CS502', name: 'Database Management Systems', department_code: 'CSE', semester: 4, credits: 4, course_type: 'Theory', syllabus: 'Relational Algebra, SQL, Normalization, Transactions, Indexing', faculty: 'Prof. Arvind Menon', room: 'Hall 304', timing: 'Tue, Thu 11:00 AM' },
  { id: 'c-3', code: 'CS601', name: 'Full Stack Web Development', department_code: 'CSE', semester: 6, credits: 4, course_type: 'Practical', syllabus: 'React, Node.js, REST APIs, Microservices, Cloud Deployment', faculty: 'Dr. Priya Sundaram', room: 'Lab 4 (Web Hub)', timing: 'Mon, Fri 02:00 PM' },
  { id: 'c-4', code: 'CS602', name: 'Machine Learning & Neural Nets', department_code: 'CSE', semester: 6, credits: 3, course_type: 'Theory', syllabus: 'Supervised/Unsupervised Learning, CNN, RNN, Transformers, PyTorch', faculty: 'Dr. Arjun Mehta', room: 'Hall 402', timing: 'Wed, Thu 01:30 PM' },
  { id: 'c-5', code: 'CS701', name: 'Cloud Computing & DevOps', department_code: 'CSE', semester: 7, credits: 3, course_type: 'Theory', syllabus: 'AWS/GCP, Docker, Kubernetes, CI/CD Pipelines, Terraform', faculty: 'Dr. Thanveer Jahan', room: 'Hall 305', timing: 'Tue, Fri 10:30 AM' },
  { id: 'c-6', code: 'EC401', name: 'Digital Signal Processing', department_code: 'ECE', semester: 4, credits: 4, course_type: 'Theory', syllabus: 'Fourier Transforms, Filter Design, Discrete Time Systems', faculty: 'Dr. Sunita Sharma', room: 'Hall 201', timing: 'Mon, Wed 11:30 AM' }
];

let attendanceRecords = [];
let examSchedules = [
  { id: 'ex-1', title: 'Mid-Term 1: Full Stack Web Dev', course_code: 'CS601', exam_type: 'Mid-Term 1', exam_date: '2026-09-15', start_time: '10:00 AM', end_time: '11:30 AM', room: 'Hall 301, 302', max_marks: 50 },
  { id: 'ex-2', title: 'Mid-Term 1: Machine Learning', course_code: 'CS602', exam_type: 'Mid-Term 1', exam_date: '2026-09-17', start_time: '10:00 AM', end_time: '11:30 AM', room: 'Hall 401, 402', max_marks: 50 },
  { id: 'ex-3', title: 'Semester Final: Full Stack Web Dev Lab', course_code: 'CS601', exam_type: 'Lab Practical', exam_date: '2026-11-20', start_time: '09:00 AM', end_time: '01:00 PM', room: 'Web Dev Lab', max_marks: 100 },
  { id: 'ex-4', title: 'Semester Final: Machine Learning Theory', course_code: 'CS602', exam_type: 'Semester Final', exam_date: '2026-11-25', start_time: '02:00 PM', end_time: '05:00 PM', room: 'Auditorium Block A', max_marks: 100 }
];
let studentGrades = [];

let feeStructures = [
  { id: 'fs-1', academic_year: '2026-2027', semester: 6, department_code: 'CSE', tuition_fee: 65000, hostel_fee: 30000, exam_fee: 3500, library_fee: 1500, total_amount: 100000 },
  { id: 'fs-2', academic_year: '2026-2027', semester: 4, department_code: 'CSM', tuition_fee: 70000, hostel_fee: 30000, exam_fee: 3500, library_fee: 1500, total_amount: 105000 }
];

let feePayments = [];
let placementDrives = [];
let placementApplications = [];
let documentRequests = [];
let notices = [];
let leaveRequests = [];

module.exports = {
  departments,
  profiles,
  students,
  courses,
  attendanceRecords,
  examSchedules,
  studentGrades,
  feeStructures,
  feePayments,
  placementDrives,
  placementApplications,
  documentRequests,
  notices,
  leaveRequests
};
