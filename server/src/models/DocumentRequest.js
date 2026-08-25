const mongoose = require('mongoose');

const documentRequestSchema = new mongoose.Schema({
  student_id: { type: String, required: true },
  student_name: String,
  roll_number: String,
  department_code: String,
  doc_type: {
    type: String,
    enum: ['Bonafide', 'Transfer Certificate', 'Migration Certificate', 'Character Certificate', 'No Dues Certificate'],
    default: 'Bonafide'
  },
  purpose: String,
  status: { type: String, enum: ['pending', 'processing', 'issued', 'rejected'], default: 'pending' },
  approved_by: String,
  issued_at: Date,
  qr_code: String
}, { timestamps: true });

module.exports = mongoose.model('DocumentRequest', documentRequestSchema);
