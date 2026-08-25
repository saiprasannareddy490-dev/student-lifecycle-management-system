const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema({
  company: { type: String, required: true },
  logo: String,
  role: { type: String, required: true },
  package_lpa: Number,
  min_cgpa: { type: Number, default: 6.0 },
  eligible_branches: [String],
  deadline: Date,
  drive_date: Date,
  location: String,
  description: String,
  job_type: { type: String, enum: ['Full-time', 'Internship', 'Contract'], default: 'Full-time' },
  apply_link: String,
  status: { type: String, enum: ['active', 'closed', 'upcoming'], default: 'active' }
}, { timestamps: true });

const placementApplicationSchema = new mongoose.Schema({
  drive_id: { type: mongoose.Schema.Types.ObjectId, ref: 'PlacementDrive' },
  student_id: { type: String, required: true },
  student_name: String,
  roll_number: String,
  company: String,
  role: String,
  cgpa: Number,
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'OA Cleared', 'Interview Round', 'Offered', 'Rejected'],
    default: 'Applied'
  },
  package_offered: Number,
  applied_at: { type: Date, default: Date.now }
}, { timestamps: true });

const PlacementDrive = mongoose.model('PlacementDrive', placementDriveSchema);
const PlacementApplication = mongoose.model('PlacementApplication', placementApplicationSchema);

module.exports = { PlacementDrive, PlacementApplication };
