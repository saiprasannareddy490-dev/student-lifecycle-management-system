const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const Activity = require('../models/Activity');
const Student = require('../models/Student');

// Initialize mock activities if not present
if (!store.activities) {
  store.activities = [
    { id: 'act-1', student_id: 'stu-1', student_name: 'Aarav Mehta', roll_number: '2024CSE001', department_code: 'CSE', category: 'Hackathons', title: 'Smart India Hackathon 2026', description: 'National-level 36-hour hackathon', event_date: '2026-03-15', achievement: 'Winner - Grand Finale', status: 'Won' },
    { id: 'act-2', student_id: 'stu-2', student_name: 'Priya Sharma', roll_number: '2024ECE012', department_code: 'ECE', category: 'Dance', title: 'Annual Cultural Fest - Tarang', description: 'Classical dance performance at inter-college event', event_date: '2026-02-20', achievement: '1st Place', status: 'Won' },
    { id: 'act-3', student_id: 'stu-3', student_name: 'Rahul Verma', roll_number: '2024CSE045', department_code: 'CSE', category: 'Sports', title: 'Inter-University Cricket Tournament', description: 'Represented university in state-level cricket tournament', event_date: '2026-04-10', achievement: 'Best Batsman Award', status: 'Participated' },
    { id: 'act-4', student_id: 'stu-4', student_name: 'Sneha Patel', roll_number: '2024AI_DS008', department_code: 'AI_DS', category: 'Webinars', title: 'AI in Healthcare - Guest Lecture', description: 'Attended webinar by Dr. Andrew Ng on AI applications', event_date: '2026-05-05', achievement: 'Certificate of Participation', status: 'Completed' },
    { id: 'act-5', student_id: 'stu-5', student_name: 'Karthik Reddy', roll_number: '2024MECH022', department_code: 'MECH', category: 'Presentations', title: 'IEEE Paper Presentation', description: 'Presented paper on IoT-based Smart Agriculture', event_date: '2026-06-18', achievement: 'Best Paper Award', status: 'Won' },
    { id: 'act-6', student_id: 'stu-1', student_name: 'Aarav Mehta', roll_number: '2024CSE001', department_code: 'CSE', category: 'Internships', title: 'Google Summer of Code 2026', description: 'Open source contribution internship at Google', event_date: '2026-05-01', achievement: 'Successfully Completed', status: 'Completed' },
    { id: 'act-7', student_id: 'stu-6', student_name: 'Ananya Singh', roll_number: '2024CSE033', department_code: 'CSE', category: 'Poster Design', title: 'Tech Fest Poster Design Contest', description: 'Designed poster for annual tech festival', event_date: '2026-01-25', achievement: '2nd Place', status: 'Participated' },
    { id: 'act-8', student_id: 'stu-7', student_name: 'Vikram Joshi', roll_number: '2024ECE019', department_code: 'ECE', category: 'Volunteering', title: 'NSS Blood Donation Drive', description: 'Volunteered and organized campus blood donation camp', event_date: '2026-07-10', achievement: 'Lead Volunteer', status: 'Completed' },
    { id: 'act-9', student_id: 'stu-2', student_name: 'Priya Sharma', roll_number: '2024ECE012', department_code: 'ECE', category: 'Coding', title: 'CodeChef Starters 120', description: 'Competitive programming contest - Div 2', event_date: '2026-08-01', achievement: 'Rated 1800+ (5-star)', status: 'Participated' },
    { id: 'act-10', student_id: 'stu-8', student_name: 'Divya Nair', roll_number: '2024AI_DS015', department_code: 'AI_DS', category: 'Volunteering', title: 'Campus Green Initiative', description: 'Tree plantation and eco-awareness drive', event_date: '2026-08-15', achievement: 'Eco Champion Certificate', status: 'Completed' },
    { id: 'act-11', student_id: 'stu-3', student_name: 'Rahul Verma', roll_number: '2024CSE045', department_code: 'CSE', category: 'Hackathons', title: 'HackWithInfy 2026', description: 'Infosys national coding hackathon', event_date: '2026-06-20', achievement: 'Finalist - Top 50', status: 'Participated' },
    { id: 'act-12', student_id: 'stu-9', student_name: 'Meera Iyer', roll_number: '2024CSE050', department_code: 'CSE', category: 'Music', title: 'Inter-College Music Competition', description: 'Solo vocal performance', event_date: '2026-03-08', achievement: 'Best Performer', status: 'Won' },
  ];
}

// GET /api/activities - List all activities with filters
router.get('/', async (req, res) => {
  const { category, student_id, department_code, status } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};
      if (category && category !== 'ALL') query.category = category;
      if (student_id) query.student_id = student_id;
      if (department_code && department_code !== 'ALL') query.department_code = department_code;
      if (status && status !== 'ALL') query.status = status;
      const activities = await Activity.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: activities.length, data: activities });
    } catch (err) {
      console.error('MongoDB activities fetch error:', err.message);
    }
  }

  let list = [...store.activities];
  if (category && category !== 'ALL') list = list.filter(a => a.category === category);
  if (student_id) list = list.filter(a => a.student_id === student_id);
  if (department_code && department_code !== 'ALL') list = list.filter(a => a.department_code === department_code);
  if (status && status !== 'ALL') list = list.filter(a => a.status === status);
  res.json({ success: true, total: list.length, data: list });
});

// GET /api/activities/stats - Category-wise stats
router.get('/stats', async (req, res) => {
  const categories = ['Sports', 'Dance', 'Webinars', 'Hackathons', 'Presentations', 'Internships', 'Poster Design', 'Volunteering', 'Music', 'Coding'];

  if (isMongoConnected()) {
    try {
      const stats = {};
      for (const cat of categories) {
        stats[cat] = await Activity.countDocuments({ category: cat });
      }
      const total = await Activity.countDocuments();
      const uniqueStudents = (await Activity.distinct('student_id')).length;
      return res.json({ success: true, data: { stats, total, uniqueStudents } });
    } catch (err) {
      console.error('MongoDB activity stats error:', err.message);
    }
  }

  const stats = {};
  categories.forEach(cat => {
    stats[cat] = store.activities.filter(a => a.category === cat).length;
  });
  const total = store.activities.length;
  const uniqueStudents = new Set(store.activities.map(a => a.student_id)).size;
  res.json({ success: true, data: { stats, total, uniqueStudents } });
});

// POST /api/activities - Add new activity
router.post('/', async (req, res) => {
  const payload = req.body;

  if (isMongoConnected()) {
    try {
      const student = await Student.findOne({ $or: [{ roll_number: payload.student_id }, { _id: payload.student_id }] });
      const activity = new Activity({
        student_id: payload.student_id,
        student_name: student ? `${student.first_name} ${student.last_name}` : payload.student_name || 'Unknown',
        roll_number: student ? student.roll_number : payload.roll_number || '',
        department_code: student ? student.department_code : payload.department_code || '',
        category: payload.category,
        title: payload.title,
        description: payload.description || '',
        event_date: payload.event_date || new Date().toISOString().split('T')[0],
        achievement: payload.achievement || '',
        status: payload.status || 'Registered',
        certificate_link: payload.certificate_link || ''
      });
      await activity.save();
      return res.status(201).json({ success: true, message: 'Activity logged successfully', data: activity });
    } catch (err) {
      console.error('MongoDB activity create error:', err.message);
    }
  }

  const newActivity = {
    id: `act-${Date.now()}`,
    student_id: payload.student_id || 'stu-1',
    student_name: payload.student_name || 'Student',
    roll_number: payload.roll_number || '',
    department_code: payload.department_code || 'CSE',
    category: payload.category,
    title: payload.title,
    description: payload.description || '',
    event_date: payload.event_date || new Date().toISOString().split('T')[0],
    achievement: payload.achievement || '',
    status: payload.status || 'Registered',
    certificate_link: payload.certificate_link || ''
  };
  store.activities.unshift(newActivity);
  res.status(201).json({ success: true, message: 'Activity logged successfully', data: newActivity });
});

// DELETE /api/activities/:id
router.delete('/:id', async (req, res) => {
  if (isMongoConnected()) {
    try {
      await Activity.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Activity removed' });
    } catch (err) {
      console.error('MongoDB activity delete error:', err.message);
    }
  }

  store.activities = store.activities.filter(a => a.id !== req.params.id);
  res.json({ success: true, message: 'Activity removed' });
});

module.exports = router;
