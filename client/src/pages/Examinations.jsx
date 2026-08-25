import React, { useState, useEffect } from 'react';
import {
  Award,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Printer,
  Sparkles,
  Plus,
  ArrowRight,
  TrendingUp,
  FileText,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { GradeCardModal } from '../components/printable/GradeCardModal';

export function Examinations() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const { success, error } = useNotification();

  const [activeTab, setActiveTab] = useState('schedules'); // 'schedules' | 'grades' | 'entry'
  const [schedules, setSchedules] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(user?.student_id || 'stu-1');
  const [gradeData, setGradeData] = useState(null);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);

  // Grade Entry Form
  const [gradeForm, setGradeForm] = useState({
    student_id: 'stu-1',
    course_code: 'CS601',
    internal1: '23',
    internal2: '24',
    assignment: '10',
    end_sem: '38'
  });

  useEffect(() => {
    loadExamData();
  }, [selectedStudentId, user]);

  const loadExamData = async () => {
    try {
      const [schRes, stdRes, grdRes] = await Promise.all([
        api.getExamSchedules(),
        api.getStudents(),
        api.getStudentGrades(selectedStudentId)
      ]);
      if (schRes.data) setSchedules(schRes.data);
      if (stdRes.data) setStudents(stdRes.data);
      if (grdRes.data) setGradeData(grdRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGradeEntrySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.submitGradeEntry(gradeForm);
      if (res.success) {
        success('Marks saved successfully! GPA updated.');
        setGradeData(res.data);
        setActiveTab('grades');
      }
    } catch (err) {
      error(err.message || 'Failed to submit marks entry');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-400" />
              EXAMINATIONS & EVALUATION CENTER
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Grade Book & <span className="text-gradient">Digital Transcripts</span>
          </h1>
          <p className="text-sm text-slate-400">
            Autonomous evaluation matrix, mid-term continuous assessments, GPA calculation and official transcript printing.
          </p>
        </div>

        <button
          onClick={() => setIsTranscriptOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Official Grade Sheet Preview</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-900/90 border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('schedules')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'schedules'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Exam Timetable Schedules
        </button>
        <button
          onClick={() => setActiveTab('grades')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'grades'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Student Grade Sheet & CGPA
        </button>
        {(isAdmin || isFaculty) && (
          <button
            onClick={() => setActiveTab('entry')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'entry'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Marks & Grade Entry Desk
          </button>
        )}
      </div>

      {/* Tab 1: Exam Schedules */}
      {activeTab === 'schedules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedules.map((exam) => (
            <div
              key={exam.id}
              className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {exam.course_code}
                  </span>
                  <Badge variant="purple" size="sm">
                    {exam.exam_type}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-white mt-1">{exam.title}</h3>

                <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-2xl bg-slate-900/60 border border-white/5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    <span>{exam.exam_date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span>{exam.start_time} - {exam.end_time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{exam.room}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Max Marks: <strong>{exam.max_marks}</strong></span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Hall Ticket Cleared
                </span>
                <span className="text-slate-400">Duration: 1.5 Hours</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Student Grade Sheet & CGPA */}
      {activeTab === 'grades' && gradeData && (
        <div className="space-y-6">
          {/* Student Selector Banner */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white">{gradeData.student_name}</h3>
              <p className="text-xs text-slate-400">Roll: {gradeData.roll_number} • Semester {gradeData.semester}</p>
            </div>

            <div className="flex items-center gap-4">
              {(isAdmin || isFaculty) && (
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
                <span className="text-[11px] text-slate-400 block font-bold uppercase">Semester SGPA</span>
                <span className="text-2xl font-black text-emerald-400">{gradeData.semester_gpa}</span>
              </div>
            </div>
          </div>

          {/* Marks Matrix Table */}
          <div className="glass-card rounded-3xl border border-white/10 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px] border-b border-white/10">
                  <tr>
                    <th className="p-4">Course</th>
                    <th className="p-4 text-center">Credits</th>
                    <th className="p-4 text-center">Internal (50)</th>
                    <th className="p-4 text-center">End Sem (50)</th>
                    <th className="p-4 text-center">Total (100)</th>
                    <th className="p-4 text-center">Grade</th>
                    <th className="p-4 text-center">Points</th>
                    <th className="p-4 text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {gradeData.courses?.map((c, i) => (
                    <tr key={i} className="hover:bg-white/5 transition">
                      <td className="p-4">
                        <p className="font-bold text-white">{c.course_name}</p>
                        <span className="font-mono text-indigo-300 text-xs font-semibold">{c.course_code}</span>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-300">{c.credits}</td>
                      <td className="p-4 text-center text-slate-300">{(c.internal1 || 0) + (c.internal2 || 0) + (c.assignment || 0)}</td>
                      <td className="p-4 text-center text-slate-300">{c.end_sem || 0}</td>
                      <td className="p-4 text-center font-black text-white">{c.total}</td>
                      <td className="p-4 text-center font-black text-indigo-400 text-base">{c.grade}</td>
                      <td className="p-4 text-center font-bold text-white">{c.grade_point?.toFixed(1)}</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Marks & Grade Entry Desk (Faculty) */}
      {activeTab === 'entry' && (
        <div className="max-w-2xl mx-auto glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl space-y-5">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            Continuous Internal & Semester Marks Entry
          </h3>

          <form onSubmit={handleGradeEntrySubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Candidate</label>
                <select
                  value={gradeForm.student_id}
                  onChange={(e) => setGradeForm({ ...gradeForm, student_id: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.roll_number})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Subject Code</label>
                <select
                  value={gradeForm.course_code}
                  onChange={(e) => setGradeForm({ ...gradeForm, course_code: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="CS601">CS601 - Full Stack Web Dev</option>
                  <option value="CS602">CS602 - Machine Learning</option>
                  <option value="CS701">CS701 - Cloud Computing</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mid-Term 1 (25)</label>
                <input
                  type="number"
                  min="0"
                  max="25"
                  required
                  value={gradeForm.internal1}
                  onChange={(e) => setGradeForm({ ...gradeForm, internal1: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mid-Term 2 (25)</label>
                <input
                  type="number"
                  min="0"
                  max="25"
                  required
                  value={gradeForm.internal2}
                  onChange={(e) => setGradeForm({ ...gradeForm, internal2: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Assignment (10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  required
                  value={gradeForm.assignment}
                  onChange={(e) => setGradeForm({ ...gradeForm, assignment: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">End Sem (40)</label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  required
                  value={gradeForm.end_sem}
                  onChange={(e) => setGradeForm({ ...gradeForm, end_sem: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition"
            >
              Calculate GPA & Update Academic Grade Sheet
            </button>
          </form>
        </div>
      )}

      {/* Official Grade Card Printable Modal */}
      <GradeCardModal
        isOpen={isTranscriptOpen}
        onClose={() => setIsTranscriptOpen(false)}
        gradeData={gradeData}
      />
    </div>
  );
}
