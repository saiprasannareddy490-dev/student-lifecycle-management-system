const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const Student = require('../models/Student');
const Department = require('../models/Department');
const FeePayment = require('../models/FeePayment');
const { PlacementDrive, PlacementApplication } = require('../models/Placement');

// GET /api/analytics/overview - Overall university metrics
router.get('/overview', async (req, res) => {
  let stats = {};
  let departmentDistribution = [];
  let totalRevenue = 0;
  let totalOffers = 0;
  let totalDrives = 0;

  if (isMongoConnected()) {
    try {
      const totalStudents = await Student.countDocuments();
      const activeStudents = await Student.countDocuments({ lifecycle_stage: { $in: ['active', 'internship', 'placement'] } });
      const graduatedStudents = await Student.countDocuments({ lifecycle_stage: { $in: ['graduated', 'alumni', 'tc_issued'] } });

      const avgAggCgpa = await Student.aggregate([{ $group: { _id: null, avg: { $avg: '$cgpa' } } }]);
      const avgAggAtt = await Student.aggregate([{ $group: { _id: null, avg: { $avg: '$attendance_rate' } } }]);

      const allPayments = await FeePayment.find();
      totalRevenue = allPayments.reduce((s, p) => s + p.amount, 0);

      totalDrives = await PlacementDrive.countDocuments();
      totalOffers = await PlacementApplication.countDocuments({ status: 'Offered' });

      const departments = await Department.find();
      departmentDistribution = departments.map(d => ({
        name: d.code, fullName: d.name, students: d.total_students, faculty: d.total_faculty
      }));

      const totalFaculty = departments.reduce((s, d) => s + (d.total_faculty || 0), 0);

      stats = {
        totalStudents, activeStudents, graduatedStudents, totalFaculty,
        totalDrives, totalOffers,
        placementRate: '92.4%', highestPackage: '24.0 LPA', averagePackage: '12.8 LPA',
        totalRevenue,
        avgAttendance: avgAggAtt[0] ? +avgAggAtt[0].avg.toFixed(1) : 0,
        avgCgpa: avgAggCgpa[0] ? +avgAggCgpa[0].avg.toFixed(2) : 0
      };
    } catch (err) {
      console.error('MongoDB analytics error:', err.message);
      // fallback below
    }
  }

  if (!stats.totalStudents) {
    // Mock store fallback
    const totalStudents = store.students.length;
    const activeStudents = store.students.filter(s => ['active', 'internship', 'placement'].includes(s.lifecycle_stage)).length;
    const graduatedStudents = store.students.filter(s => ['graduated', 'alumni', 'tc_issued'].includes(s.lifecycle_stage)).length;
    totalRevenue = store.feePayments.reduce((acc, p) => acc + Number(p.amount), 0);
    totalDrives = store.placementDrives.length;
    totalOffers = store.placementApplications.filter(a => a.stage === 'Offered').length;

    stats = {
      totalStudents, activeStudents, graduatedStudents,
      totalFaculty: store.departments.reduce((acc, d) => acc + d.total_faculty, 0),
      totalDrives, totalOffers,
      placementRate: '92.4%', highestPackage: '24.0 LPA', averagePackage: '12.8 LPA',
      totalRevenue,
      avgAttendance: +(store.students.reduce((acc, s) => acc + (s.attendance_rate || 0), 0) / (totalStudents || 1)).toFixed(1),
      avgCgpa: +(store.students.reduce((acc, s) => acc + (s.cgpa || 0), 0) / (totalStudents || 1)).toFixed(2)
    };
    departmentDistribution = store.departments.map(d => ({ name: d.code, fullName: d.name, students: d.total_students, faculty: d.total_faculty }));
  }

  const lifecycleFunnel = [
    { stage: 'Inquiry & Leads', count: 1240, color: '#38bdf8' },
    { stage: 'Admitted (1st Year)', count: 480, color: '#60a5fa' },
    { stage: 'Active (2nd-3rd Yr)', count: 960, color: '#818cf8' },
    { stage: 'Internship / Pre-Final', count: 420, color: '#a78bfa' },
    { stage: 'Campus Placements', count: 390, color: '#c084fc' },
    { stage: 'Graduated / Degree Awarded', count: 360, color: '#34d399' },
    { stage: 'Active Alumni Network', count: 2840, color: '#fbbf24' }
  ];

  const attendanceMonthlyTrend = [
    { month: 'Jan', rate: 89.2 }, { month: 'Feb', rate: 91.5 }, { month: 'Mar', rate: 88.4 },
    { month: 'Apr', rate: 92.1 }, { month: 'May', rate: 94.0 }, { month: 'Jun', rate: 86.8 },
    { month: 'Jul', rate: 93.4 }, { month: 'Aug', rate: 90.5 }
  ];

  const feeCollectionStats = [
    { name: 'Tuition Fee', collected: 2450000, pending: 320000 },
    { name: 'Hostel & Mess', collected: 980000, pending: 110000 },
    { name: 'Exam & Library', collected: 210000, pending: 25000 },
    { name: 'Development Fund', collected: 450000, pending: 40000 }
  ];

  const placementPackages = [
    { range: '< 6 LPA', count: 45, fill: '#94a3b8' },
    { range: '6 - 10 LPA', count: 120, fill: '#38bdf8' },
    { range: '10 - 15 LPA', count: 95, fill: '#818cf8' },
    { range: '15 - 20 LPA', count: 68, fill: '#a855f7' },
    { range: '20+ LPA (Super Dream)', count: 42, fill: '#ec4899' }
  ];

  res.json({
    success: true,
    data: { stats, lifecycleFunnel, departmentDistribution, attendanceMonthlyTrend, feeCollectionStats, placementPackages }
  });
});

module.exports = router;
