import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Building,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  Sparkles,
  Users,
  Award,
  DollarSign,
  TrendingUp
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export function Placements() {
  const { user, isAdmin, isPlacement, isStudent } = useAuth();
  const { success, error } = useNotification();

  const [activeTab, setActiveTab] = useState('drives'); // 'drives' | 'applications' | 'create'
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isNewDriveOpen, setIsNewDriveOpen] = useState(false);
  const [magicDrive, setMagicDrive] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);

  // New Drive Form
  const [newDrive, setNewDrive] = useState({
    company_name: '',
    job_title: 'Software Engineer',
    job_type: 'Full-time',
    package_ctc: '15.0 LPA',
    package_value: 15.0,
    min_cgpa: 7.5,
    max_backlogs: 0,
    eligible_departments: ['CSE', 'AI_DS', 'ECE'],
    drive_date: '2026-09-30',
    deadline: '2026-09-20',
    location: 'Bengaluru / Hybrid',
    description: 'Core product engineering & software development opportunity.',
    apply_link: ''
  });

  useEffect(() => {
    loadPlacements();
  }, [user]);

  const loadPlacements = async () => {
    setLoading(true);
    try {
      const [drvRes, appRes, statsRes] = await Promise.all([
        api.getPlacementDrives({ student_id: user?.student_id || 'stu-1' }),
        api.getPlacementApplications(),
        api.getPlacementStats()
      ]);

      if (drvRes.data) setDrives(drvRes.data);
      if (appRes.data) setApplications(appRes.data);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateApply = async (drive) => {
    try {
      const res = await api.getStudentById(user?.student_id || 'stu-1');
      if (res.success) {
        setStudentProfile(res.data);
        setMagicDrive(drive);
      }
    } catch (err) {
      error("Could not fetch profile details for magic apply.");
    }
  };

  const confirmMagicApply = async () => {
    if (!magicDrive) return;
    try {
      const res = await api.applyForDrive(magicDrive.id, user?.student_id || 'stu-1');
      if (res.success) {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
        success(`Applied successfully to ${magicDrive.company_name}!`);
        setMagicDrive(null);
        loadPlacements();
      }
    } catch (err) {
      error(err.message || 'Application failed');
    }
  };

  const handleUpdateStage = async (appId, stage, company) => {
    try {
      const payload = {
        stage,
        package_offered: stage === 'Offered' ? '18.0 LPA' : undefined
      };
      const res = await api.updateApplicationStage(appId, payload);
      if (res.success) {
        if (stage === 'Offered') {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
          success(`Congratulations! Candidate conferred Offer Letter from ${company}!`);
        } else if (stage === 'Rejected') {
          success(`Candidate rejected with remarks.`);
        } else {
          success(`Candidate stage advanced to "${stage}"`);
        }
        loadPlacements();
      }
    } catch (err) {
      error(err.message || 'Failed to update application stage');
    }
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createPlacementDrive(newDrive);
      if (res.success) {
        success(`Placement drive published for ${newDrive.company_name}!`);
        setIsNewDriveOpen(false);
        loadPlacements();
      }
    } catch (err) {
      error(err.message || 'Failed to create placement drive');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
              CORPORATE TRAINING & PLACEMENT HUB
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Campus Placements & <span className="text-gradient">Career Drives</span>
          </h1>
          <p className="text-sm text-slate-400">
            Tier-1 corporate recruitment drives, eligibility filters, online assessment trackers and candidate offer issuance.
          </p>
        </div>

        {(isAdmin || isPlacement) && (
          <button
            onClick={() => setIsNewDriveOpen(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Placement Drive</span>
          </button>
        )}
      </div>

      {/* Analytics Banner */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-white/5 shadow-md flex flex-col">
            <span className="text-slate-400 text-xs font-semibold mb-1">Total Placed</span>
            <span className="text-3xl font-black text-emerald-400">{stats.totalPlaced}</span>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-white/5 shadow-md flex flex-col">
            <span className="text-slate-400 text-xs font-semibold mb-1">Active Drives</span>
            <span className="text-3xl font-black text-indigo-300">{stats.activeDrives}</span>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-white/5 shadow-md flex flex-col">
            <span className="text-slate-400 text-xs font-semibold mb-1">Highest Package</span>
            <span className="text-3xl font-black text-white">{stats.highestPackage} LPA</span>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-white/5 shadow-md flex flex-col">
            <span className="text-slate-400 text-xs font-semibold mb-1">Avg Package</span>
            <span className="text-3xl font-black text-white">{stats.averagePackage} LPA</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-900/90 border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('drives')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'drives'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Active Job & Internship Drives ({drives.length})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'applications'
              ? 'bg-brand-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Recruitment Pipeline ({applications.length})
        </button>
      </div>

      {/* Tab 1: Drives Catalog */}
      {activeTab === 'drives' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drives.map((drive) => {
            const hasApplied = drive.applied;
            const isEligible = drive.is_eligible !== false;

            return (
              <div
                key={drive.id}
                className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 shadow-xl flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition"
              >
                <div>
                  {/* Top company & package header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={drive.company_logo}
                        alt={drive.company_name}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/10 shadow-md"
                      />
                      <div>
                        <h3 className="text-lg font-black text-white">{drive.company_name}</h3>
                        <p className="text-xs font-semibold text-indigo-300">{drive.job_title}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/30">
                        {drive.package_ctc}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1 uppercase font-bold">{drive.job_type}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 mt-2">
                    {drive.description}
                  </p>

                  {/* Requirements Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 p-3 rounded-2xl bg-slate-900/70 border border-white/5 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Min CGPA:</span>
                      <strong className="text-white font-bold">{drive.min_cgpa}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Max Backlogs:</span>
                      <strong className="text-white font-bold">{drive.max_backlogs}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Drive Date:</span>
                      <strong className="text-white font-bold">{drive.drive_date}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {drive.eligible_departments?.map((dept, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-semibold text-slate-300 border border-white/5">
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Apply / Status Footer */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-slate-400">Deadline: </span>
                    <strong className="text-slate-200">{drive.deadline}</strong>
                  </div>

                  {hasApplied ? (
                    <span className="px-4 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                      Stage: {drive.application_stage || 'Applied'}
                    </span>
                  ) : isEligible ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleInitiateApply(drive)}
                        className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center gap-1.5"
                      >
                        Apply via Campus Email <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {drive.apply_link && (
                        <a
                          href={drive.apply_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30 font-bold text-xs transition flex items-center gap-1.5"
                        >
                          External Link
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-semibold">
                      CGPA &lt; {drive.min_cgpa} Required
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Applications Recruitment Pipeline */}
      {activeTab === 'applications' && (
        <div className="glass-card rounded-3xl border border-white/10 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px] border-b border-white/10">
                <tr>
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Company & Role</th>
                  <th className="p-4 text-center">CGPA</th>
                  <th className="p-4 text-center">Current Stage</th>
                  <th className="p-4">Remarks</th>
                  {(isAdmin || isPlacement) && <th className="p-4 text-right">Advance Stage</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {applications.map((app) => {
                  const isOffered = app.stage === 'Offered';

                  return (
                    <tr key={app.id} className="hover:bg-white/5 transition">
                      <td className="p-4">
                        <p className="font-bold text-white">{app.student_name}</p>
                        <p className="text-[11px] font-mono text-indigo-300">{app.roll_number} • {app.department}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-slate-200">{app.company_name}</p>
                        <p className="text-[11px] text-slate-400">{app.job_title}</p>
                      </td>
                      <td className="p-4 text-center font-black text-white">{app.cgpa}</td>
                      <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                          isOffered
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
                            : app.stage === 'Rejected'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30'
                        }`}>
                          {app.stage}
                        </span>
                      </td>
                      <td className="p-4 text-xs max-w-xs">
                        {app.stage === 'Rejected' ? (
                          <div className="flex items-start gap-1.5 text-rose-400 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{app.remarks || 'No specific reason provided'}</span>
                          </div>
                        ) : (
                          <span className="text-slate-300">{app.remarks || 'Under review'}</span>
                        )}
                      </td>
                      {(isAdmin || isPlacement) && (
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            {app.stage !== 'Interview Round' && app.stage !== 'Offered' && app.stage !== 'Rejected' && (
                              <button
                                onClick={() => handleUpdateStage(app.id, 'Interview Round', app.company_name)}
                                className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-500/25"
                              >
                                Interview
                              </button>
                            )}
                            {app.stage !== 'Offered' && app.stage !== 'Rejected' && (
                              <button
                                onClick={() => handleUpdateStage(app.id, 'Offered', app.company_name)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black hover:bg-emerald-500/30"
                              >
                                Offer
                              </button>
                            )}
                            {app.stage !== 'Rejected' && (
                              <button
                                onClick={() => {
                                  const reason = prompt("Enter reason for rejection:");
                                  if (reason !== null) {
                                    api.updateApplicationStage(app.id, { stage: 'Rejected', remarks: reason }).then(() => loadPlacements());
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/25"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Publish Drive Modal */}
      <Modal
        isOpen={isNewDriveOpen}
        onClose={() => setIsNewDriveOpen(false)}
        title="Publish Campus Recruitment Drive"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateDrive} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={newDrive.company_name}
                onChange={(e) => setNewDrive({ ...newDrive, company_name: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. Nvidia Corporation"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Job Designation</label>
              <input
                type="text"
                required
                value={newDrive.job_title}
                onChange={(e) => setNewDrive({ ...newDrive, job_title: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CTC Package</label>
              <input
                type="text"
                required
                value={newDrive.package_ctc}
                onChange={(e) => setNewDrive({ ...newDrive, package_ctc: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. 20.0 LPA"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum CGPA</label>
              <input
                type="number"
                step="0.1"
                required
                value={newDrive.min_cgpa}
                onChange={(e) => setNewDrive({ ...newDrive, min_cgpa: parseFloat(e.target.value) })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Application Deadline</label>
              <input
                type="date"
                required
                value={newDrive.deadline}
                onChange={(e) => setNewDrive({ ...newDrive, deadline: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Job Description & Tech Stack</label>
            <textarea
              rows="3"
              required
              value={newDrive.description}
              onChange={(e) => setNewDrive({ ...newDrive, description: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">External Application Link (Optional)</label>
            <input
              type="url"
              value={newDrive.apply_link}
              onChange={(e) => setNewDrive({ ...newDrive, apply_link: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="e.g. https://careers.company.com/..."
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition"
          >
            Publish Drive to Student Portal
          </button>
        </form>
      </Modal>

      {/* 1-Click Magic Apply Modal */}
      {magicDrive && studentProfile && (
        <Modal
          isOpen={!!magicDrive}
          onClose={() => setMagicDrive(null)}
          title={`1-Click Application: ${magicDrive.company_name}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 mb-4">
              <h4 className="text-xs font-bold text-indigo-300 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Auto-Filled via Campus Profile
              </h4>
              <p className="text-[11px] text-slate-300">
                Your details have been automatically fetched from your campus registry. Please review your dossier before confirming the application.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Full Name</span>
                <span className="font-bold text-white">{studentProfile.first_name} {studentProfile.last_name}</span>
              </div>
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Email (Campus ID)</span>
                <span className="font-bold text-white">{studentProfile.email}</span>
              </div>
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Roll Number</span>
                <span className="font-bold text-indigo-300 font-mono">{studentProfile.roll_number}</span>
              </div>
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Date of Birth</span>
                <span className="font-bold text-white">{studentProfile.date_of_birth}</span>
              </div>
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Branch</span>
                <span className="font-bold text-white">{studentProfile.department_code}</span>
              </div>
              <div className="glass-card p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 block mb-1">Current CGPA</span>
                <span className="font-black text-emerald-400">{studentProfile.cgpa?.toFixed(2)}</span>
              </div>
            </div>

            <div className="glass-card p-3 rounded-xl border border-white/5 text-xs">
              <span className="text-slate-400 block mb-1">Verified Skills & Certifications</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {(studentProfile.skills || []).map((skill, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-slate-800 border border-white/10 text-slate-300">{skill}</span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex gap-3">
              <button
                onClick={() => setMagicDrive(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmMagicApply}
                className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm & Submit Application
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
