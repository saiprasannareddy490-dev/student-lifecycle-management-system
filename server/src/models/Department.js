const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  hod_name: String,
  total_faculty: { type: Number, default: 0 },
  total_students: { type: Number, default: 0 },
  established_year: Number
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
