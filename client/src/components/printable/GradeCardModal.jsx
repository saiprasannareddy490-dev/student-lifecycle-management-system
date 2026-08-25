import React from 'react';
import { Printer, Download, Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Modal } from '../common/Modal';

export function GradeCardModal({ isOpen, onClose, gradeData }) {
  if (!gradeData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Semester Grade Card & Transcript" maxWidth="max-w-4xl">
      <div className="space-y-6">
        {/* Printable Paper Canvas */}
        <div
          id="printable-document"
          className="bg-slate-900 border border-white/10 rounded-2xl p-6 sm:p-8 text-slate-100 shadow-2xl relative overflow-hidden"
        >
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
            <Award className="w-96 h-96 text-white" />
          </div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-b border-white/15 pb-6 gap-4 text-center sm:text-left">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center text-white font-black text-2xl shadow-lg shrink-0">
                AU
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-white uppercase">Apex University of Technology</h2>
                <p className="text-xs text-indigo-400 font-semibold">Autonomous Institution • NAAC 'A++' Accredited • NIRF Top 20</p>
                <p className="text-[11px] text-slate-400">Office of the Controller of Examinations</p>
              </div>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold mb-1">
                <ShieldCheck className="w-4 h-4" /> OFFICIAL GRADE CARD
              </div>
              <p className="text-xs text-slate-400">Term: Spring 2026</p>
            </div>
          </div>

          {/* Student Credentials Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 p-4 rounded-xl bg-slate-800/60 border border-white/5 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Student Name:</span>
              <span className="font-bold text-white text-sm">{gradeData.student_name}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Roll Number:</span>
              <span className="font-bold text-indigo-400 text-sm">{gradeData.roll_number}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Semester:</span>
              <span className="font-bold text-white text-sm">Semester {gradeData.semester}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Academic Year:</span>
              <span className="font-bold text-white text-sm">{gradeData.academic_year || '2025-2026'}</span>
            </div>
          </div>

          {/* Courses & Marks Table */}
          <div className="overflow-x-auto my-6 border border-white/10 rounded-xl">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-800/90 text-slate-300 uppercase text-[11px] tracking-wider border-b border-white/10">
                <tr>
                  <th className="p-3">Course Code</th>
                  <th className="p-3">Course Title</th>
                  <th className="p-3 text-center">Credits</th>
                  <th className="p-3 text-center">Int (50)</th>
                  <th className="p-3 text-center">End (50)</th>
                  <th className="p-3 text-center">Total (100)</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3 text-center">Grade Point</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {gradeData.courses?.map((c, i) => (
                  <tr key={i} className="hover:bg-white/5 transition">
                    <td className="p-3 font-bold text-indigo-300">{c.course_code}</td>
                    <td className="p-3 font-medium text-white">{c.course_name}</td>
                    <td className="p-3 text-center text-slate-300">{c.credits}</td>
                    <td className="p-3 text-center text-slate-300">{(c.internal1 || 0) + (c.internal2 || 0) + (c.assignment || 0)}</td>
                    <td className="p-3 text-center text-slate-300">{c.end_sem || 0}</td>
                    <td className="p-3 text-center font-bold text-white">{c.total}</td>
                    <td className="p-3 text-center font-extrabold text-indigo-400">{c.grade}</td>
                    <td className="p-3 text-center font-bold text-white">{c.grade_point?.toFixed(1)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        c.status === 'Passed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cumulative GPA Summary Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-slate-900 border border-indigo-500/30 gap-4">
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Semester Performance Index</p>
              <div className="flex items-center gap-6 mt-1">
                <div>
                  <span className="text-xs text-slate-400">SGPA: </span>
                  <span className="text-xl font-extrabold text-emerald-400">{gradeData.semester_gpa || 9.12}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Cumulative CGPA: </span>
                  <span className="text-xl font-extrabold text-indigo-300">{gradeData.cumulative_gpa || 8.84}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Credits Earned: </span>
                  <span className="text-xl font-extrabold text-white">{gradeData.credits_earned || 16} / {gradeData.total_credits || 16}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block mb-1">Conferred Classification:</span>
              <span className="text-xs font-black px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {gradeData.result_status || 'FIRST CLASS WITH DISTINCTION'}
              </span>
            </div>
          </div>

          {/* Authorized Signatory Footnote */}
          <div className="flex justify-between items-end mt-10 pt-6 border-t border-white/10 text-xs text-slate-400">
            <div>
              <p className="font-semibold text-slate-200">Date of Publication: 24-Aug-2026</p>
              <p className="text-[11px] text-slate-500 mt-1">QR Code Verification: https://verify.apex.edu/tr/{gradeData.roll_number}</p>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-white/40 pb-1 mb-1 font-serif italic text-slate-300">Dr. Thanveer Jahan</div>
              <p className="font-bold text-slate-200">Dr. Thanveer Jahan</p>
              <p className="text-[10px] text-slate-400">Dean of Academic Affairs</p>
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
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg shadow-brand-600/30 transition"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>
      </div>
    </Modal>
  );
}
