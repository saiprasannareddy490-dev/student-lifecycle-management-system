const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student_id: { type: String, required: true },
  roll_number: String,
  course_code: { type: String, required: true },
  course_name: String,
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['present', 'absent', 'late', 'od'], default: 'present' },
  marked_by: String,
  semester: Number,
  department_code: String
}, { timestamps: true });

const leaveRequestSchema = new mongoose.Schema({
  student_id: { type: String, required: true },
  student_name: String,
  roll_number: String,
  leave_type: { type: String, enum: ['Medical', 'OD', 'Personal', 'Family'], default: 'Personal' },
  from_date: Date,
  to_date: Date,
  reason: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  approved_by: String
}, { timestamps: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);

module.exports = { Attendance, LeaveRequest };
