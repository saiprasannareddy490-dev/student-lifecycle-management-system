import React from 'react';
import { Printer, CheckCircle2, ShieldCheck, QrCode } from 'lucide-react';
import { Modal } from '../common/Modal';

export function FeeReceiptModal({ isOpen, onClose, paymentData }) {
  if (!paymentData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Fee Payment Receipt" maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Receipt Canvas */}
        <div
          id="printable-document"
          className="bg-slate-900 border border-white/10 rounded-2xl p-6 sm:p-8 text-slate-100 shadow-2xl relative overflow-hidden"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-b border-white/15 pb-6 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white font-black text-xl shadow-lg shrink-0">
                AU
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight text-white uppercase">Apex University Accounts Branch</h2>
                <p className="text-xs text-emerald-400 font-semibold">Official Payment Acknowledgment & e-Receipt</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block">Receipt Number:</span>
              <span className="font-mono text-sm font-bold text-white bg-slate-800 px-2 py-1 rounded border border-white/10">
                {paymentData.receipt_no}
              </span>
            </div>
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 p-4 rounded-xl bg-slate-800/60 border border-white/5 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Student Name:</span>
              <span className="font-bold text-white text-sm">{paymentData.student_name}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Roll Number:</span>
              <span className="font-bold text-indigo-400 text-sm">{paymentData.roll_number}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Department & Sem:</span>
              <span className="font-bold text-white text-sm">{paymentData.department} (Sem {paymentData.semester})</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Payment Date:</span>
              <span className="font-bold text-white text-sm">{new Date(paymentData.payment_date).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Fee Itemization Table */}
          <div className="border border-white/10 rounded-xl overflow-hidden my-6">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-800 text-slate-300 uppercase text-[11px] border-b border-white/10">
                <tr>
                  <th className="p-3">Fee Particulars</th>
                  <th className="p-3">Mode & Reference</th>
                  <th className="p-3 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                <tr>
                  <td className="p-3 font-semibold text-white">Tuition & Academic Term Fee</td>
                  <td className="p-3 text-slate-400">Regular Semester 6</td>
                  <td className="p-3 text-right font-medium">₹ {paymentData.breakdown?.tuition?.toLocaleString() || '65,000'}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-white">Hostel & Amenities Fee</td>
                  <td className="p-3 text-slate-400">Campus Residence</td>
                  <td className="p-3 text-right font-medium">₹ {paymentData.breakdown?.hostel?.toLocaleString() || '30,000'}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-white">Examination & Lab Assessment Fee</td>
                  <td className="p-3 text-slate-400">Autonomous Term</td>
                  <td className="p-3 text-right font-medium">₹ {paymentData.breakdown?.exam?.toLocaleString() || '3,500'}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-white">Digital Library & IEEE Access</td>
                  <td className="p-3 text-slate-400">Annual Subscription</td>
                  <td className="p-3 text-right font-medium">₹ {paymentData.breakdown?.library?.toLocaleString() || '1,500'}</td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-800/90 font-bold border-t border-white/15">
                <tr>
                  <td colSpan="2" className="p-3 text-white uppercase text-xs">Total Amount Paid:</td>
                  <td className="p-3 text-right text-emerald-400 text-base font-black">
                    ₹ {Number(paymentData.amount).toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Verification Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-300">Transaction Confirmed & Cleared</p>
                <p className="text-[11px] text-slate-400">Mode: {paymentData.payment_mode} • Txn ID: {paymentData.transaction_id}</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Cashier / Gateway:</span>
              <span className="text-xs font-bold text-slate-200">{paymentData.cashier || 'Finance Desk'}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-end gap-3 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-600/30 transition"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
        </div>
      </div>
    </Modal>
  );
}
