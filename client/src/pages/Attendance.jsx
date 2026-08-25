import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Send,
  Users,
  Filter,
  Check,
  X,
  FileText,
  Sparkles,
  BookOpen,
  User,
  MapPin,
  ChevronDown
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export function Attendance() {
  const { user, role, isAdmin, isFaculty, isStudent } = useAuth();
  const { success, error } = useNotification();

  const [activeTab, setActiveTab] = useState(isStudent ? 'overview' : 'marker'); // 'marker' | 'overview' | 'leaves'
  const [students, setStudents] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [courses, setCourses] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [selectedYear, setSelectedYear] = useState(1);
  const [absentPeriods, setAbsentPeriods] = useState({}); // key: 'year-period' -> boolean

  const toggleTeacherAbsence = (year, period) => {
    const key = `${year}-${period}`;
    setAbsentPeriods(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  // Marker state
  const [selectedCourse, setSelectedCourse] = useState('CS601');
  const [selectedSlot, setSelectedSlot] = useState('02:00 - 04:00 PM');
  const [attendanceSheet, setAttendanceSheet] = useState([]);

  // Leave Form
  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leave_type: 'On-Duty (Hackathon/Conference)',
    from_date: new Date().toISOString().split('T')[0],
    to_date: new Date().toISOString().split('T')[0],
    total_days: 1,
    reason: ''
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [stdRes, crsRes, lvsRes, schRes] = await Promise.all([
        api.getStudents({ department: 'CSE' }),
        api.getCourses({ department: 'CSE' }),
        api.getLeaves(),
        api.getClassSchedule()
      ]);

      if (stdRes.data) {
        setStudents(stdRes.data);
        setAttendanceSheet(
          stdRes.data.map(s => ({
            student_id: s.id,
            name: `${s.first_name} ${s.last_name}`,
            roll_number: s.roll_number,
            status: 'present',
            remarks: ''
          }))
        );
      }

      if (crsRes.data) setCourses(crsRes.data);
      if (lvsRes.data) setLeaves(lvsRes.data);
      if (schRes.data) setSchedule(Array.isArray(schRes.data) ? schRes.data : [schRes.data]);

      const sumRes = await api.getAttendanceSummary(user?.student_id || 'stu-1');
      if (sumRes) setSummaryData(sumRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = (status) => {
    setAttendanceSheet(prev => prev.map(item => ({ ...item, status })));
  };

  const handleToggleStatus = (studentId, status) => {
    setAttendanceSheet(prev =>
      prev.map(item => item.student_id === studentId ? { ...item, status } : item)
    );
  };

  const handleSubmitAttendance = async () => {
    try {
      const payload = {
        course_code: selectedCourse,
        slot: selectedSlot,
        date: new Date().toISOString().split('T')[0],
        entries: attendanceSheet
      };
      const res = await api.markBatchAttendance(payload);
      if (res.success) {
        success(`Class attendance recorded for ${attendanceSheet.length} students in ${selectedCourse}!`);
        loadData();
      }
    } catch (err) {
      error(err.message || 'Failed to record attendance');
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_id: user?.student_id || 'stu-1',
        student_name: user?.name || 'Aarav Patel',
        roll_number: user?.roll_number || '2023CS101',
        department: user?.department_code || 'CSE',
        ...leaveForm
      };
      const res = await api.applyLeave(payload);
      if (res.success) {
        success('Leave request submitted to Faculty Advisor');
        setIsApplyLeaveOpen(false);
        setLeaves(prev => [res.data, ...prev]);
      }
    } catch (err) {
      error(err.message || 'Failed to submit leave request');
    }
  };

  const handleLeaveDecision = async (leaveId, status) => {
    try {
      const res = await api.updateLeaveStatus(leaveId, status, user?.name || 'Dr. Priya Sundaram');
      if (res.success) {
        success(`Leave request marked as ${status}`);
        setLeaves(prev => prev.map(l => l.id === leaveId ? res.data : l));
      }
    } catch (err) {
      error(err.message || 'Failed to update leave status');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5 text-indigo-400" />
              SMART ATTENDANCE & LEAVES
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Classroom Attendance & <span className="text-gradient">Leave Desk</span>
          </h1>
          <p className="text-sm text-slate-400">
            Real-time biometric & faculty session logging, shortage tracking (&lt;75% threshold) and digital leave applications.
          </p>
        </div>

        {isStudent && (
          <button
            onClick={() => setIsApplyLeaveOpen(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
          >
            <Send className="w-4 h-4" /> Apply for Leave
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap p-1 rounded-2xl bg-slate-900/90 border border-white/10 w-fit gap-1">
        {(isAdmin || isFaculty) && (
          <button
            onClick={() => setActiveTab('marker')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'marker' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Class Attendance Marker
          </button>
        )}
        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'schedule' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          📅 Class Schedule (Year-wise)
        </button>
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'overview' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Subject-wise Performance
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'leaves' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Leave Applications ({leaves.length})
        </button>
      </div>

      {/* Tab 1: Faculty 1-Click Attendance Marker Sheet */}
      {activeTab === 'marker' && (
        <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-6">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Subject</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="CS601">CS601 - Full Stack Web Dev (Lab 4)</option>
                  <option value="CS602">CS602 - Machine Learning (Hall 402)</option>
                  <option value="CS501">CS501 - Data Structures (Hall 301)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Period Slot</label>
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="02:00 - 04:00 PM">02:00 - 04:00 PM (Afternoon Lab)</option>
                  <option value="09:00 - 10:00 AM">09:00 - 10:00 AM (Morning Session)</option>
                  <option value="11:15 - 12:15 PM">11:15 - 12:15 PM (Midday Session)</option>
                </select>
              </div>
            </div>

            {/* Quick Bulk Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleMarkAll('present')}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Present
              </button>
              <button
                onClick={() => handleMarkAll('absent')}
                className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" /> Mark All Absent
              </button>
            </div>
          </div>

          {/* Student Grid Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px] border-b border-white/10">
                <tr>
                  <th className="p-3">Candidate</th>
                  <th className="p-3">Roll Number</th>
                  <th className="p-3 text-center">Current %</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {attendanceSheet.map((item) => {
                  const studentObj = students.find(s => s.id === item.student_id);
                  const isLow = studentObj && studentObj.attendance_rate < 75;

                  return (
                    <tr key={item.student_id} className="hover:bg-white/5 transition">
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        {isLow && <AlertTriangle className="w-4 h-4 text-rose-400" title="Low attendance alert" />}
                        {item.name}
                      </td>
                      <td className="p-3 font-mono text-indigo-300 font-semibold">{item.roll_number}</td>
                      <td className="p-3 text-center">
                        <span className={`font-black ${isLow ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {studentObj?.attendance_rate || 90}%
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-white/10 gap-1">
                          <button
                            onClick={() => handleToggleStatus(item.student_id, 'present')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                              item.status === 'present'
                                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            onClick={() => handleToggleStatus(item.student_id, 'absent')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                              item.status === 'absent'
                                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Absent
                          </button>
                          <button
                            onClick={() => handleToggleStatus(item.student_id, 'late')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                              item.status === 'late'
                                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Late
                          </button>
                        </div>
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          placeholder="Optional notes..."
                          value={item.remarks}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAttendanceSheet(prev =>
                              prev.map(it => it.student_id === item.student_id ? { ...it, remarks: val } : it)
                            );
                          }}
                          className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 w-full max-w-[200px]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end pt-4 border-t border-white/10">
            <button
              onClick={handleSubmitAttendance}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-sm shadow-lg shadow-emerald-600/30 transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" /> Submit & Log Class Attendance
            </button>
          </div>
        </div>
      )}

      {/* Tab: Class Schedule Year-wise */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Year selector */}
          <div className="flex gap-2 flex-wrap">
            {[1, 2, 3, 4].map(yr => {
              const COLORS = { 1: 'blue', 2: 'emerald', 3: 'violet', 4: 'amber' };
              const col = COLORS[yr];
              return (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-5 py-2.5 rounded-2xl font-black text-sm border transition ${
                    selectedYear === yr
                      ? `bg-${col}-600 text-white border-${col}-500 shadow-lg`
                      : `bg-${col}-500/10 text-${col}-300 border-${col}-500/30 hover:bg-${col}-500/20`
                  }`}
                >
                  Year {yr}
                </button>
              );
            })}
          </div>

          {/* Year schedule card */}
          {schedule.filter(s => s.year === selectedYear).map(yearData => (
            <div key={yearData.year} className="space-y-4">
              {/* Year Header */}
              <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white">{yearData.label} — CSE Department</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Sections: <strong className="text-white">{yearData.sections?.join(', ')}</strong> &nbsp;·&nbsp;
                    {yearData.classes?.length} periods/day &nbsp;·&nbsp;
                    Today's Date: <strong className="text-white">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-black uppercase">
                  Today's Timetable
                </span>
              </div>

              {/* Period cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {yearData.classes?.map(cls => {
                  const TYPE_STYLES = {
                    'Theory':    'bg-blue-500/10 text-blue-300 border-blue-500/20',
                    'Lab':       'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
                    'Practical': 'bg-orange-500/10 text-orange-300 border-orange-500/20',
                    'Project':   'bg-violet-500/10 text-violet-300 border-violet-500/20',
                    'Elective':  'bg-amber-500/10 text-amber-300 border-amber-500/20',
                  };
                  const typeStyle = TYPE_STYLES[cls.type] || TYPE_STYLES['Theory'];

                  return (
                    <div
                      key={cls.period}
                      className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl hover:border-indigo-500/30 transition-all duration-200 group"
                    >
                      {/* Header row */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-300 font-black text-sm flex items-center justify-center border border-brand-500/30">
                            {cls.period}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {cls.slot}
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase border ${typeStyle}`}>
                          {cls.type}
                        </span>
                      </div>

                      {/* Subject name & code */}
                      <div className="mb-3">
                        <span className="font-mono text-[10px] font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                          {cls.subject_code}
                        </span>
                        <h4 className="text-sm font-black text-white mt-1.5 group-hover:text-indigo-300 transition leading-snug">
                          {cls.subject}
                        </h4>
                      </div>

                      {/* Teacher & Room */}
                      <div className="space-y-1.5 pt-3 border-t border-white/5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <User className={`w-3.5 h-3.5 shrink-0 ${isAbsent ? 'text-rose-400' : 'text-violet-400'}`} />
                            <span className={`font-semibold ${isAbsent ? 'line-through text-slate-500' : 'text-white'}`}>
                              {cls.teacher}
                            </span>
                          </div>
                          {(isAdmin || isFaculty) ? (
                            <button
                              onClick={() => toggleTeacherAbsence(yearData.year, cls.period)}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase transition ${
                                isAbsent
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-slate-800 text-slate-400 border border-white/5 hover:text-white hover:bg-slate-700'
                              }`}
                            >
                              {isAbsent ? 'Absent' : 'Mark Absent'}
                            </button>
                          ) : (
                            isAbsent && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[9px] font-black uppercase">
                                Absent
                              </span>
                            )
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-slate-300">{cls.room}</span>
                        </div>

                        {/* Substitute Faculty Section if Absent */}
                        {isAbsent && (
                          <div className="mt-2.5 p-2 rounded-xl bg-rose-950/30 border border-rose-500/30 text-[11px] text-rose-200">
                            <span className="font-bold block text-[10px] text-rose-400 uppercase tracking-wider mb-1">
                              ⚠️ Assigned Substitute Faculty:
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 font-semibold text-slate-300">
                              {cls.substitute_faculty?.map((sub, idx) => (
                                <li key={idx}>{sub}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Subject-wise Performance Overview */}
      {activeTab === 'overview' && summaryData && (
        <div className="space-y-6">
          {/* Student Banner */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white">{summaryData.student?.name}</h3>
              <p className="text-xs text-slate-400">Roll: {summaryData.student?.roll_number} • Dept: {summaryData.student?.department}</p>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Overall Rate:</span>
                <span className={`text-2xl font-black ${
                  summaryData.student?.has_shortage ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  {summaryData.student?.overall_percentage}%
                </span>
              </div>
              <div className="text-right border-l border-white/10 pl-6">
                <span className="text-xs text-slate-400 block">Mandatory Threshold:</span>
                <span className="text-2xl font-black text-white">75.0%</span>
              </div>
            </div>
          </div>

          {summaryData.student?.has_shortage && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 flex items-center gap-3 text-xs text-rose-200">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <strong className="font-bold">ATTENDANCE SHORTAGE WARNING:</strong> Your overall attendance is currently below the mandatory 75% collegiate threshold. Submit medical or OD certificates to prevent examination hall ticket hold.
              </div>
            </div>
          )}

          {/* Subject Breakdown Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryData.subjectBreakdown?.map((subj) => (
              <div
                key={subj.code}
                className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {subj.code}
                  </span>
                  <span className={`text-xs font-black ${subj.percentage < 75 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {subj.percentage}%
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white line-clamp-1">{subj.name}</h4>
                <p className="text-[11px] text-slate-400">{subj.faculty}</p>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${subj.percentage < 75 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${subj.percentage}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                  <span>Attended: <strong>{subj.attended}</strong></span>
                  <span>Total Classes: <strong>{subj.total_classes}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Leave Applications */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaves.map((leave) => {
              const isApproved = leave.status === 'Approved';
              const isPending = leave.status.includes('Pending') || leave.status.includes('Review');

              return (
                <div
                  key={leave.id}
                  className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-xl border border-indigo-500/20">
                        {leave.leave_type}
                      </span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isApproved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        {leave.status}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{leave.student_name} ({leave.roll_number})</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{leave.reason}</p>

                    <div className="grid grid-cols-2 gap-2 mt-3 p-2.5 rounded-xl bg-slate-900/60 border border-white/5 text-[11px] text-slate-400">
                      <div>
                        <span>Duration: </span>
                        <strong className="text-white">{leave.from_date} to {leave.to_date} ({leave.total_days} Days)</strong>
                      </div>
                      <div>
                        <span>Advisor: </span>
                        <strong className="text-slate-200">{leave.approved_by || 'Awaiting Action'}</strong>
                      </div>
                    </div>
                  </div>

                  {(isAdmin || isFaculty) && isPending && (
                    <div className="flex gap-2 pt-3 border-t border-white/5">
                      <button
                        onClick={() => handleLeaveDecision(leave.id, 'Approved')}
                        className="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Leave
                      </button>
                      <button
                        onClick={() => handleLeaveDecision(leave.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/30 text-xs font-bold transition flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      <Modal
        isOpen={isApplyLeaveOpen}
        onClose={() => setIsApplyLeaveOpen(false)}
        title="Apply for Student Leave / OD Clearance"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleApplyLeave} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Category</label>
            <select
              value={leaveForm.leave_type}
              onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option>On-Duty (Hackathon/Conference)</option>
              <option>Medical Leave</option>
              <option>Casual Leave</option>
              <option>Sports / Cultural Representation</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">From Date</label>
              <input
                type="date"
                required
                value={leaveForm.from_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, from_date: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">To Date</label>
              <input
                type="date"
                required
                value={leaveForm.to_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, to_date: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason & Justification</label>
            <textarea
              rows="3"
              required
              placeholder="State reason for absence..."
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition"
          >
            Submit Application to Faculty Advisor
          </button>
        </form>
      </Modal>
    </div>
  );
}
