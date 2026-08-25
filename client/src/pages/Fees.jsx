import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  DollarSign,
  Receipt,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { FeeReceiptModal } from '../components/printable/FeeReceiptModal';

export function Fees() {
  const { user, isAdmin, isFinance, isStudent } = useAuth();
  const { success, error } = useNotification();

  const [activeTab, setActiveTab] = useState('student_ledger'); // 'student_ledger' | 'all_payments' | 'structure'
  const [feeLedger, setFeeLedger] = useState(null);
  const [allPayments, setAllPayments] = useState([]);
  const [structures, setStructures] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(user?.student_id || 'stu-1');

  // Modal States
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Pay Form
  const [payForm, setPayForm] = useState({
    amount: '100000',
    fee_type: 'Full Semester Fee (Sem 6)',
    payment_mode: 'Online / UPI'
  });

  useEffect(() => {
    loadFeeData();
  }, [selectedStudentId, user]);

  const loadFeeData = async () => {
    try {
      const [ledgerRes, payRes, strRes, stdRes] = await Promise.all([
        api.getStudentFeeLedger(selectedStudentId),
        api.getFeePayments(),
        api.getFeeStructures(),
        api.getStudents()
      ]);

      if (ledgerRes) setFeeLedger(ledgerRes);
      if (payRes.data) setAllPayments(payRes.data);
      if (strRes.data) setStructures(strRes.data);
      if (stdRes.data) setStudents(stdRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_id: selectedStudentId,
        ...payForm
      };
      const res = await api.recordFeePayment(payload);
      if (res.success) {
        success('Payment successful! Receipt generated.');
        setIsPayOpen(false);
        setReceiptData(res.data);
        setIsReceiptOpen(true);
        loadFeeData();
      }
    } catch (err) {
      error(err.message || 'Payment processing failed');
    }
  };

  const handleViewReceipt = (payment) => {
    setReceiptData(payment);
    setIsReceiptOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
              FINANCIAL ACCOUNTS & BILLING DESK
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Fee Management & <span className="text-gradient">e-Receipts</span>
          </h1>
          <p className="text-sm text-slate-400">
            Tuition, amenities, examination fees collection, pending dues settlement and instant authenticated receipts.
          </p>
        </div>

        <button
          onClick={() => setIsPayOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 shrink-0"
        >
          <CreditCard className="w-4 h-4" />
          <span>Pay / Record Installment</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-900/90 border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('student_ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'student_ledger'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Candidate Ledger & Dues
        </button>
        <button
          onClick={() => setActiveTab('all_payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'all_payments'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Payment Transactions ({allPayments.length})
        </button>
        <button
          onClick={() => setActiveTab('structure')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'structure'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Fee Structure Rates
        </button>
      </div>

      {/* Tab 1: Student Fee Ledger */}
      {activeTab === 'student_ledger' && feeLedger && (
        <div className="space-y-6">
          {/* Candidate Banner */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white">{feeLedger.student?.name}</h3>
              <p className="text-xs text-slate-400">Roll: {feeLedger.student?.roll_number} • Dept: {feeLedger.student?.department}</p>
            </div>

            <div className="flex items-center gap-4">
              {(isAdmin || isFinance) && (
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.roll_number})</option>
                  ))}
                </select>
              )}

              <div className="text-right pl-4 border-l border-white/10">
                <span className="text-[11px] text-slate-400 block font-bold uppercase">Pending Balance Dues</span>
                <span className={`text-2xl font-black ${
                  feeLedger.summary?.pending_dues > 0 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  ₹ {feeLedger.summary?.pending_dues?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Fee Itemization Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
              <span className="text-xs text-slate-400 block mb-1">Tuition & Academic Term</span>
              <span className="text-xl font-black text-white">₹ 65,000</span>
              <p className="text-[11px] text-emerald-400 mt-2">✓ Mandatory Core</p>
            </div>

            <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
              <span className="text-xs text-slate-400 block mb-1">Hostel & Amenities</span>
              <span className="text-xl font-black text-white">₹ 30,000</span>
              <p className="text-[11px] text-indigo-400 mt-2">Campus Residence</p>
            </div>

            <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
              <span className="text-xs text-slate-400 block mb-1">Exam & Autonomous Lab</span>
              <span className="text-xl font-black text-white">₹ 3,500</span>
              <p className="text-[11px] text-purple-400 mt-2">Controller Clearance</p>
            </div>

            <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
              <span className="text-xs text-slate-400 block mb-1">Digital Library & IEEE</span>
              <span className="text-xl font-black text-white">₹ 1,500</span>
              <p className="text-[11px] text-teal-400 mt-2">Annual Access</p>
            </div>
          </div>

          {/* Payment Receipts for this Student */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-400" />
              Issued Payment Receipts History
            </h3>

            <div className="space-y-3">
              {feeLedger.paymentHistory?.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                        {p.receipt_no}
                      </span>
                      <span className="text-xs font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                        {p.fee_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Mode: {p.payment_mode} • Txn: {p.transaction_id} • Date: {new Date(p.payment_date).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-black text-emerald-400">
                      ₹ {Number(p.amount).toLocaleString()}
                    </span>
                    <button
                      onClick={() => handleViewReceipt(p)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" /> View Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: All Payments (Admin/Finance) */}
      {activeTab === 'all_payments' && (
        <div className="glass-card rounded-3xl border border-white/10 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px] border-b border-white/10">
                <tr>
                  <th className="p-4">Receipt No.</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Particulars</th>
                  <th className="p-4">Payment Mode</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition">
                    <td className="p-4 font-mono font-bold text-white">{p.receipt_no}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-200">{p.student_name}</p>
                      <p className="text-[11px] font-mono text-indigo-300">{p.roll_number}</p>
                    </td>
                    <td className="p-4 text-slate-300">{p.fee_type}</td>
                    <td className="p-4 text-slate-400">{p.payment_mode}</td>
                    <td className="p-4 text-right font-black text-emerald-400">₹ {Number(p.amount).toLocaleString()}</td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleViewReceipt(p)}
                        className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
                      >
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Fee Structures */}
      {activeTab === 'structure' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {structures.map((s) => (
            <div
              key={s.id}
              className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  {s.department_code} • Sem {s.semester}
                </span>
                <span className="text-xs text-slate-400 font-semibold">{s.academic_year}</span>
              </div>

              <div className="space-y-2 text-xs divide-y divide-white/5">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Tuition Fee:</span>
                  <strong className="text-white">₹ {s.tuition_fee?.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Hostel & Mess:</span>
                  <strong className="text-white">₹ {s.hostel_fee?.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Exam & Assessment:</span>
                  <strong className="text-white">₹ {s.exam_fee?.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Digital Library & IEEE:</span>
                  <strong className="text-white">₹ {s.library_fee?.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between pt-3 text-sm font-black text-emerald-400">
                  <span>Total Semester Dues:</span>
                  <span>₹ {s.total_amount?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record Fee Payment Modal */}
      <Modal
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        title="Record Fee Payment & Issue Receipt"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handlePaySubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Candidate</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.roll_number})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Amount to Pay (INR)</label>
              <input
                type="number"
                required
                value={payForm.amount}
                onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
              <select
                value={payForm.payment_mode}
                onChange={(e) => setPayForm({ ...payForm, payment_mode: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option>Online / UPI</option>
                <option>Credit Card</option>
                <option>Net Banking</option>
                <option>Cheque / DD</option>
                <option>Cash Deposit</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Fee Category / Description</label>
            <input
              type="text"
              required
              value={payForm.fee_type}
              onChange={(e) => setPayForm({ ...payForm, fee_type: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition"
          >
            Process Settlement & Generate Receipt
          </button>
        </form>
      </Modal>

      {/* Official Fee Receipt Modal */}
      <FeeReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        paymentData={receiptData}
      />
    </div>
  );
}
