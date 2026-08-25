import React, { useState, useEffect } from 'react';
import {
  GitMerge,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  GraduationCap,
  Briefcase,
  Award,
  FileCheck2,
  ChevronRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';

const LIFECYCLE_STAGES = [
  { id: 'inquiry', name: 'Inquiry & Counseling', desc: 'Application lead submission & counseling verification', icon: Clock, color: 'blue' },
  { id: 'admitted', name: 'Admission & Onboarding', desc: 'Document verification, roll no. allotment & fee installment 1', icon: ShieldCheck, color: 'indigo' },
  { id: 'active', name: 'Academic Progression', desc: 'Active semester coursework, lab classes, midterm evaluations', icon: GraduationCap, color: 'emerald' },
  { id: 'internship', name: 'Internship & Research', desc: 'Summer industrial training, capstone project & IEEE research papers', icon: Zap, color: 'purple' },
  { id: 'placement', name: 'Campus Placement Drives', desc: 'Corporate recruitment, online coding OA, technical interviews & offer rollouts', icon: Briefcase, color: 'indigo' },
  { id: 'tc_issued', name: 'Clearance & TC Issuance', desc: 'Library, lab, hostel no-dues settlement and official Transfer Certificate generation', icon: FileCheck2, color: 'rose' },
  { id: 'graduated', name: 'Graduation & Convocation', desc: 'Degree conferral, academic transcript release & Dean honor roll', icon: Award, color: 'teal' },
  { id: 'alumni', name: 'Alumni Network & Outcomes', desc: 'Lifelong mentorship, university alumni association & endowment support', icon: Sparkles, color: 'amber' }
];

export function Lifecycle({ setTab, onSelectStudent }) {
  const { user, isAdmin, isFaculty } = useAuth();
  const { success, error } = useNotification();

  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStage, setUpdatingStage] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await api.getStudents();
      if (res.data && res.data.length > 0) {
        setStudents(res.data);
        setSelectedStudent(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStage = async (nextStage) => {
    if (!selectedStudent) return;
    setUpdatingStage(true);
    try {
      const res = await api.updateStudentStage(selectedStudent.id, nextStage);
      if (res.success) {
        setSelectedStudent(res.data);
        setStudents(prev => prev.map(s => s.id === res.data.id ? res.data : s));
        
        // Trigger celebratory confetti
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });

        success(`Promoted ${selectedStudent.first_name} to "${nextStage.toUpperCase()}" stage!`);
      }
    } catch (err) {
      error(err.message || 'Failed to update student lifecycle stage');
    } finally {
      setUpdatingStage(false);
    }
  };

  const currentStageIndex = LIFECYCLE_STAGES.findIndex(
    s => s.id === (selectedStudent?.lifecycle_stage || 'active')
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <GitMerge className="w-3.5 h-3.5 text-indigo-400" />
                LIFECYCLE PIPELINE ENGINE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Student <span className="text-gradient">End-to-End Journey</span> Visualizer
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Track candidate milestones from initial campus admission, semester course progression, industrial internships, campus recruitment, to graduation and lifelong alumni engagement.
            </p>
          </div>

          {/* Student Selector Quick Dropdown */}
          <div className="flex items-center gap-3 bg-slate-900/90 p-2.5 rounded-2xl border border-white/10">
            <span className="text-xs text-slate-400 font-semibold pl-2">Select Student:</span>
            <select
              value={selectedStudent?.id || ''}
              onChange={(e) => {
                const s = students.find(item => item.id === e.target.value);
                if (s) setSelectedStudent(s);
              }}
              className="bg-slate-800 border border-white/10 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name} ({s.roll_number}) - {s.department_code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedStudent && (
        <>
          {/* Active Student Header Card */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={selectedStudent.avatar}
                alt={selectedStudent.first_name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/50 shadow-lg"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">
                    {selectedStudent.first_name} {selectedStudent.last_name}
                  </h2>
                  <Badge variant={selectedStudent.lifecycle_stage} size="md">
                    {selectedStudent.lifecycle_stage.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
                  <span className="font-mono text-indigo-300 font-semibold">{selectedStudent.roll_number}</span>
                  <span>•</span>
                  <span>Dept: <strong className="text-white">{selectedStudent.department_code}</strong></span>
                  <span>•</span>
                  <span>Batch: <strong className="text-white">{selectedStudent.batch_year}</strong></span>
                  <span>•</span>
                  <span>Current Semester: <strong className="text-white">Sem {selectedStudent.current_semester}</strong></span>
                </div>
              </div>
            </div>

            {/* Quick Metrics & Next Stage Promotion button */}
            <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 pt-4 lg:pt-0 border-white/5">
              <div className="text-right px-4">
                <span className="text-[11px] text-slate-400 block uppercase font-bold">Academic CGPA</span>
                <span className="text-xl font-black text-emerald-400">{selectedStudent.cgpa?.toFixed(2)}</span>
              </div>
              <div className="text-right px-4 border-l border-white/10">
                <span className="text-[11px] text-slate-400 block uppercase font-bold">Attendance</span>
                <span className="text-xl font-black text-indigo-300">{selectedStudent.attendance_rate}%</span>
              </div>

              {(isAdmin || isFaculty) && currentStageIndex < LIFECYCLE_STAGES.length - 1 && (
                <button
                  disabled={updatingStage}
                  onClick={() => handleAdvanceStage(LIFECYCLE_STAGES[currentStageIndex + 1].id)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-xs shadow-glow-brand transition flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Advance to {LIFECYCLE_STAGES[currentStageIndex + 1].name}</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Multi-Stage Roadmap Timeline */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Stage-by-Stage Milestone Progression
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {LIFECYCLE_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const isPassed = idx < currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                const isUpcoming = idx > currentStageIndex;

                return (
                  <div
                    key={stage.id}
                    className={`p-5 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between ${
                      isCurrent
                        ? 'glass-card border-indigo-500 bg-indigo-950/40 shadow-glow-brand scale-[1.02] ring-1 ring-indigo-500/50'
                        : isPassed
                        ? 'glass-card border-emerald-500/30 bg-slate-900/80 hover:border-emerald-500/50'
                        : 'glass-card border-white/5 bg-slate-950/60 opacity-60'
                    }`}
                  >
                    <div>
                      {/* Step Header */}
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isCurrent
                            ? 'bg-indigo-500 text-white'
                            : isPassed
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          STAGE {idx + 1}
                        </span>

                        <div className={`p-2 rounded-xl ${
                          isCurrent
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                            : isPassed
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-slate-800 text-slate-500'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-white mb-1.5 flex items-center gap-1.5">
                        {stage.name}
                        {isPassed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed mb-4">
                        {stage.desc}
                      </p>
                    </div>

                    {/* Status Badge & Action */}
                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                      <span className={`font-semibold ${
                        isCurrent
                          ? 'text-indigo-400 animate-pulse'
                          : isPassed
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }`}>
                        {isCurrent ? '● Active Stage' : isPassed ? '✓ Completed' : 'Pending'}
                      </span>

                      {(isAdmin || isFaculty) && !isCurrent && (
                        <button
                          onClick={() => handleAdvanceStage(stage.id)}
                          className="text-[11px] text-indigo-400 hover:text-white font-medium underline underline-offset-2 transition"
                        >
                          Set as Current
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Student Portfolio & Milestones Drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Academic & Career Achievements */}
            <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Lifecycle Milestones & Accolades
              </h3>

              <div className="space-y-3">
                {selectedStudent.achievements?.map((ach, i) => (
                  <div key={i} className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/80 border border-white/5">
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{ach}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Verified by Academic Registrar & Dean Office</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Verified Skill Badges</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedStudent.skills?.map((skill, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-slate-800 border border-white/10 text-xs font-semibold text-slate-200">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 1 Col: Quick Nav Shortcuts for this Student */}
            <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-400" />
                Student Action Desk
              </h3>
              <p className="text-xs text-slate-400">Quickly jump to records for {selectedStudent.first_name}</p>

              <div className="space-y-2">
                <button
                  onClick={() => setTab('examinations')}
                  className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 flex items-center justify-between text-xs font-bold text-slate-200 transition"
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-indigo-400" /> Official Grade Card
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  onClick={() => setTab('fees')}
                  className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 flex items-center justify-between text-xs font-bold text-slate-200 transition"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Fee Receipts & Dues
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  onClick={() => setTab('documents')}
                  className="w-full p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 flex items-center justify-between text-xs font-bold text-slate-200 transition"
                >
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-amber-400" /> Issue Transfer Certificate (TC)
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
