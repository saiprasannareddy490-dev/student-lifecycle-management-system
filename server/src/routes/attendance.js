const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');

// GET /api/attendance/schedule - Year-wise class schedule
router.get('/schedule', (req, res) => {
  const { year } = req.query;
  const CLASS_SCHEDULE = {
    1: { year: 1, label: 'First Year', color: 'blue', sections: ['A','B'], classes: [
      { period: 1, slot: '09:00 - 10:00 AM', subject_code: 'BS101', subject: 'Engineering Mathematics I', teacher: 'Dr. Lakshmi Prasad', room: 'Hall 101', type: 'Theory',
        substitute_faculty: ['Prof. Suresh Babu', 'Prof. Meena Iyer'] },
      { period: 2, slot: '10:00 - 11:00 AM', subject_code: 'BS102', subject: 'Engineering Physics', teacher: 'Dr. Ramesh Kumar', room: 'Hall 102', type: 'Theory',
        substitute_faculty: ['Dr. Anjali Verma', 'Prof. James Wilson'] },
      { period: 3, slot: '11:15 - 12:15 PM', subject_code: 'CS101', subject: 'Programming in C', teacher: 'Prof. Sunita Reddy', room: 'Lab 1', type: 'Lab',
        substitute_faculty: ['Prof. Arvind Menon', 'Dr. Anita Sharma'] },
      { period: 4, slot: '01:00 - 02:00 PM', subject_code: 'BS103', subject: 'Engineering Chemistry', teacher: 'Dr. Anjali Verma', room: 'Hall 103', type: 'Theory',
        substitute_faculty: ['Dr. Ramesh Kumar', 'Prof. James Wilson'] },
      { period: 5, slot: '02:00 - 03:00 PM', subject_code: 'HS101', subject: 'English for Communication', teacher: 'Prof. James Wilson', room: 'Hall 104', type: 'Theory',
        substitute_faculty: ['Prof. Arjun Nair', 'Prof. Sunita Reddy'] },
      { period: 6, slot: '03:00 - 04:00 PM', subject_code: 'CE101', subject: 'Engineering Drawing', teacher: 'Prof. Arjun Nair', room: 'Drawing Hall', type: 'Practical',
        substitute_faculty: ['Prof. Kiran Kumar', 'Prof. Sunita Reddy'] },
    ]},
    2: { year: 2, label: 'Second Year', color: 'emerald', sections: ['A','B','C'], classes: [
      { period: 1, slot: '09:00 - 10:00 AM', subject_code: 'CS201', subject: 'Data Structures & Algorithms', teacher: 'Dr. Priya Sundaram', room: 'Hall 201', type: 'Theory',
        substitute_faculty: ['Prof. Arvind Menon', 'Dr. Anita Sharma'] },
      { period: 2, slot: '10:00 - 11:00 AM', subject_code: 'CS202', subject: 'Digital Logic Design', teacher: 'Prof. Arvind Menon', room: 'Hall 202', type: 'Theory',
        substitute_faculty: ['Prof. Kiran Kumar', 'Dr. Ramesh Naidu'] },
      { period: 3, slot: '11:15 - 12:15 PM', subject_code: 'CS203', subject: 'Object Oriented Programming (Java)', teacher: 'Dr. Anita Sharma', room: 'Lab 2', type: 'Lab',
        substitute_faculty: ['Dr. Priya Sundaram', 'Prof. Deepak Joshi'] },
      { period: 4, slot: '01:00 - 02:00 PM', subject_code: 'MA201', subject: 'Discrete Mathematics', teacher: 'Dr. Suresh Babu', room: 'Hall 203', type: 'Theory',
        substitute_faculty: ['Dr. Lakshmi Prasad', 'Prof. Meena Iyer'] },
      { period: 5, slot: '02:00 - 03:00 PM', subject_code: 'CS204', subject: 'Computer Organization & Architecture', teacher: 'Prof. Kiran Kumar', room: 'Hall 204', type: 'Theory',
        substitute_faculty: ['Prof. Arvind Menon', 'Dr. Ramesh Naidu'] },
      { period: 6, slot: '03:00 - 04:00 PM', subject_code: 'CS205', subject: 'Database Systems Lab', teacher: 'Prof. Arvind Menon', room: 'Lab 3', type: 'Lab',
        substitute_faculty: ['Dr. Anita Sharma', 'Prof. Deepak Joshi'] },
    ]},
    3: { year: 3, label: 'Third Year', color: 'violet', sections: ['A','B','C'], classes: [
      { period: 1, slot: '09:00 - 10:00 AM', subject_code: 'CS301', subject: 'Operating Systems', teacher: 'Dr. Ramesh Naidu', room: 'Hall 301', type: 'Theory',
        substitute_faculty: ['Prof. Kiran Kumar', 'Prof. Arthur Sterling'] },
      { period: 2, slot: '10:00 - 11:00 AM', subject_code: 'CS302', subject: 'Computer Networks', teacher: 'Prof. Arthur Sterling', room: 'Hall 302', type: 'Theory',
        substitute_faculty: ['Dr. Ramesh Naidu', 'Prof. Deepak Joshi'] },
      { period: 3, slot: '11:15 - 12:15 PM', subject_code: 'CS303', subject: 'Web Technologies (Full Stack)', teacher: 'Dr. Priya Sundaram', room: 'Lab 4', type: 'Lab',
        substitute_faculty: ['Prof. Deepak Joshi', 'Dr. Anita Sharma'] },
      { period: 4, slot: '01:00 - 02:00 PM', subject_code: 'CS304', subject: 'Machine Learning', teacher: 'Dr. Arjun Mehta', room: 'Hall 303', type: 'Theory',
        substitute_faculty: ['Dr. Nandini Krishnan', 'Prof. Venkat Rao'] },
      { period: 5, slot: '02:00 - 03:00 PM', subject_code: 'CS305', subject: 'Software Engineering', teacher: 'Prof. Deepak Joshi', room: 'Hall 304', type: 'Theory',
        substitute_faculty: ['Dr. Priya Sundaram', 'Prof. Arthur Sterling'] },
      { period: 6, slot: '03:00 - 04:00 PM', subject_code: 'CS306', subject: 'Cloud Computing Lab', teacher: 'Prof. Arthur Sterling', room: 'Lab 5', type: 'Lab',
        substitute_faculty: ['Prof. Venkat Rao', 'Dr. Arjun Mehta'] },
    ]},
    4: { year: 4, label: 'Fourth Year', color: 'amber', sections: ['A','B'], classes: [
      { period: 1, slot: '09:00 - 10:00 AM', subject_code: 'CS401', subject: 'Artificial Intelligence', teacher: 'Dr. Arjun Mehta', room: 'Hall 401', type: 'Theory',
        substitute_faculty: ['Dr. Nandini Krishnan', 'Prof. Venkat Rao'] },
      { period: 2, slot: '10:00 - 11:00 AM', subject_code: 'CS402', subject: 'Information Security & Cryptography', teacher: 'Dr. Nandini Krishnan', room: 'Hall 402', type: 'Theory',
        substitute_faculty: ['Dr. Arjun Mehta', 'Prof. Arthur Sterling'] },
      { period: 3, slot: '11:15 - 12:15 PM', subject_code: 'CS403', subject: 'Big Data Analytics Lab', teacher: 'Dr. Arjun Mehta', room: 'Lab 6', type: 'Lab',
        substitute_faculty: ['Dr. Nandini Krishnan', 'Prof. Deepak Joshi'] },
      { period: 4, slot: '01:00 - 02:00 PM', subject_code: 'CS404', subject: 'Internet of Things (IoT)', teacher: 'Prof. Venkat Rao', room: 'Hall 403', type: 'Theory',
        substitute_faculty: ['Prof. Arthur Sterling', 'Dr. Ramesh Naidu'] },
      { period: 5, slot: '02:00 - 03:00 PM', subject_code: 'CS405', subject: 'Project Work / Seminar', teacher: 'Dr. Priya Sundaram', room: 'Seminar Hall', type: 'Project',
        substitute_faculty: ['Prof. Deepak Joshi', 'Dr. Arjun Mehta'] },
      { period: 6, slot: '03:00 - 04:00 PM', subject_code: 'CS406', subject: 'Elective: Deep Learning', teacher: 'Dr. Arjun Mehta', room: 'Hall 404', type: 'Elective',
        substitute_faculty: ['Dr. Nandini Krishnan', 'Prof. Venkat Rao'] },
    ]}
  };
  if (year && CLASS_SCHEDULE[parseInt(year)]) return res.json({ success: true, data: CLASS_SCHEDULE[parseInt(year)] });
  res.json({ success: true, data: Object.values(CLASS_SCHEDULE) });
});

// GET /api/attendance/summary - Attendance breakdown by student
router.get('/summary', (req, res) => {
  const { student_id = 'stu-1' } = req.query;
  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id) || store.students[0];

  // Subject-wise calculated attendance stats
  const subjectBreakdown = [
    { code: 'CS601', name: 'Full Stack Web Development', faculty: 'Dr. Priya Sundaram', total_classes: 36, attended: 33, percentage: 91.6, status: 'Good' },
    { code: 'CS602', name: 'Machine Learning & Neural Nets', faculty: 'Dr. Arjun Mehta', total_classes: 32, attended: 29, percentage: 90.6, status: 'Good' },
    { code: 'CS701', name: 'Cloud Computing & DevOps', faculty: 'Prof. Arthur Sterling', total_classes: 28, attended: 24, percentage: 85.7, status: 'Good' },
    { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. Arvind Menon', total_classes: 30, attended: 26, percentage: 86.6, status: 'Good' }
  ];

  // If viewing a student with low attendance (e.g. stu-3)
  if (student.id === 'stu-3') {
    subjectBreakdown[0] = { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. Arvind Menon', total_classes: 30, attended: 19, percentage: 63.3, status: 'Critical Shortage' };
    subjectBreakdown[1] = { code: 'AI501', name: 'Natural Language Processing', faculty: 'Dr. Arjun Mehta', total_classes: 28, attended: 20, percentage: 71.4, status: 'Shortage Warning' };
  }

  const overallRate = student.attendance_rate || 88.5;

  res.json({
    success: true,
    student: {
      id: student.id,
      name: `${student.first_name} ${student.last_name}`,
      roll_number: student.roll_number,
      department: student.department_code,
      semester: student.current_semester,
      overall_percentage: overallRate,
      has_shortage: overallRate < 75.0,
      min_required_percentage: 75.0
    },
    subjectBreakdown,
    recentLogs: store.attendanceRecords.filter(a => a.student_id === student.id)
  });
});

// POST /api/attendance/mark - Batch mark attendance for a class
router.post('/mark', (req, res) => {
  const { course_code, date, slot, entries } = req.body;
  // entries: [{ student_id, status, remarks }]

  if (!entries || !Array.isArray(entries)) {
    return res.status(400).json({ success: false, message: 'Invalid entries payload' });
  }

  const newRecords = [];
  entries.forEach(item => {
    const rec = {
      id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      student_id: item.student_id,
      course_code: course_code || 'CS601',
      date: date || new Date().toISOString().split('T')[0],
      slot: slot || '09:00 - 10:00 AM',
      status: item.status || 'present',
      remarks: item.remarks || '',
      marked_by: 'Dr. Priya Sundaram'
    };
    store.attendanceRecords.unshift(rec);
    newRecords.push(rec);

    // Dynamically adjust student's attendance_rate slightly
    const student = store.students.find(s => s.id === item.student_id);
    if (student) {
      if (item.status === 'absent') {
        student.attendance_rate = Math.max(50.0, +(student.attendance_rate - 1.2).toFixed(1));
      } else if (item.status === 'present') {
        student.attendance_rate = Math.min(100.0, +(student.attendance_rate + 0.4).toFixed(1));
      }
    }
  });

  res.status(201).json({
    success: true,
    message: `Attendance marked successfully for ${entries.length} students`,
    data: newRecords
  });
});

// GET /api/attendance/leaves - List leave applications
router.get('/leaves', (req, res) => {
  res.json({
    success: true,
    data: store.leaveRequests
  });
});

// POST /api/attendance/leaves - Submit leave application
router.post('/leaves', (req, res) => {
  const payload = req.body;
  const newLeave = {
    id: `lv-${Date.now()}`,
    student_id: payload.student_id || 'stu-1',
    student_name: payload.student_name || 'Aarav Patel',
    roll_number: payload.roll_number || '2023CS101',
    department: payload.department || 'CSE',
    leave_type: payload.leave_type || 'Casual Leave',
    from_date: payload.from_date,
    to_date: payload.to_date,
    total_days: parseInt(payload.total_days) || 1,
    reason: payload.reason || 'Personal emergency',
    status: 'Pending Review',
    approved_by: null,
    applied_at: new Date().toISOString().split('T')[0]
  };

  store.leaveRequests.unshift(newLeave);
  res.status(201).json({
    success: true,
    message: 'Leave application submitted to Faculty Advisor',
    data: newLeave
  });
});

// PATCH /api/attendance/leaves/:id/status - Approve or reject leave
router.patch('/leaves/:id/status', (req, res) => {
  const { status, approved_by } = req.body;
  const leave = store.leaveRequests.find(l => l.id === req.params.id);
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave request not found' });
  }

  leave.status = status || 'Approved';
  leave.approved_by = approved_by || 'Dr. Priya Sundaram';

  res.json({
    success: true,
    message: `Leave application ${leave.status.toLowerCase()}`,
    data: leave
  });
});

module.exports = router;
