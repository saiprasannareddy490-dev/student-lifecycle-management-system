const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');

// GET /api/exams/schedules - List upcoming and past exams
router.get('/schedules', (req, res) => {
  res.json({
    success: true,
    data: store.examSchedules
  });
});

// POST /api/exams/schedules - Create exam schedule
router.post('/schedules', (req, res) => {
  const newExam = {
    id: `ex-${Date.now()}`,
    title: req.body.title,
    course_code: req.body.course_code,
    exam_type: req.body.exam_type || 'Mid-Term 1',
    exam_date: req.body.exam_date,
    start_time: req.body.start_time || '10:00 AM',
    end_time: req.body.end_time || '11:30 AM',
    room: req.body.room || 'Examination Block',
    max_marks: parseInt(req.body.max_marks) || 100
  };

  store.examSchedules.unshift(newExam);
  res.status(201).json({ success: true, message: 'Exam schedule published', data: newExam });
});

// GET /api/exams/grades/:student_id - Get complete transcript / grade cards
router.get('/grades/:student_id', (req, res) => {
  const { student_id } = req.params;
  const gradeRecord = store.studentGrades.find(g => g.student_id === student_id || g.roll_number === student_id);

  if (!gradeRecord) {
    // Generate default structure for requested student
    const student = store.students.find(s => s.id === student_id || s.roll_number === student_id) || store.students[0];
    const generated = {
      id: `grd-${Date.now()}`,
      student_id: student.id,
      student_name: `${student.first_name} ${student.last_name}`,
      roll_number: student.roll_number,
      semester: student.current_semester,
      academic_year: '2025-2026',
      courses: [
        { course_code: 'CS601', course_name: 'Full Stack Web Development', credits: 4, internal1: 22, internal2: 24, assignment: 10, end_sem: 37, total: 93, grade: 'O', grade_point: 10.0, status: 'Passed' },
        { course_code: 'CS602', course_name: 'Machine Learning & Neural Nets', credits: 3, internal1: 20, internal2: 21, assignment: 9, end_sem: 35, total: 85, grade: 'A+', grade_point: 9.0, status: 'Passed' },
        { course_code: 'CS701', course_name: 'Cloud Computing & DevOps', credits: 3, internal1: 21, internal2: 23, assignment: 9, end_sem: 36, total: 89, grade: 'A+', grade_point: 9.0, status: 'Passed' },
        { course_code: 'CS601L', course_name: 'Full Stack Development Lab', credits: 2, internal1: 25, internal2: 25, assignment: 10, end_sem: 40, total: 100, grade: 'O', grade_point: 10.0, status: 'Passed' }
      ],
      semester_gpa: student.cgpa || 8.84,
      cumulative_gpa: student.cgpa || 8.84,
      total_credits: 12,
      credits_earned: 12,
      result_status: 'PASSED'
    };
    return res.json({ success: true, data: generated });
  }

  res.json({
    success: true,
    data: gradeRecord
  });
});

// POST /api/exams/grades/entry - Submit/Update marks for student course
router.post('/grades/entry', (req, res) => {
  const { student_id, course_code, internal1, internal2, assignment, end_sem } = req.body;

  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  const i1 = parseFloat(internal1) || 0;
  const i2 = parseFloat(internal2) || 0;
  const asg = parseFloat(assignment) || 0;
  const end = parseFloat(end_sem) || 0;
  const total = i1 + i2 + asg + end;

  let grade = 'F';
  let grade_point = 0.0;
  let status = 'Failed';

  if (total >= 90) { grade = 'O'; grade_point = 10.0; status = 'Passed'; }
  else if (total >= 80) { grade = 'A+'; grade_point = 9.0; status = 'Passed'; }
  else if (total >= 70) { grade = 'A'; grade_point = 8.0; status = 'Passed'; }
  else if (total >= 60) { grade = 'B+'; grade_point = 7.0; status = 'Passed'; }
  else if (total >= 50) { grade = 'B'; grade_point = 6.0; status = 'Passed'; }
  else if (total >= 40) { grade = 'C'; grade_point = 5.0; status = 'Passed'; }

  // Check if grade sheet exists
  let gradeRecord = store.studentGrades.find(g => g.student_id === student.id);
  if (!gradeRecord) {
    gradeRecord = {
      id: `grd-${Date.now()}`,
      student_id: student.id,
      student_name: `${student.first_name} ${student.last_name}`,
      roll_number: student.roll_number,
      semester: student.current_semester,
      academic_year: '2025-2026',
      courses: [],
      semester_gpa: grade_point,
      cumulative_gpa: grade_point,
      total_credits: 4,
      credits_earned: status === 'Passed' ? 4 : 0,
      result_status: status === 'Passed' ? 'PASSED' : 'ARREAR'
    };
    store.studentGrades.push(gradeRecord);
  }

  const courseObj = store.courses.find(c => c.code === course_code) || { name: 'Course Subject' };
  const existingCourseIdx = gradeRecord.courses.findIndex(c => c.course_code === course_code);

  const entry = {
    course_code,
    course_name: courseObj.name,
    credits: courseObj.credits || 4,
    internal1: i1,
    internal2: i2,
    assignment: asg,
    end_sem: end,
    total,
    grade,
    grade_point,
    status
  };

  if (existingCourseIdx >= 0) {
    gradeRecord.courses[existingCourseIdx] = entry;
  } else {
    gradeRecord.courses.push(entry);
  }

  // Recalculate GPA
  const totalPoints = gradeRecord.courses.reduce((sum, c) => sum + (c.grade_point * c.credits), 0);
  const totalCredits = gradeRecord.courses.reduce((sum, c) => sum + c.credits, 0);
  gradeRecord.semester_gpa = totalCredits > 0 ? +(totalPoints / totalCredits).toFixed(2) : 0;
  gradeRecord.cumulative_gpa = gradeRecord.semester_gpa;
  student.cgpa = gradeRecord.cumulative_gpa;

  res.json({
    success: true,
    message: 'Grade entry recorded and GPA updated',
    data: gradeRecord
  });
});

module.exports = router;
