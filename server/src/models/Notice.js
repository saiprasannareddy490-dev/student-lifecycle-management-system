const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: {
    type: String,
    enum: ['Academic', 'Exam', 'Placement', 'Fee', 'Event', 'General', 'Holiday'],
    default: 'General'
  },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  author: String,
  likes: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  expires_at: Date
}, { timestamps: true });

module.exports = mongoose.model('Notice', noticeSchema);
