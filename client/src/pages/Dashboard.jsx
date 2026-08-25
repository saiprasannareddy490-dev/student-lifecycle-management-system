import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Briefcase,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  Award,
  BookOpen,
  FileText,
  UserCheck,
  ChevronRight,
  DollarSign
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { api } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';

export function Dashboard({ setTab, onSelectStudent }) {
  const { user, role, isAdmin, isFaculty, isStudent, isPlacement, isFinance } = useAuth();
  const { success } = useNotification();

  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [studentSummary, setStudentSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [role]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, studentsRes, noticesRes] = await Promise.all([
        api.getAnalyticsOverview().catch(() => null),
        api.getStudents({ stage: 'ALL' }).catch(() => ({ data: [] })),
        api.getNotices().catch(() => ({ data: [] }))
      ]);

      if (analyticsRes?.data) setAnalytics(analyticsRes.data);
      if (studentsRes?.data) setStudents(studentsRes.data);
      if (noticesRes?.data) setNotices(noticesRes.data.slice(0, 4));

      if (isStudent) {
        const mySummary = await api.getAttendanceSummary(user?.student_id || 'stu-1').catch(() => null);
        if (mySummary) setStudentSummary(mySummary);
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366f1', '#38bdf8', '#34d399', '#f59e0b', '#ec4899', '#a855f7'];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                {role.replace('_', ' ').toUpperCase()} PORTAL
              </span>
              <span className="text-xs text-slate-400">AY 2025-26</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back, <span className="text-indigo-400">{user?.name}</span>!
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              {isAdmin && "University operations are running smoothly. 1,480 students enrolled across 5 departments."}
              {isFaculty && "You have 2 lectures scheduled today. Attendance entry pending for CS601 Web Development Lab."}
              {isStudent && "Semester 6 in progress. Your attendance is 88.5% and 2 new placement drives match your profile."}
              {isPlacement && "18 Active campus drives open. 42 shortlisted candidates scheduled for interview rounds this week."}
              {isFinance && "92% fee collection completed for Spring 2026. 24 fee receipts issued in last 24 hours."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                onClick={() => setTab('students')}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-bold shadow-glow-brand transition flex items-center gap-2"
              >
                <Users className="w-4 h-4" /> Student Registry
              </button>
            )}
            {isFaculty && (
              <button
                onClick={() => setTab('attendance')}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-bold shadow-glow-brand transition flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Mark Attendance
              </button>
            )}
            {isStudent && (
              <button
                onClick={() => setTab('placements')}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-bold shadow-glow-brand transition flex items-center gap-2"
              >
                <Briefcase className="w-4 h-4" /> View Placements
              </button>
            )}
            <button
              onClick={() => setTab('lifecycle')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs sm:text-sm font-bold transition flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-indigo-400" /> Lifecycle Pipeline
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin && (
          <>
            <StatCard
              title="Total Enrolled"
              value={analytics?.stats?.totalStudents || '1,480'}
              change="+12.4%"
              icon={Users}
              color="indigo"
              subtitle="5 Academic Departments"
            />
            <StatCard
              title="Avg Campus Attendance"
              value={`${analytics?.stats?.avgAttendance || '90.5'}%`}
              change="+2.1%"
              icon={CheckCircle2}
              color="emerald"
              subtitle="Compliant (>75% mandatory)"
            />
            <StatCard
              title="Placement Rate"
              value={analytics?.stats?.placementRate || '92.4%'}
              change="+4.8%"
              icon={Briefcase}
              color="purple"
              subtitle="Highest: 24.0 LPA (Google)"
            />
            <StatCard
              title="Fee Settlement"
              value="₹ 4.09 Cr"
              change="+91.8%"
              icon={DollarSign}
              color="cyan"
              subtitle="Spring 2026 Collection"
            />
          </>
        )}

        {isFaculty && (
          <>
            <StatCard
              title="My Assigned Batches"
              value="3 Sections"
              icon={BookOpen}
              color="indigo"
              subtitle="CS601, CS501, Capstone"
            />
            <StatCard
              title="Average Class Attendance"
              value="91.6%"
              change="+1.5%"
              icon={CheckCircle2}
              color="emerald"
              subtitle="CS601 Web Dev Lab"
            />
            <StatCard
              title="Pending Leave Requests"
              value="2 Applications"
              icon={Clock}
              color="amber"
              subtitle="Awaiting Faculty Review"
            />
            <StatCard
              title="Upcoming Exams"
              value="Mid-Term 1"
              icon={Award}
              color="purple"
              subtitle="Commencing Sep 15"
            />
          </>
        )}

        {isStudent && (
          <>
            <StatCard
              title="Cumulative CGPA"
              value="8.84"
              change="Rank #4"
              icon={Award}
              color="indigo"
              subtitle="B.Tech Computer Science"
            />
            <StatCard
              title="Overall Attendance"
              value="88.5%"
              changeType="positive"
              icon={CheckCircle2}
              color="emerald"
              subtitle="No Shortage Flags"
            />
            <StatCard
              title="Semester Fee Status"
              value="Cleared"
              icon={Wallet}
              color="cyan"
              subtitle="Receipt REC-2026-08912"
            />
            <StatCard
              title="Job Applications"
              value="2 Drives"
              change="Shortlisted"
              icon={Briefcase}
              color="purple"
              subtitle="Google, Amazon AWS"
            />
          </>
        )}

        {(isPlacement || isFinance) && (
          <>
            <StatCard
              title="Active Placement Drives"
              value="18 Companies"
              icon={Briefcase}
              color="indigo"
              subtitle="Google, MS, Amazon, GS"
            />
            <StatCard
              title="Job Offers Conferred"
              value="142 Offers"
              change="+18%"
              icon={Award}
              color="emerald"
              subtitle="Avg Package: 12.8 LPA"
            />
            <StatCard
              title="Total Fee Collection"
              value="₹ 4.09 Cr"
              icon={Wallet}
              color="cyan"
              subtitle="92% Budget Target"
            />
            <StatCard
              title="Pending Dues"
              value="₹ 49.5 Lakh"
              changeType="negative"
              icon={AlertTriangle}
              color="rose"
              subtitle="48 Students Overdue"
            />
          </>
        )}
      </div>

      {/* Main Analytics Charts & Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart 1: Student Lifecycle Funnel Progression */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  Student Lifecycle Progression Funnel
                </h3>
                <p className="text-xs text-slate-400">Headcount distribution from Inquiries to Graduating Alumni</p>
              </div>
              <button
                onClick={() => setTab('lifecycle')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
              >
                Interactive Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics?.lifecycleFunnel || []}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="stage" stroke="#94a3b8" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                    {(analytics?.lifecycleFunnel || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Attendance Trends */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Monthly Academic Attendance Trend
                </h3>
                <p className="text-xs text-slate-400">Institutional average rate across all semesters (Target: &gt;75%)</p>
              </div>
              <Badge variant="success" size="sm">90.5% Avg</Badge>
            </div>

            <div className="h-56 sm:h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.attendanceMonthlyTrend || []}>
                  <defs>
                    <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis domain={[60, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`${value}%`, 'Attendance Rate']}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke="#10b981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAttendance)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Quick Action Sidebar, Notices & Department Distribution */}
        <div className="space-y-6">
          {/* Department Distribution Pie Chart */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              Department Enrollment
            </h3>
            <p className="text-xs text-slate-400 mb-4">Students distribution by branch</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.departmentDistribution || []}
                    dataKey="students"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {(analytics?.departmentDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              {(analytics?.departmentDistribution || []).map((dept, i) => (
                <div key={dept.name} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span className="text-slate-300 font-medium truncate">{dept.name}:</span>
                  <span className="text-slate-400 font-bold ml-auto">{dept.students}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Campus Notices Widget */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                Latest Circulars
              </h3>
              <button
                onClick={() => setTab('notices')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                All Bulletins <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  onClick={() => setTab('notices')}
                  className="p-3 rounded-2xl bg-slate-900/70 border border-white/5 hover:border-indigo-500/30 transition cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      {n.category}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(n.published_date).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{n.title}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Featured Student Registry Quick Table */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-400" />
              Recent Active Student Profiles
            </h3>
            <p className="text-xs text-slate-400">Quick snapshot of active candidate progress & CGPA records</p>
          </div>
          <button
            onClick={() => setTab('students')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10 transition flex items-center gap-1.5"
          >
            View Full Directory <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
              <tr>
                <th className="p-3">Student Name</th>
                <th className="p-3">Roll Number</th>
                <th className="p-3">Department</th>
                <th className="p-3">Semester</th>
                <th className="p-3">Lifecycle Stage</th>
                <th className="p-3 text-center">CGPA</th>
                <th className="p-3 text-center">Attendance</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.slice(0, 5).map((s) => (
                <tr key={s.id} className="hover:bg-white/5 transition">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={s.avatar}
                      alt={s.first_name}
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-white/10"
                    />
                    <div>
                      <p className="font-bold text-white">{s.first_name} {s.last_name}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[140px]">{s.email}</p>
                    </div>
                  </td>
                  <td className="p-3 font-mono font-semibold text-indigo-300">{s.roll_number}</td>
                  <td className="p-3 font-medium text-slate-200">{s.department_code}</td>
                  <td className="p-3 text-slate-300">Sem {s.current_semester}</td>
                  <td className="p-3">
                    <Badge variant={s.lifecycle_stage} size="sm">
                      {s.lifecycle_stage.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="p-3 text-center font-extrabold text-white">{s.cgpa?.toFixed(2)}</td>
                  <td className="p-3 text-center">
                    <span className={`font-bold ${s.attendance_rate < 75 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {s.attendance_rate}%
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        if (onSelectStudent) onSelectStudent(s);
                        setTab('students');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition"
                    >
                      360° Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
