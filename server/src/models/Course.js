const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  department_code: { type: String, required: true },
  semester: { type: Number, required: true },
  credits: { type: Number, default: 3 },
  course_type: { type: String, enum: ['Theory', 'Lab', 'Elective'], default: 'Theory' },
  syllabus: String,
  faculty: String,
  room: String,
  timing: String
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
