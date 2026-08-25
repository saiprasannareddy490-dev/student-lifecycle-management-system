/**
 * MongoDB Seed Script
 * Run: node src/seed.js
 * Seeds all collections with initial demo data.
 */

require('dotenv').config();
const mongoose = require('mongoose');

const Department = require('./models/Department');
const Student    = require('./models/Student');
const Course     = require('./models/Course');
const Notice     = require('./models/Notice');
const FeePayment = require('./models/FeePayment');
const { PlacementDrive, PlacementApplication } = require('./models/Placement');
const { LeaveRequest } = require('./models/Attendance');
const DocumentRequest   = require('./models/DocumentRequest');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI missing in .env'); process.exit(1); }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    tls: true,
    tlsInsecure: true,
  });
  console.log('✅ Connected to MongoDB Atlas');

  // ── Departments ───────────────────────────────────────────────
  await Department.deleteMany({});
  await Department.insertMany([
    { code: 'CSE', name: 'Computer Science & Engineering',           hod_name: 'Dr. Ramesh Kumar, Ph.D.',   total_faculty: 28, total_students: 480, established_year: 2005 },
    { code: 'CSM', name: 'CSE (AI & Machine Learning)',              hod_name: 'Dr. Priya Sundaram, Ph.D.', total_faculty: 18, total_students: 240, established_year: 2021 },
    { code: 'CSD', name: 'CSE (Data Science)',                       hod_name: 'Dr. Arjun Mehta, Ph.D.',    total_faculty: 16, total_students: 240, established_year: 2022 },
    { code: 'ECE', name: 'Electronics & Communication Engg.',        hod_name: 'Dr. Sunita Sharma, Ph.D.',  total_faculty: 20, total_students: 360, established_year: 2006 },
    { code: 'EEE', name: 'Electrical & Electronics Engg.',           hod_name: 'Dr. Vikram Reddy, Ph.D.',   total_faculty: 15, total_students: 220, established_year: 2004 }
  ]);
  console.log('✅ Departments seeded');

  // ── Students ──────────────────────────────────────────────────
  await Student.deleteMany({});
  await Student.insertMany([
    {
      roll_number: '2023CSE101', admission_number: 'ADM-2023-0101',
      first_name: 'Aarav', last_name: 'Patel', email: 'aarav.patel@apexuniversity.edu',
      phone: '+91 98765 43210', date_of_birth: '2004-03-15', gender: 'Male', blood_group: 'O+',
      address: '12 MG Road, Bengaluru, Karnataka', guardian_name: 'Sundar Patel',
      guardian_phone: '+91 98234 56789', guardian_email: 'sundar.patel@email.com',
      department_code: 'CSE', batch_year: '2023-2027', current_semester: 6, current_year: 3,
      section: 'A', admission_date: '2023-08-01', lifecycle_stage: 'active',
      cgpa: 8.75, attendance_rate: 88.2, fee_status: 'paid', backlogs: 0,
      mentor: 'Dr. Priya Sundaram',
      skills: ['React', 'Node.js', 'Python', 'Data Structures'],
      achievements: ['Hackathon Winner 2024', 'Dean\'s List Semester 3 & 4'],
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80'
    },
    {
      roll_number: '2023CSE102', admission_number: 'ADM-2023-0102',
      first_name: 'Diya', last_name: 'Sharma', email: 'diya.sharma@apexuniversity.edu',
      phone: '+91 98765 43220', date_of_birth: '2004-07-22', gender: 'Female', blood_group: 'B+',
      address: '45 Whitefield, Bengaluru, Karnataka', guardian_name: 'Meera Sharma',
      guardian_phone: '+91 98123 45678', guardian_email: 'meera.sharma@email.com',
      department_code: 'CSE', batch_year: '2023-2027', current_semester: 6, current_year: 3,
      section: 'A', admission_date: '2023-08-01', lifecycle_stage: 'internship',
      cgpa: 9.12, attendance_rate: 94.5, fee_status: 'paid', backlogs: 0,
      mentor: 'Dr. Ramesh Kumar',
      skills: ['Machine Learning', 'TensorFlow', 'Python', 'Data Science'],
      achievements: ['All-India Rank 89 in JEE Advanced', 'Best Project Award Sem 5'],
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
    },
    {
      roll_number: '2024CSM201', admission_number: 'ADM-2024-0089',
      first_name: 'Rohan', last_name: 'Verma', email: 'rohan.verma@apexuniversity.edu',
      phone: '+91 98765 43230', date_of_birth: '2005-02-18', gender: 'Male', blood_group: 'A+',
      address: '74/2 Rainbow Enclave, HSR Layout, Bengaluru', guardian_name: 'Kavita Verma',
      guardian_phone: '+91 98345 67890', guardian_email: 'kavita.verma@outlook.com',
      department_code: 'CSM', batch_year: '2024-2028', current_semester: 4, current_year: 2,
      section: 'B', admission_date: '2024-08-14', lifecycle_stage: 'active',
      cgpa: 7.15, attendance_rate: 68.4, fee_status: 'partial', backlogs: 1,
      mentor: 'Dr. Arjun Mehta',
      skills: ['Python', 'Pandas', 'Flask'],
      achievements: ['Member of Robotics Club'],
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    },
    {
      roll_number: '2022ECE301', admission_number: 'ADM-2022-0055',
      first_name: 'Sneha', last_name: 'Kulkarni', email: 'sneha.kulkarni@apexuniversity.edu',
      phone: '+91 98765 43240', date_of_birth: '2003-09-08', gender: 'Female', blood_group: 'AB+',
      address: '108 Lakeview Apartments, Indiranagar, Bengaluru', guardian_name: 'Pradeep Kulkarni',
      guardian_phone: '+91 98456 78901', guardian_email: 'pkulkarni@vsnl.com',
      department_code: 'ECE', batch_year: '2022-2026', current_semester: 8, current_year: 4,
      section: 'C', admission_date: '2022-08-05', lifecycle_stage: 'graduated',
      cgpa: 8.65, attendance_rate: 91.0, fee_status: 'paid', backlogs: 0,
      mentor: 'Dr. Sunita Sharma',
      skills: ['Embedded C', 'VLSI', 'IoT', 'MATLAB'],
      achievements: ['Placed at Texas Instruments (CTC 18 LPA)'],
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
    },
    {
      roll_number: '2025CSD401', admission_number: 'ADM-2025-0301',
      first_name: 'Ananya', last_name: 'Iyer', email: 'ananya.iyer@apexuniversity.edu',
      phone: '+91 98765 43250', date_of_birth: '2006-07-30', gender: 'Female', blood_group: 'O-',
      address: 'B-12 Brigade Gateway, Malleshwaram, Bengaluru', guardian_name: 'Murali Iyer',
      guardian_phone: '+91 98567 89012', guardian_email: 'murali.iyer@fintech.io',
      department_code: 'CSD', batch_year: '2025-2029', current_semester: 2, current_year: 1,
      section: 'D', admission_date: '2025-08-01', lifecycle_stage: 'admitted',
      cgpa: 8.90, attendance_rate: 96.5, fee_status: 'paid', backlogs: 0,
      mentor: 'Dr. Priya Sundaram',
      skills: ['C Programming', 'Data Analysis', 'Maths'],
      achievements: ['Entrance Rank #142 in State CET'],
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    },
    {
      roll_number: '2021EEE501', admission_number: 'ADM-2021-0012',
      first_name: 'Karthik', last_name: 'Nair', email: 'karthik.nair@alumni.apex.edu',
      phone: '+91 98765 43260', date_of_birth: '2002-12-04', gender: 'Male', blood_group: 'B-',
      address: '32 Coastal Breeze, Koramangala, Bengaluru', guardian_name: 'Radhakrishnan Nair',
      guardian_phone: '+91 98678 90123', guardian_email: 'rnair@kerala.org',
      department_code: 'EEE', batch_year: '2021-2025', current_semester: 8, current_year: 4,
      section: 'A', admission_date: '2021-08-01', lifecycle_stage: 'alumni',
      cgpa: 8.20, attendance_rate: 85.0, fee_status: 'paid', backlogs: 0,
      mentor: 'Dr. Vikram Reddy',
      skills: ['Power Systems', 'Circuit Design', 'MATLAB', 'Renewable Energy'],
      achievements: ['Power Systems Engineer at Schneider Electric'],
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80'
    }
  ]);
  console.log('✅ Students seeded');

  // ── Courses ───────────────────────────────────────────────────
  await Course.deleteMany({});
  await Course.insertMany([
    { code: 'CS601', name: 'Data Structures & Algorithms',      department_code: 'CSE', semester: 6, credits: 4, course_type: 'Theory', syllabus: 'Arrays, Linked Lists, Trees, Graphs, Dynamic Programming', faculty: 'Dr. Priya Sundaram', room: 'LH 201', timing: 'Mon, Wed 9:00 AM' },
    { code: 'CS602', name: 'Database Management Systems',       department_code: 'CSE', semester: 6, credits: 3, course_type: 'Theory', syllabus: 'SQL, ER Diagrams, Normalization, Transactions, NoSQL', faculty: 'Dr. Ramesh Kumar', room: 'LH 202', timing: 'Tue, Thu 10:00 AM' },
    { code: 'CS603', name: 'Operating Systems',                 department_code: 'CSE', semester: 6, credits: 3, course_type: 'Theory', syllabus: 'Process Management, Memory, File Systems, Scheduling', faculty: 'Dr. Arjun Mehta', room: 'LH 203', timing: 'Mon, Fri 11:00 AM' },
    { code: 'CS604', name: 'Machine Learning Lab',              department_code: 'CSE', semester: 6, credits: 2, course_type: 'Lab',    syllabus: 'Python, Scikit-learn, TensorFlow, Neural Networks', faculty: 'Dr. Priya Sundaram', room: 'Lab 301', timing: 'Wed 2:00 PM' },
    { code: 'CS701', name: 'Cloud Computing & DevOps',          department_code: 'CSE', semester: 7, credits: 3, course_type: 'Theory', syllabus: 'AWS/GCP, Docker, Kubernetes, CI/CD Pipelines', faculty: 'Dr. Thanveer Jahan', room: 'Hall 305', timing: 'Tue, Fri 10:30 AM' },
    { code: 'CS605', name: 'Computer Networks',                 department_code: 'CSE', semester: 6, credits: 3, course_type: 'Theory', syllabus: 'OSI Model, TCP/IP, Routing, Wireless Networks', faculty: 'Dr. Sunita Sharma', room: 'LH 204', timing: 'Thu, Sat 9:00 AM' }
  ]);
  console.log('✅ Courses seeded');

  // ── Notices ───────────────────────────────────────────────────
  await Notice.deleteMany({});
  await Notice.insertMany([
    { title: 'End Semester Examinations Schedule Released', content: 'The timetable for November 2026 End Semester Examinations has been published. Students are advised to check the academic portal.', category: 'Exam', priority: 'urgent', author: 'Academic Controller', likes: 42 },
    { title: 'Campus Placement Drive - Google India', content: 'Google India is visiting campus on September 12, 2026. Eligible students (CSE/CSM/CSD, CGPA ≥ 7.5) must register by Sept 5.', category: 'Placement', priority: 'high', author: 'TPO - Capt. Rajesh Verma', likes: 187 },
    { title: 'Fee Payment Deadline - Semester VII', content: 'The last date for fee payment for Semester VII is August 31, 2026. Late payments will attract a penalty of ₹500 per week.', category: 'Fee', priority: 'high', author: 'Finance Office', likes: 28 },
    { title: 'Annual Tech Fest "NEXUS 2026" Registrations Open', content: 'Register your teams for hackathons, coding competitions, paper presentations and cultural events at NEXUS 2026.', category: 'Event', priority: 'medium', author: 'Students Union', likes: 256 }
  ]);
  console.log('✅ Notices seeded');

  // ── Fee Payments ──────────────────────────────────────────────
  await FeePayment.deleteMany({});
  await FeePayment.insertMany([
    { student_id: 'aarav.patel@apexuniversity.edu', roll_number: '2023CSE101', student_name: 'Aarav Patel', amount: 85000, fee_type: 'Tuition', payment_mode: 'Online', transaction_id: 'TXN-2023-001', receipt_number: 'RCP-001', academic_year: '2026-2027', semester: 6, status: 'paid' },
    { student_id: 'aarav.patel@apexuniversity.edu', roll_number: '2023CSE101', student_name: 'Aarav Patel', amount: 12000, fee_type: 'Hostel',  payment_mode: 'UPI',    transaction_id: 'TXN-2023-002', receipt_number: 'RCP-002', academic_year: '2026-2027', semester: 6, status: 'paid' },
    { student_id: 'rohan.verma@apexuniversity.edu', roll_number: '2024CSM201', student_name: 'Rohan Verma',  amount: 85000, fee_type: 'Tuition', payment_mode: 'Net Banking', transaction_id: 'TXN-2024-001', receipt_number: 'RCP-003', academic_year: '2026-2027', semester: 4, status: 'pending' }
  ]);
  console.log('✅ Fee Payments seeded');

  // ── Placement Drives ──────────────────────────────────────────
  await PlacementDrive.deleteMany({});
  await PlacementApplication.deleteMany({});
  await PlacementDrive.insertMany([
    { company: 'Google India', logo: 'https://logo.clearbit.com/google.com', role: 'Software Development Engineer', package_lpa: 24, min_cgpa: 7.5, eligible_branches: ['CSE', 'CSM', 'CSD'], deadline: new Date('2026-09-05'), drive_date: new Date('2026-09-12'), location: 'Bengaluru', job_type: 'Full-time', status: 'active', description: 'SDE role at Google Bengaluru campus' },
    { company: 'Microsoft', logo: 'https://logo.clearbit.com/microsoft.com', role: 'Software Engineer – Azure', package_lpa: 20, min_cgpa: 7.0, eligible_branches: ['CSE', 'CSM', 'CSD', 'ECE'], deadline: new Date('2026-09-15'), drive_date: new Date('2026-09-20'), location: 'Hyderabad', job_type: 'Full-time', status: 'active', description: 'Cloud services SWE at Microsoft Hyderabad' },
    { company: 'Amazon', logo: 'https://logo.clearbit.com/amazon.com', role: 'SDE-1 (AWS)', package_lpa: 18, min_cgpa: 6.5, eligible_branches: ['CSE', 'CSM', 'CSD', 'ECE', 'EEE'], deadline: new Date('2026-09-25'), drive_date: new Date('2026-10-02'), location: 'Chennai', job_type: 'Full-time', status: 'active', description: 'AWS engineering team SDE-1 role' },
    { company: 'Goldman Sachs', logo: 'https://logo.clearbit.com/goldmansachs.com', role: 'Technology Analyst', package_lpa: 16, min_cgpa: 7.0, eligible_branches: ['CSE', 'CSM', 'ECE'], deadline: new Date('2026-09-10'), drive_date: new Date('2026-09-18'), location: 'Bengaluru', job_type: 'Full-time', status: 'active', description: 'Technology division analyst position' }
  ]);
  console.log('✅ Placement Drives seeded');

  // ── Document Requests ─────────────────────────────────────────
  await DocumentRequest.deleteMany({});
  await DocumentRequest.insertMany([
    { student_id: '2023CSE101', student_name: 'Aarav Patel', roll_number: '2023CSE101', department_code: 'CSE', doc_type: 'Bonafide', purpose: 'Internship Application at Infosys', status: 'issued', approved_by: 'Dr. Thanveer Jahan (Dean)', issued_at: new Date() },
    { student_id: '2023CSE102', student_name: 'Diya Sharma', roll_number: '2023CSE102', department_code: 'CSE', doc_type: 'Bonafide', purpose: 'Scholarship Application 2026', status: 'pending' }
  ]);
  console.log('✅ Document Requests seeded');

  // ── Leave Requests ────────────────────────────────────────────
  await LeaveRequest.deleteMany({});
  await LeaveRequest.insertMany([
    { student_id: '2023CSE101', student_name: 'Aarav Patel', roll_number: '2023CSE101', leave_type: 'OD', from_date: new Date('2026-08-25'), to_date: new Date('2026-08-26'), reason: 'Attending National Hackathon at IIT Bombay', status: 'approved', approved_by: 'Dr. Priya Sundaram' },
    { student_id: '2024CSM201', student_name: 'Rohan Verma', roll_number: '2024CSM201', leave_type: 'Medical', from_date: new Date('2026-08-20'), to_date: new Date('2026-08-22'), reason: 'Fever and viral infection (medical certificate attached)', status: 'pending' }
  ]);
  console.log('✅ Leave Requests seeded');

  console.log('\n🎉 All collections seeded successfully!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
