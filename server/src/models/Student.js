const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  roll_number: { type: String, required: true, unique: true },
  admission_number: { type: String, unique: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: String,
  date_of_birth: String,
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
  blood_group: String,
  address: String,
  avatar: String,
  guardian_name: String,
  guardian_phone: String,
  guardian_email: String,
  department_code: { type: String, required: true },
  batch_year: String,
  current_semester: { type: Number, default: 1 },
  current_year: { type: Number, default: 1 },
  section: { type: String, enum: ['A', 'B', 'C', 'D'], default: 'A' },
  admission_date: String,
  lifecycle_stage: {
    type: String,
    enum: ['inquiry', 'admitted', 'active', 'internship', 'placement', 'graduated', 'alumni', 'tc_issued'],
    default: 'admitted'
  },
  cgpa: { type: Number, default: 0.0 },
  attendance_rate: { type: Number, default: 100.0 },
  fee_status: { type: String, enum: ['paid', 'pending', 'partial'], default: 'pending' },
  backlogs: { type: Number, default: 0 },
  mentor: String,
  skills: [String],
  achievements: [String],
  certifications: [String],
  resume_link: String
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
