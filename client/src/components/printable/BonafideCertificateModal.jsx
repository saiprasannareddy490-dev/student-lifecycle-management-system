import React from 'react';
import { Printer, ShieldCheck, QrCode } from 'lucide-react';
import { Modal } from '../common/Modal';

export function BonafideCertificateModal({ isOpen, onClose, docData }) {
  if (!docData) return null;

  const handlePrint = () => {
    window.print();
  };

  const isTC = (docData.document_type || '').includes('Transfer');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Official Digital ${docData.document_type || 'Certificate'}`} maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Certificate Parchment Canvas */}
        <div
          id="printable-document"
          className="bg-slate-900 border-2 border-amber-500/30 rounded-2xl p-8 sm:p-12 text-slate-100 shadow-2xl relative overflow-hidden"
        >
          {/* Border Filigree Pattern */}
          <div className="absolute inset-2 border border-amber-500/20 rounded-xl pointer-events-none"></div>

          {/* Header */}
          <div className="text-center pb-8 border-b border-amber-500/20">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white font-black text-2xl shadow-xl mb-3">
              AU
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white uppercase font-serif">
              Apex University of Technology
            </h1>
            <p className="text-xs text-amber-400 font-semibold tracking-wide uppercase mt-1">
              Office of Academic Registrar & Student Affairs
            </p>
            <p className="text-[11px] text-slate-400">Campus City, Bengaluru 560100 • Established by Act of Legislature</p>
          </div>

          {/* Certificate Title */}
          <div className="text-center my-8">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold block mb-1">
              Certificate Reference: <span className="font-mono text-amber-300 font-bold">{docData.certificate_code || 'APEX-CERT-2026-PENDING'}</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 uppercase underline decoration-amber-500/50 underline-offset-8">
              {docData.document_type}
            </h2>
          </div>

          {/* Certificate Statement Body */}
          <div className="my-8 space-y-4 text-sm sm:text-base leading-relaxed text-slate-200 text-justify">
            {isTC ? (
              <p>
                This is to officially certify that <strong className="text-white font-bold">{docData.student_name}</strong> (Roll Number: <strong className="text-indigo-400 font-mono">{docData.roll_number}</strong>) was a bonafide student of this University enrolled in the Department of <strong className="text-white font-semibold">{docData.department}</strong> for the batch <strong className="text-white font-semibold">{docData.batch || '2023-2027'}</strong>. The candidate has completed all clearance requirements, satisfied library/laboratory no-dues, and is hereby issued this <strong className="text-amber-300">Transfer Certificate</strong> for the purpose of: <em className="text-slate-300">"{docData.purpose}"</em>. Their character and conduct during the collegiate tenure were found to be <strong>EXEMPLARY</strong>.
              </p>
            ) : (
              <p>
                This is to certify that <strong className="text-white font-bold">{docData.student_name}</strong>, bearing University Roll Number <strong className="text-indigo-400 font-mono">{docData.roll_number}</strong>, is a genuine bonafide student of Apex University, actively pursuing full-time Degree in the Department of <strong className="text-white font-semibold">{docData.department}</strong> for the Academic Session <strong className="text-white font-semibold">2025-2026</strong>. This certificate is issued upon the student's request for: <em className="text-slate-300">"{docData.purpose}"</em>.
              </p>
            )}
          </div>

          {/* Signatures & Seal */}
          <div className="flex justify-between items-end mt-16 pt-6 border-t border-amber-500/20 text-xs">
            <div>
              <p className="text-slate-400">Date of Issue: <span className="text-white font-bold">{docData.issue_date || new Date().toISOString().split('T')[0]}</span></p>
              <div className="mt-3 flex items-center gap-2 p-2 rounded-lg bg-slate-800/80 border border-white/10 w-fit">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] text-emerald-300 font-mono">Digitally Verified & Signed</span>
              </div>
            </div>

            <div className="text-center">
              <div className="w-36 border-b border-white/40 pb-1 mb-1 font-serif italic text-slate-300">
                Dr. Thanveer Jahan
              </div>
              <p className="font-bold text-slate-200">{docData.approved_by || 'Dr. Thanveer Jahan (Dean)'}</p>
              <p className="text-[11px] text-slate-400">Dean of Academic Affairs</p>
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
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold shadow-lg shadow-amber-600/30 transition"
          >
            <Printer className="w-4 h-4" /> Print Certificate
          </button>
        </div>
      </div>
    </Modal>
  );
}
