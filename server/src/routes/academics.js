const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');

// GET /api/academics/departments
router.get('/departments', (req, res) => {
  res.json({
    success: true,
    data: store.departments
  });
});

// GET /api/academics/courses
router.get('/courses', (req, res) => {
  const { department, semester } = req.query;
  let filtered = [...store.courses];

  if (department && department !== 'ALL') {
    filtered = filtered.filter(c => c.department_code === department);
  }
  if (semester && semester !== 'ALL') {
    filtered = filtered.filter(c => c.semester === parseInt(semester));
  }

  res.json({
    success: true,
    count: filtered.length,
    data: filtered
  });
});

// POST /api/academics/courses - Add new course/subject
router.post('/courses', (req, res) => {
  const newCourse = {
    id: `c-${Date.now()}`,
    code: req.body.code,
    name: req.body.name,
    department_code: req.body.department_code,
    semester: parseInt(req.body.semester) || 1,
    credits: parseInt(req.body.credits) || 3,
    course_type: req.body.course_type || 'Theory',
    syllabus: req.body.syllabus || '',
    faculty: req.body.faculty || 'Unassigned',
    room: req.body.room || 'Room 101',
    timing: req.body.timing || 'Mon, Wed 10:00 AM'
  };

  store.courses.push(newCourse);
  res.status(201).json({ success: true, message: 'Course created', data: newCourse });
});

// GET /api/academics/timetable - Get weekly schedule matrix
router.get('/timetable', (req, res) => {
  const { department = 'CSE', semester = 6 } = req.query;

  const timetable = [
    { day: 'Monday', slots: [
      { time: '09:00 - 10:00 AM', code: 'CS601', name: 'Full Stack Web Dev', faculty: 'Dr. Priya Sundaram', room: 'Lab 4', type: 'Practical' },
      { time: '10:00 - 11:00 AM', code: 'CS601', name: 'Full Stack Web Dev', faculty: 'Dr. Priya Sundaram', room: 'Lab 4', type: 'Practical' },
      { time: '11:15 - 12:15 PM', code: 'CS602', name: 'Machine Learning', faculty: 'Dr. Arjun Mehta', room: 'Hall 402', type: 'Theory' },
      { time: '01:30 - 02:30 PM', code: 'CS701', name: 'Cloud Computing', faculty: 'Prof. Arthur Sterling', room: 'Hall 305', type: 'Theory' },
      { time: '02:30 - 03:30 PM', code: 'PROJ', name: 'Capstone Mentoring', faculty: 'Dr. Ramesh Kumar', room: 'Incubation Cell', type: 'Seminar' }
    ]},
    { day: 'Tuesday', slots: [
      { time: '09:00 - 10:00 AM', code: 'CS502', name: 'DBMS Advanced', faculty: 'Prof. Arvind Menon', room: 'Hall 304', type: 'Theory' },
      { time: '10:00 - 11:00 AM', code: 'CS701', name: 'Cloud Computing', faculty: 'Prof. Arthur Sterling', room: 'Hall 305', type: 'Theory' },
      { time: '11:15 - 12:15 PM', code: 'CS602', name: 'Machine Learning', faculty: 'Dr. Arjun Mehta', room: 'Hall 402', type: 'Theory' },
      { time: '01:30 - 03:30 PM', code: 'CS602L', name: 'AI & ML Lab Session', faculty: 'Dr. Arjun Mehta', room: 'AI Studio', type: 'Practical' }
    ]},
    { day: 'Wednesday', slots: [
      { time: '09:00 - 10:00 AM', code: 'CS601', name: 'Full Stack Web Dev', faculty: 'Dr. Priya Sundaram', room: 'Hall 301', type: 'Theory' },
      { time: '10:00 - 11:00 AM', code: 'CS501', name: 'Data Structures Adv', faculty: 'Dr. Priya Sundaram', room: 'Hall 301', type: 'Theory' },
      { time: '11:15 - 12:15 PM', code: 'LIB', name: 'Research & Library Hours', faculty: 'Librarian', room: 'Central Library', type: 'Seminar' },
      { time: '01:30 - 02:30 PM', code: 'CS602', name: 'Machine Learning', faculty: 'Dr. Arjun Mehta', room: 'Hall 402', type: 'Theory' }
    ]},
    { day: 'Thursday', slots: [
      { time: '09:00 - 10:00 AM', code: 'CS701', name: 'Cloud Computing', faculty: 'Prof. Arthur Sterling', room: 'Hall 305', type: 'Theory' },
      { time: '10:00 - 11:00 AM', code: 'CS502', name: 'DBMS Advanced', faculty: 'Prof. Arvind Menon', room: 'Hall 304', type: 'Theory' },
      { time: '11:15 - 12:15 PM', code: 'TPO', name: 'Placement Soft Skills & Mock GD', faculty: 'Capt. Rajesh Verma', room: 'Seminar Hall', type: 'Seminar' },
      { time: '01:30 - 03:30 PM', code: 'HACK', name: 'Coding Club & Open Source Workshop', faculty: 'Dr. Priya Sundaram', room: 'Innovation Lab', type: 'Practical' }
    ]},
    { day: 'Friday', slots: [
      { time: '09:00 - 10:00 AM', code: 'CS601', name: 'Full Stack Web Dev', faculty: 'Dr. Priya Sundaram', room: 'Hall 301', type: 'Theory' },
      { time: '10:00 - 11:00 AM', code: 'CS701', name: 'Cloud Computing', faculty: 'Prof. Arthur Sterling', room: 'Hall 305', type: 'Theory' },
      { time: '11:15 - 12:15 PM', code: 'SEMINAR', name: 'Industry Expert Guest Lecture', faculty: 'Guest Speaker', room: 'Main Auditorium', type: 'Seminar' },
      { time: '02:00 - 04:00 PM', code: 'CS601L', name: 'Full Stack Web Dev Lab', faculty: 'Dr. Priya Sundaram', room: 'Lab 4', type: 'Practical' }
    ]}
  ];

  res.json({
    success: true,
    department,
    semester,
    data: timetable
  });
});

module.exports = router;
