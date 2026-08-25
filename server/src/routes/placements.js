const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const { PlacementDrive, PlacementApplication } = require('../models/Placement');
const Student = require('../models/Student');

// GET /api/placements/stats - Placement analytics
router.get('/stats', async (req, res) => {
  if (isMongoConnected()) {
    try {
      const totalPlaced = await PlacementApplication.countDocuments({ status: 'Offered' });
      const activeDrives = await PlacementDrive.countDocuments({ status: { $in: ['active', 'open'] } });
      const apps = await PlacementApplication.find({ status: 'Offered' });
      
      let totalPackage = 0;
      let count = 0;
      apps.forEach(a => {
        if (a.package_offered) {
          const val = parseFloat(a.package_offered.split(' ')[0]);
          if (!isNaN(val)) {
            totalPackage += val;
            count++;
          }
        }
      });
      const highestPackage = apps.length > 0 ? Math.max(...apps.map(a => parseFloat(a.package_offered?.split(' ')[0]) || 0)) : 0;
      const averagePackage = count > 0 ? (totalPackage / count).toFixed(2) : 0;

      return res.json({ success: true, data: { totalPlaced, activeDrives, highestPackage, averagePackage } });
    } catch (err) {
      console.error('MongoDB placement stats error:', err.message);
    }
  }

  const placedApps = store.placementApplications.filter(a => a.stage === 'Offered');
  const activeDrives = store.placementDrives.filter(d => d.status === 'active' || d.status === 'open').length;
  const highestPackage = 18.0; // Mock highest
  const averagePackage = 12.5; // Mock average
  res.json({ success: true, data: { totalPlaced: placedApps.length, activeDrives, highestPackage, averagePackage } });
});

// GET /api/placements/drives - List placement & internship drives
router.get('/drives', async (req, res) => {
  const { status, student_id } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};
      if (status && status !== 'ALL') query.status = status;
      const drives = await PlacementDrive.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: drives.length, data: drives });
    } catch (err) {
      console.error('MongoDB drives fetch error:', err.message);
    }
  }

  let drives = [...store.placementDrives];
  if (status && status !== 'ALL') drives = drives.filter(d => d.status === status);
  if (student_id) {
    const student = store.students.find(s => s.id === student_id || s.roll_number === student_id);
    const applications = store.placementApplications.filter(a => a.student_id === (student ? student.id : student_id));
    drives = drives.map(d => {
      const app = applications.find(a => a.drive_id === d.id);
      const isEligible = student ? (student.cgpa >= d.min_cgpa && student.backlogs <= d.max_backlogs) : true;
      return { ...d, applied: !!app, application_stage: app ? app.stage : null, is_eligible: isEligible };
    });
  }
  res.json({ success: true, total: drives.length, data: drives });
});

// POST /api/placements/drives - Add new drive
router.post('/drives', async (req, res) => {
  const payload = req.body;

  if (isMongoConnected()) {
    try {
      const drive = new PlacementDrive({
        company: payload.company_name,
        logo: payload.company_logo || '',
        role: payload.job_title,
        package_lpa: parseFloat(payload.package_value) || 10.0,
        min_cgpa: parseFloat(payload.min_cgpa) || 7.0,
        eligible_branches: payload.eligible_departments || ['CSE', 'ECE'],
        deadline: payload.deadline ? new Date(payload.deadline) : undefined,
        drive_date: payload.drive_date ? new Date(payload.drive_date) : undefined,
        location: payload.location || 'Bengaluru',
        description: payload.description || '',
        job_type: payload.job_type || 'Full-time',
        apply_link: payload.apply_link || '',
        status: 'active'
      });
      await drive.save();
      return res.status(201).json({ success: true, message: 'Placement drive published', data: drive });
    } catch (err) {
      console.error('MongoDB drive create error:', err.message);
    }
  }

  const newDrive = {
    id: `drv-${Date.now()}`, company_name: payload.company_name, job_title: payload.job_title,
    job_type: payload.job_type || 'Full-time', package_ctc: payload.package_ctc || '10.0 LPA',
    package_value: parseFloat(payload.package_value) || 10.0, min_cgpa: parseFloat(payload.min_cgpa) || 7.0,
    max_backlogs: parseInt(payload.max_backlogs) || 0, eligible_departments: payload.eligible_departments || ['CSE', 'ECE'],
    drive_date: payload.drive_date || '2026-09-30', deadline: payload.deadline || '2026-09-20',
    location: payload.location || 'Bengaluru', description: payload.description || '',
    apply_link: payload.apply_link || '', status: 'open',
    registered_count: 0, shortlisted_count: 0
  };
  store.placementDrives.unshift(newDrive);
  res.status(201).json({ success: true, message: 'Placement drive published successfully', data: newDrive });
});

// GET /api/placements/applications
router.get('/applications', async (req, res) => {
  const { student_id, drive_id } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};
      if (student_id) query.$or = [{ student_id }, { roll_number: student_id }];
      if (drive_id) query.drive_id = drive_id;
      const apps = await PlacementApplication.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: apps.length, data: apps });
    } catch (err) {
      console.error('MongoDB applications fetch error:', err.message);
    }
  }

  let list = [...store.placementApplications];
  if (student_id) list = list.filter(a => a.student_id === student_id || a.roll_number === student_id);
  if (drive_id) list = list.filter(a => a.drive_id === drive_id);
  res.json({ success: true, total: list.length, data: list });
});

// POST /api/placements/apply - Student applies to drive
router.post('/apply', async (req, res) => {
  const { drive_id, student_id } = req.body;

  if (isMongoConnected()) {
    try {
      const drive = await PlacementDrive.findById(drive_id);
      if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });

      const student = await Student.findOne({ $or: [{ roll_number: student_id }] });
      if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

      const existing = await PlacementApplication.findOne({ drive_id, student_id });
      if (existing) return res.status(400).json({ success: false, message: 'Already applied' });

      if (student.cgpa < drive.min_cgpa) {
        return res.status(400).json({ success: false, message: `Minimum CGPA required is ${drive.min_cgpa}` });
      }

      const app = new PlacementApplication({
        drive_id: drive._id, student_id, student_name: `${student.first_name} ${student.last_name}`,
        roll_number: student.roll_number, company: drive.company, role: drive.role,
        cgpa: student.cgpa, status: 'Applied'
      });
      await app.save();
      drive.registered_count = (drive.registered_count || 0) + 1;
      await drive.save();
      return res.status(201).json({ success: true, message: `Applied to ${drive.company}`, data: app });
    } catch (err) {
      console.error('MongoDB apply error:', err.message);
    }
  }

  const drive = store.placementDrives.find(d => d.id === drive_id);
  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id) || store.students[0];
  if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found' });

  const existing = store.placementApplications.find(a => a.drive_id === drive.id && a.student_id === student.id);
  if (existing) return res.status(400).json({ success: false, message: 'Already applied for this drive' });

  if (student.cgpa < drive.min_cgpa) {
    return res.status(400).json({ success: false, message: `Minimum CGPA is ${drive.min_cgpa}. Your CGPA: ${student.cgpa}` });
  }

  const newApp = {
    id: `app-${Date.now()}`, drive_id: drive.id, company_name: drive.company_name,
    job_title: drive.job_title, student_id: student.id,
    student_name: `${student.first_name} ${student.last_name}`, roll_number: student.roll_number,
    department: student.department_code, cgpa: student.cgpa, applied_at: new Date().toISOString(),
    stage: 'Applied', package_offered: null, remarks: 'Application received.'
  };
  store.placementApplications.unshift(newApp);
  drive.registered_count = (drive.registered_count || 0) + 1;
  res.status(201).json({ success: true, message: `Successfully applied to ${drive.company_name}`, data: newApp });
});

// PATCH /api/placements/applications/:id/stage
router.patch('/applications/:id/stage', async (req, res) => {
  const { stage, remarks, package_offered } = req.body;

  if (isMongoConnected()) {
    try {
      const update = { status: stage };
      if (remarks) update.remarks = remarks;
      if (package_offered) update.package_offered = package_offered;
      const app = await PlacementApplication.findByIdAndUpdate(req.params.id, update, { new: true });
      if (app) return res.json({ success: true, message: `Stage updated to ${stage}`, data: app });
    } catch (err) {
      console.error('MongoDB application stage update error:', err.message);
    }
  }

  const app = store.placementApplications.find(a => a.id === req.params.id);
  if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
  app.stage = stage;
  if (remarks) app.remarks = remarks;
  if (package_offered) app.package_offered = package_offered;
  if (stage === 'Offered') {
    const student = store.students.find(s => s.id === app.student_id);
    if (student && student.lifecycle_stage !== 'graduated') {
      student.lifecycle_stage = 'placement';
      student.achievements = student.achievements || [];
      student.achievements.push(`Placed at ${app.company_name} (${app.package_offered || 'Package Confirmed'})`);
    }
  }
  res.json({ success: true, message: `Application stage updated to ${stage}`, data: app });
});

module.exports = router;
