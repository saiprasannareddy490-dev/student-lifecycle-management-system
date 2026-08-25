const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema({
  student_id: { type: String, required: true },
  roll_number: String,
  student_name: String,
  amount: { type: Number, required: true },
  fee_type: { type: String, enum: ['Tuition', 'Hostel', 'Exam', 'Library', 'Transport', 'Other'], default: 'Tuition' },
  payment_mode: { type: String, enum: ['Online', 'Cash', 'DD', 'UPI', 'Net Banking', 'Card'], default: 'Online' },
  transaction_id: String,
  receipt_number: String,
  academic_year: String,
  semester: Number,
  status: { type: String, enum: ['paid', 'pending', 'failed'], default: 'paid' },
  paid_at: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FeePayment', feePaymentSchema);
