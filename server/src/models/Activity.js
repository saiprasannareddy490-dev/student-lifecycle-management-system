const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  student_id: { type: String, required: true },
  student_name: String,
  roll_number: String,
  department_code: String,
  category: {
    type: String,
    enum: ['Sports', 'Dance', 'Webinars', 'Hackathons', 'Presentations', 'Internships', 'Poster Design', 'Volunteering', 'Music', 'Coding', 'Other'],
    required: true
  },
  title: { type: String, required: true },
  description: String,
  event_date: String,
  achievement: String,
  status: {
    type: String,
    enum: ['Registered', 'Participated', 'Won', 'Completed', 'Ongoing'],
    default: 'Registered'
  },
  certificate_link: String
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
