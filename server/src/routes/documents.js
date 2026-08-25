const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const DocumentRequest = require('../models/DocumentRequest');
const Student = require('../models/Student');

// GET /api/documents/requests - List certificate requests
router.get('/requests', async (req, res) => {
  const { student_id, status } = req.query;

  if (isMongoConnected()) {
    try {
      let query = {};
      if (student_id) query.$or = [{ student_id }, { roll_number: student_id }];
      if (status && status !== 'ALL') query.status = status;
      const docs = await DocumentRequest.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: docs.length, data: docs });
    } catch (err) {
      console.error('MongoDB documents fetch error:', err.message);
    }
  }

  let list = [...store.documentRequests];
  if (student_id) list = list.filter(d => d.student_id === student_id || d.roll_number === student_id);
  if (status && status !== 'ALL') list = list.filter(d => d.status === status);
  res.json({ success: true, total: list.length, data: list });
});

// POST /api/documents/request - Student applies for a certificate/TC
router.post('/request', async (req, res) => {
  const { student_id, document_type, purpose } = req.body;

  if (isMongoConnected()) {
    try {
      const student = await Student.findOne({ $or: [{ roll_number: student_id }] });
      const sName = student ? `${student.first_name} ${student.last_name}` : 'Student';
      const sRoll = student ? student.roll_number : student_id;
      const sDept = student ? student.department_code : 'CSE';

      const doc = new DocumentRequest({
        student_id, student_name: sName, roll_number: sRoll, department_code: sDept,
        doc_type: document_type || 'Bonafide',
        purpose: purpose || 'Academic Verification',
        status: 'pending'
      });
      await doc.save();
      return res.status(201).json({ success: true, message: `${document_type} request submitted`, data: doc });
    } catch (err) {
      console.error('MongoDB document request create error:', err.message);
    }
  }

  const student = store.students.find(s => s.id === student_id || s.roll_number === student_id) || store.students[0];
  const newDoc = {
    id: `doc-${Date.now()}`, request_number: `REQ-DOC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    student_id: student.id, student_name: `${student.first_name} ${student.last_name}`,
    roll_number: student.roll_number, department: student.department_code, batch: student.batch_year,
    document_type: document_type || 'Bonafide Certificate', purpose: purpose || 'Academic Verification',
    status: 'under_review', applied_date: new Date().toISOString().split('T')[0],
    issue_date: null, certificate_code: null, approved_by: 'Under Academic Review'
  };
  store.documentRequests.unshift(newDoc);
  res.status(201).json({ success: true, message: `${document_type} request submitted successfully`, data: newDoc });
});

// PATCH /api/documents/requests/:id/status - Approve/Issue document
router.patch('/requests/:id/status', async (req, res) => {
  const { status, approved_by } = req.body;
  const approver = approved_by || 'Dr. Thanveer Jahan (Dean)';
  const certCode = `APEX-${status === 'issued' ? 'CERT' : 'DOC'}-2026-${Math.floor(10000 + Math.random() * 90000)}`;

  if (isMongoConnected()) {
    try {
      const update = { status, approved_by: approver };
      if (status === 'issued') { update.issued_at = new Date(); update.qr_code = certCode; }
      const doc = await DocumentRequest.findByIdAndUpdate(req.params.id, update, { new: true });
      if (doc) return res.json({ success: true, message: `Document request updated to ${status}`, data: doc });
    } catch (err) {
      console.error('MongoDB doc status update error:', err.message);
    }
  }

  const doc = store.documentRequests.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: 'Document request not found' });
  doc.status = status;
  doc.approved_by = approver;
  if (status === 'approved' || status === 'issued') {
    doc.issue_date = new Date().toISOString().split('T')[0];
    const prefix = doc.document_type && doc.document_type.includes('Transfer') ? 'TC' : 'BONA';
    doc.certificate_code = `APEX-${prefix}-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    if (doc.document_type && doc.document_type.includes('Transfer')) {
      const student = store.students.find(s => s.id === doc.student_id);
      if (student) student.lifecycle_stage = 'tc_issued';
    }
  }
  res.json({ success: true, message: `Document request updated to ${status}`, data: doc });
});

module.exports = router;
