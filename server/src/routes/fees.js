const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const FeePayment = require('../models/FeePayment');
const Student = require('../models/Student');

// GET /api/fees/structures
router.get('/structures', (req, res) => {
  res.json({ success: true, data: store.feeStructures });
});

// GET /api/fees/payments - List all payments or payments for a student
router.get('/payments', async (req, res) => {
  const { student_id } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};
      if (student_id) query.$or = [{ student_id }, { roll_number: student_id }];
      const payments = await FeePayment.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: payments.length, data: payments });
    } catch (err) {
      console.error('MongoDB fee payments fetch error:', err.message);
    }
  }

  let list = store.feePayments;
  if (student_id) list = list.filter(p => p.student_id === student_id || p.roll_number === student_id);
  res.json({ success: true, total: list.length, data: list });
});

// GET /api/fees/student/:student_id - Get student fee ledger
router.get('/student/:student_id', async (req, res) => {
  const { student_id } = req.params;
  const totalFeeForYear = 100000;

  if (isMongoConnected()) {
    try {
      const student = await Student.findOne({ $or: [{ roll_number: student_id }] });
      const payments = await FeePayment.find({ $or: [{ student_id }, { roll_number: student_id }] });
      const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const pendingDues = Math.max(0, totalFeeForYear - totalPaid);

      if (student) {
        return res.json({
          success: true,
          student: { name: `${student.first_name} ${student.last_name}`, roll_number: student.roll_number, department: student.department_code, semester: student.current_semester, fee_status: student.fee_status },
          summary: { total_annual_fee: totalFeeForYear, total_paid: totalPaid, pending_dues: pendingDues, is_cleared: pendingDues === 0 },
          feeStructureBreakdown: { tuition: 65000, hostel_and_mess: 30000, exam_fee: 3500, library_and_lab: 1500 },
          paymentHistory: payments
        });
      }
    } catch (err) {
      console.error('MongoDB fee student error:', err.message);
    }
  }

  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found in mock store' });
  }
  const payments = store.feePayments.filter(p => p.student_id === student.id || p.roll_number === student.roll_number);
  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingDues = Math.max(0, totalFeeForYear - totalPaid);

  res.json({
    success: true,
    student: { id: student.id, name: `${student.first_name} ${student.last_name}`, roll_number: student.roll_number, department: student.department_code, semester: student.current_semester, fee_status: student.fee_status },
    summary: { total_annual_fee: totalFeeForYear, total_paid: totalPaid, pending_dues: pendingDues, is_cleared: pendingDues === 0 },
    feeStructureBreakdown: { tuition: 65000, hostel_and_mess: 30000, exam_fee: 3500, library_and_lab: 1500 },
    paymentHistory: payments
  });
});

// POST /api/fees/pay - Record student fee payment & issue receipt
router.post('/pay', async (req, res) => {
  const { student_id, amount, fee_type, payment_mode } = req.body;
  const payAmount = parseFloat(amount) || 50000;
  const receiptNo = `REC-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  const txnId = `TXN-${(payment_mode || 'UPI').substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-8)}`;

  if (isMongoConnected()) {
    try {
      const student = await Student.findOne({ $or: [{ roll_number: student_id }] });
      const sName = student ? `${student.first_name} ${student.last_name}` : 'Student';
      const sRoll = student ? student.roll_number : student_id;

      const payment = new FeePayment({
        student_id: student_id,
        student_name: sName,
        roll_number: sRoll,
        amount: payAmount,
        fee_type: fee_type || 'Tuition',
        payment_mode: payment_mode || 'Online',
        transaction_id: txnId,
        receipt_number: receiptNo,
        academic_year: '2026-2027',
        semester: student ? student.current_semester : 1,
        status: 'paid'
      });
      await payment.save();

      if (student) { student.fee_status = 'paid'; await student.save(); }
      return res.status(201).json({ success: true, message: 'Payment received. Receipt generated.', data: payment });
    } catch (err) {
      console.error('MongoDB fee pay error:', err.message);
    }
  }

  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found in mock store' });
  }
  const newPayment = {
    id: `pay-${Date.now()}`, receipt_no: receiptNo,
    student_id: student.id, student_name: `${student.first_name} ${student.last_name}`,
    roll_number: student.roll_number, department: student.department_code,
    semester: student.current_semester, amount: payAmount,
    fee_type: fee_type || 'Tuition & Academic Term Fee',
    payment_mode: payment_mode || 'Online / UPI',
    transaction_id: txnId, status: 'completed',
    payment_date: new Date().toISOString()
  };
  store.feePayments.unshift(newPayment);
  student.fee_status = 'paid';
  res.status(201).json({ success: true, message: 'Payment received. Receipt generated.', data: newPayment });
});

module.exports = router;
