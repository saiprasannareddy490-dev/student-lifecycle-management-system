const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const Student = require('../models/Student');
const multer = require('multer');
const csv = require('csv-parser');
const stream = require('stream');

const upload = multer({ storage: multer.memoryStorage() });

// POST /api/students/bulk-upload - Bulk Student Registration via CSV
router.post('/bulk-upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const results = [];
  const bufferStream = new stream.PassThrough();
  bufferStream.end(req.file.buffer);

  bufferStream
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        let addedCount = 0;
        let failedCount = 0;
        
        for (const row of results) {
          const yearCode = new Date().getFullYear();
          const deptCode = row.department_code || 'CSE';
          
          let count = store.students.length;
          if (isMongoConnected()) {
            count = await Student.countDocuments({ department_code: deptCode });
          }
          
          const rollNumber = row.roll_number || `${yearCode}${deptCode}${String(count + 1 + addedCount).padStart(3, '0')}`;
          const admissionNumber = row.admission_number || `ADM-${yearCode}-${String(count + 101 + addedCount).padStart(4, '0')}`;
          
          const studentData = {
            roll_number: rollNumber,
            admission_number: admissionNumber,
            first_name: row.first_name || 'Unknown',
            last_name: row.last_name || 'Student',
            email: row.email || `${rollNumber.toLowerCase()}@apexuniversity.edu`,
            phone: row.phone || '+91 90000 00000',
            date_of_birth: row.date_of_birth || '2005-01-01',
            gender: row.gender || 'Male',
            blood_group: row.blood_group || 'O+',
            address: row.address || 'Bengaluru, Karnataka',
            guardian_name: row.guardian_name || 'Guardian Name',
            guardian_phone: row.guardian_phone || '+91 90000 00001',
            guardian_email: row.guardian_email || 'guardian@gmail.com',
            department_code: deptCode,
            batch_year: row.batch_year || `${yearCode}-${yearCode + 4}`,
            current_semester: parseInt(row.current_semester) || 1,
            current_year: parseInt(row.current_year) || 1,
            section: row.section || 'A',
            admission_date: new Date().toISOString().split('T')[0],
            lifecycle_stage: row.lifecycle_stage || 'admitted',
            cgpa: parseFloat(row.cgpa) || 0.00,
            attendance_rate: parseFloat(row.attendance_rate) || 100.0,
            fee_status: row.fee_status || 'pending',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${rollNumber}`,
            backlogs: 0,
            mentor: 'Dr. Priya Sundaram',
            skills: ['Fundamentals'],
            achievements: ['Admitted via Entrance Counseling']
          };

          if (isMongoConnected()) {
            try {
              const newStudent = new Student(studentData);
              await newStudent.save();
              addedCount++;
            } catch (err) {
              failedCount++;
            }
          } else {
            studentData.id = `stu-${Date.now()}-${addedCount}`;
            store.students.unshift(studentData);
            addedCount++;
          }
        }
        
        res.status(200).json({ 
          success: true, 
          message: `Bulk upload complete. Successfully added ${addedCount} students.${failedCount > 0 ? ' ' + failedCount + ' failed.' : ''}`,
          added: addedCount,
          failed: failedCount
        });
      } catch (err) {
        console.error('Bulk upload error:', err);
        res.status(500).json({ success: false, message: 'Internal server error during bulk upload' });
      }
    });
});

// GET /api/students - List students with search, filters, pagination
router.get('/', async (req, res) => {
  const { search, department, stage, year, semester, section, fee_status } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};

      if (department && department !== 'ALL') query.department_code = department;
      if (stage && stage !== 'ALL') query.lifecycle_stage = stage;
      if (year && year !== 'ALL') query.current_year = parseInt(year);
      if (semester && semester !== 'ALL') query.current_semester = parseInt(semester);
      if (section && section !== 'ALL') query.section = section;
      if (fee_status && fee_status !== 'ALL') query.fee_status = fee_status;

      if (search) {
        const re = new RegExp(search, 'i');
        query.$or = [
          { first_name: re }, { last_name: re },
          { roll_number: re }, { email: re }
        ];
      }

      const students = await Student.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: students.length, count: students.length, data: students });
    } catch (err) {
      console.error('MongoDB students fetch error:', err.message);
    }
  }

  // Fallback to mock store
  let filtered = [...store.students];

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(s =>
      s.first_name.toLowerCase().includes(q) ||
      s.last_name.toLowerCase().includes(q) ||
      s.roll_number.toLowerCase().includes(q) ||
      (s.admission_number || '').toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  }
  if (department && department !== 'ALL') filtered = filtered.filter(s => s.department_code === department);
  if (section && section !== 'ALL') filtered = filtered.filter(s => s.section === section);
  if (stage && stage !== 'ALL') filtered = filtered.filter(s => s.lifecycle_stage === stage);
  if (year && year !== 'ALL') filtered = filtered.filter(s => s.current_year === parseInt(year));
  if (semester && semester !== 'ALL') filtered = filtered.filter(s => s.current_semester === parseInt(semester));
  if (fee_status && fee_status !== 'ALL') filtered = filtered.filter(s => s.fee_status === fee_status);

  res.json({ success: true, total: store.students.length, count: filtered.length, data: filtered });
});

// GET /api/students/:id - 360-degree Student Profile
router.get('/:id', async (req, res) => {
  if (isMongoConnected()) {
    try {
      const student = await Student.findOne({
        $or: [{ roll_number: req.params.id }, { _id: req.params.id.length === 24 ? req.params.id : undefined }]
      });
      if (student) return res.json({ success: true, data: student });
    } catch (err) {
      console.error('MongoDB student by id error:', err.message);
    }
  }

  const student = store.students.find(s => s.id === req.params.id || s.roll_number === req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const grades = store.studentGrades.filter(g => g.student_id === student.id);
  const attendance = store.attendanceRecords.filter(a => a.student_id === student.id);
  const payments = store.feePayments.filter(p => p.student_id === student.id);
  const placements = store.placementApplications.filter(p => p.student_id === student.id);
  const documents = store.documentRequests.filter(d => d.student_id === student.id);
  const leaves = store.leaveRequests.filter(l => l.student_id === student.id);

  res.json({ success: true, data: { ...student, grades, attendance, payments, placements, documents, leaves } });
});

// POST /api/students - Add New Student (Admissions Wizard)
router.post('/', async (req, res) => {
  const payload = req.body;
  const yearCode = new Date().getFullYear();
  const deptCode = payload.department_code || 'CSE';

  if (isMongoConnected()) {
    try {
      const count = await Student.countDocuments({ department_code: deptCode });
      const rollNumber = payload.roll_number || `${yearCode}${deptCode}${String(count + 1).padStart(3, '0')}`;
      const admissionNumber = payload.admission_number || `ADM-${yearCode}-${String(count + 101).padStart(4, '0')}`;

      const newStudent = new Student({
        roll_number: rollNumber,
        admission_number: admissionNumber,
        first_name: payload.first_name || 'New',
        last_name: payload.last_name || 'Student',
        email: payload.email || `${rollNumber.toLowerCase()}@apexuniversity.edu`,
        phone: payload.phone || '+91 90000 00000',
        date_of_birth: payload.date_of_birth || '2005-01-01',
        gender: payload.gender || 'Male',
        blood_group: payload.blood_group || 'O+',
        address: payload.address || 'Bengaluru, Karnataka',
        guardian_name: payload.guardian_name || 'Guardian Name',
        guardian_phone: payload.guardian_phone || '+91 90000 00001',
        guardian_email: payload.guardian_email || 'guardian@gmail.com',
        department_code: deptCode,
        batch_year: payload.batch_year || `${yearCode}-${yearCode + 4}`,
        current_semester: parseInt(payload.current_semester) || 1,
        current_year: parseInt(payload.current_year) || 1,
        section: payload.section || 'A',
        admission_date: new Date().toISOString().split('T')[0],
        lifecycle_stage: payload.lifecycle_stage || 'admitted',
        cgpa: parseFloat(payload.cgpa) || 0.00,
        attendance_rate: parseFloat(payload.attendance_rate) || 100.0,
        fee_status: payload.fee_status || 'pending',
        avatar: payload.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rollNumber}`,
        backlogs: 0,
        mentor: 'Dr. Priya Sundaram',
        skills: payload.skills || ['Fundamentals'],
        achievements: payload.achievements || ['Admitted via Entrance Counseling']
      });

      await newStudent.save();
      return res.status(201).json({ success: true, message: 'Student admitted successfully', data: newStudent });
    } catch (err) {
      console.error('MongoDB student create error:', err.message);
      if (err.code === 11000) {
        return res.status(400).json({ success: false, message: 'Roll number or email already exists' });
      }
    }
  }

  // Fallback to mock store
  const count = store.students.filter(s => s.department_code === deptCode).length;
  const rollNumber = payload.roll_number || `${yearCode}${deptCode}${String(count + 1).padStart(3, '0')}`;
  const admissionNumber = payload.admission_number || `ADM-${yearCode}-${String(store.students.length + 101).padStart(4, '0')}`;

  const newStudent = {
    id: `stu-${Date.now()}`,
    roll_number: rollNumber,
    admission_number: admissionNumber,
    first_name: payload.first_name || 'New',
    last_name: payload.last_name || 'Student',
    email: payload.email || `${rollNumber.toLowerCase()}@apexuniversity.edu`,
    phone: payload.phone || '+91 90000 00000',
    date_of_birth: payload.date_of_birth || '2005-01-01',
    gender: payload.gender || 'Male',
    blood_group: payload.blood_group || 'O+',
    address: payload.address || 'Bengaluru, Karnataka',
    guardian_name: payload.guardian_name || 'Guardian Name',
    guardian_phone: payload.guardian_phone || '+91 90000 00001',
    guardian_email: payload.guardian_email || 'guardian@gmail.com',
    department_code: deptCode,
    batch_year: payload.batch_year || `${yearCode}-${yearCode + 4}`,
    current_semester: parseInt(payload.current_semester) || 1,
    current_year: parseInt(payload.current_year) || 1,
    section: payload.section || 'A',
    admission_date: new Date().toISOString().split('T')[0],
    lifecycle_stage: payload.lifecycle_stage || 'admitted',
    cgpa: parseFloat(payload.cgpa) || 0.00,
    attendance_rate: parseFloat(payload.attendance_rate) || 100.0,
    fee_status: payload.fee_status || 'pending',
    avatar: payload.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rollNumber}`,
    backlogs: 0, mentor: 'Dr. Priya Sundaram',
    skills: payload.skills || ['Fundamentals'],
    achievements: payload.achievements || ['Admitted via Entrance Counseling']
  };

  store.students.unshift(newStudent);
  res.status(201).json({ success: true, message: 'Student admitted successfully', data: newStudent });
});

// PATCH /api/students/:id/stage - Update Lifecycle Stage
router.patch('/:id/stage', async (req, res) => {
  const { stage } = req.body;
  const validStages = ['inquiry', 'admitted', 'active', 'internship', 'placement', 'graduated', 'alumni', 'tc_issued'];
  if (!validStages.includes(stage)) {
    return res.status(400).json({ success: false, message: 'Invalid lifecycle stage' });
  }

  if (isMongoConnected()) {
    try {
      const update = { lifecycle_stage: stage };
      if (stage === 'graduated') update.$push = { achievements: 'Degree Conferred - Class of 2026' };
      const student = await Student.findOneAndUpdate(
        { $or: [{ roll_number: req.params.id }, { _id: req.params.id.length === 24 ? req.params.id : undefined }] },
        update, { new: true }
      );
      if (student) return res.json({ success: true, message: `Stage updated to "${stage}"`, data: student });
    } catch (err) {
      console.error('MongoDB stage update error:', err.message);
    }
  }

  const student = store.students.find(s => s.id === req.params.id || s.roll_number === req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  student.lifecycle_stage = stage;
  if (stage === 'graduated') { student.achievements = student.achievements || []; student.achievements.push('Degree Conferred - Class of 2026'); }
  res.json({ success: true, message: `Stage updated to "${stage}"`, data: student });
});

// PUT /api/students/:id - Update Student Info
router.put('/:id', async (req, res) => {
  if (isMongoConnected()) {
    try {
      const student = await Student.findOneAndUpdate(
        { $or: [{ roll_number: req.params.id }, { _id: req.params.id.length === 24 ? req.params.id : undefined }] },
        req.body, { new: true }
      );
      if (student) return res.json({ success: true, message: 'Student updated successfully', data: student });
    } catch (err) {
      console.error('MongoDB student update error:', err.message);
    }
  }

  const index = store.students.findIndex(s => s.id === req.params.id || s.roll_number === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Student not found' });
  store.students[index] = { ...store.students[index], ...req.body };
  res.json({ success: true, message: 'Student updated successfully', data: store.students[index] });
});

// DELETE /api/students/:id - Remove Student
router.delete('/:id', async (req, res) => {
  if (isMongoConnected()) {
    try {
      const student = await Student.findOneAndDelete({
        $or: [{ roll_number: req.params.id }, { _id: req.params.id.length === 24 ? req.params.id : undefined }]
      });
      if (student) return res.json({ success: true, message: 'Student record archived', data: student });
    } catch (err) {
      console.error('MongoDB student delete error:', err.message);
    }
  }

  const index = store.students.findIndex(s => s.id === req.params.id || s.roll_number === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Student not found' });
  const deleted = store.students.splice(index, 1);
  res.json({ success: true, message: 'Student record archived', data: deleted[0] });
});

module.exports = router;
