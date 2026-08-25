import React, { useState, useEffect } from 'react';
import {
  User,
  Award,
  Briefcase,
  Code,
  FileCheck2,
  GraduationCap,
  Globe,
  Share2,
  ExternalLink,
  Copy,
  CheckCircle2,
  Sparkles,
  Trophy,
  Star
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const LinkedinIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

export function LinkedInProfile() {
  const { user } = useAuth();
  const { success } = useNotification();
  const [student, setStudent] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [linkedInUrl, setLinkedInUrl] = useState('');

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [stuRes, actRes] = await Promise.all([
        api.getStudents({ stage: 'ALL' }),
        api.getActivities({ student_id: user?.student_id || '' })
      ]);

      // Find logged-in student's record
      const me = stuRes.data?.find(s =>
        s.id === user?.student_id || s._id === user?.student_id || s.roll_number === user?.roll_number
      ) || stuRes.data?.[0];
      setStudent(me || null);

      if (actRes.data) setActivities(actRes.data.slice(0, 8));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const buildSharePost = (stu, acts) => {
    const skills = (stu?.skills || []).slice(0, 5).join(', ');
    const certs = (stu?.certifications || []).slice(0, 3).join(', ');
    const wonActs = acts.filter(a => a.status === 'Won').map(a => `🏆 ${a.title}`).join('\n');

    return [
      `👋 Hi LinkedIn! I'm ${stu?.first_name} ${stu?.last_name},`,
      `a ${stu?.current_year ? 'Year ' + stu.current_year : ''} ${stu?.department_code || ''} student at NEXORA University.\n`,
      stu?.cgpa ? `\n📊 CGPA: ${stu.cgpa}/10` : '',
      skills ? `\n💡 Skills: ${skills}` : '',
      certs ? `\n🎖️ Certifications: ${certs}` : '',
      wonActs ? `\n\n🎉 Recent Achievements:\n${wonActs}` : '',
      `\n\n#StudentLife #NEXORA #${stu?.department_code || 'Engineering'} #OpenToWork`
    ].join('');
  };

  const handleShareProfile = () => {
    if (!student) return;
    const text = buildSharePost(student, activities);
    const url = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleAddEducation = () => {
    if (!student) return;
    const params = new URLSearchParams({
      startTask: 'EDUCATION',
      school: 'NEXORA University',
      degree: student.department_code || 'B.Tech',
      fieldOfStudy: student.department_code || 'Computer Science',
      startYear: student.batch_year?.split('-')[0] || '2022',
      endYear: student.batch_year?.split('-')[1] || '2026',
    });
    window.open(`https://www.linkedin.com/profile/add?${params.toString()}`, '_blank');
  };

  const handleCopyProfileLink = () => {
    const profileUrl = `https://nexora.edu.in/profile/${student?.roll_number || user?.student_id}`;
    navigator.clipboard.writeText(profileUrl).then(() => {
      setCopied(true);
      success('Profile link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="text-center py-24 text-slate-400">
        <Sparkles className="w-8 h-8 mx-auto animate-spin mb-3" />
        <p className="text-sm font-semibold">Building your LinkedIn profile...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-24 text-slate-500">
        <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Student profile not found.</p>
      </div>
    );
  }

  const wonCount = activities.filter(a => a.status === 'Won').length;
  const certCount = (student.certifications || []).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl mx-auto">

      {/* Header */}
      <div className="glass-card rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        {/* Cover Banner */}
        <div className="h-28 bg-gradient-to-r from-[#0077b5] via-indigo-600 to-violet-600 relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white to-transparent" />
          <div className="absolute top-3 right-4 flex gap-2">
            <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/20 text-white border border-white/30 flex items-center gap-1">
              <LinkedinIcon className="w-3 h-3" /> LinkedIn Ready
            </span>
          </div>
        </div>

        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 mb-5">
            <img
              src={student.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.roll_number}`}
              alt={student.first_name}
              className="w-20 h-20 rounded-2xl ring-4 ring-slate-950 border-2 border-[#0077b5]/50 shadow-xl bg-slate-800"
            />
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={handleShareProfile}
                className="px-4 py-2 rounded-xl bg-[#0077b5] hover:bg-[#005f9e] text-white font-black text-xs transition flex items-center gap-1.5 shadow-lg"
              >
                <LinkedinIcon className="w-3.5 h-3.5" />
                Share Profile Post
              </button>
              <button
                onClick={handleAddEducation}
                className="px-4 py-2 rounded-xl bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#5faadc] border border-[#0077b5]/30 font-black text-xs transition flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Add Education to LinkedIn
              </button>
              <button
                onClick={handleCopyProfileLink}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-xs transition flex items-center gap-1.5 border border-white/10"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy Profile Link'}
              </button>
            </div>
          </div>

          <h2 className="text-2xl font-black text-white">{student.first_name} {student.last_name}</h2>
          <p className="text-sm text-[#5faadc] font-bold mt-0.5">{student.department_code} Engineer · NEXORA University · Batch {student.batch_year}</p>
          <p className="text-xs text-slate-400 mt-1">{student.roll_number} · {student.section || 'Section A'} · Year {student.current_year}</p>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: 'CGPA', value: student.cgpa?.toFixed(1) || 'N/A', color: 'text-emerald-400' },
              { label: 'Achievements', value: wonCount, color: 'text-amber-400' },
              { label: 'Certifications', value: certCount, color: 'text-indigo-400' },
              { label: 'Attendance', value: `${student.attendance_rate || 85}%`, color: 'text-violet-400' },
            ].map(stat => (
              <div key={stat.label} className="glass-card p-3 rounded-2xl border border-white/5 text-center">
                <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skills */}
        <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-black text-white">Skills</h3>
          </div>
          {(student.skills || []).length === 0 ? (
            <p className="text-xs text-slate-500">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(student.skills || []).map((skill, i) => (
                <span key={i} className="px-3 py-1 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Certifications */}
        <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-black text-white">Certifications</h3>
          </div>
          {(student.certifications || []).length === 0 ? (
            <p className="text-xs text-slate-500">No certifications added yet.</p>
          ) : (
            <div className="space-y-2">
              {(student.certifications || []).map((cert, i) => {
                const params = new URLSearchParams({
                  startTask: 'CERTIFICATION_NAME',
                  name: cert,
                  organizationName: 'NEXORA University',
                  issueYear: new Date().getFullYear(),
                  certUrl: 'https://nexora.edu.in/verify',
                });
                return (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/70 border border-white/5">
                    <div className="flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-xs font-semibold text-white">{cert}</span>
                    </div>
                    <a
                      href={`https://www.linkedin.com/profile/add?${params.toString()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-[#0077b5]/20 text-[#5faadc] border border-[#0077b5]/30 text-[10px] font-black hover:bg-[#0077b5]/30 transition flex items-center gap-1"
                    >
                      <LinkedinIcon className="w-3 h-3" /> Add
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Extracurricular Highlights */}
        <div className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-black text-white">Extracurricular Highlights</h3>
          </div>
          {activities.length === 0 ? (
            <p className="text-xs text-slate-500">No activities logged yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activities.map((act) => {
                const shareText = `🏆 ${act.title}${act.achievement ? '\n✅ ' + act.achievement : ''}\n\n#StudentLife #${(act.category || '').replace(/\s/g, '')} #NEXORA`;
                const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`;
                return (
                  <div key={act.id || act._id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 transition">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{act.title}</p>
                      <p className="text-[11px] text-slate-400">{act.category} · <span className={act.status === 'Won' ? 'text-emerald-400' : 'text-slate-400'}>{act.status}</span></p>
                      {act.achievement && <p className="text-[11px] text-amber-400 font-semibold">{act.achievement}</p>}
                    </div>
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-3 px-2.5 py-1.5 rounded-xl bg-[#0077b5]/20 text-[#5faadc] border border-[#0077b5]/30 text-[10px] font-black hover:bg-[#0077b5]/30 transition flex items-center gap-1 shrink-0"
                    >
                      <Share2 className="w-3 h-3" /> Share
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* LinkedIn Profile URL input */}
      <div className="glass-card p-5 rounded-3xl border border-[#0077b5]/30 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <LinkedinIcon className="w-4 h-4 text-[#5faadc]" />
          <h3 className="text-sm font-black text-white">Your LinkedIn Profile URL</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="url"
            value={linkedInUrl}
            onChange={e => setLinkedInUrl(e.target.value)}
            placeholder="https://linkedin.com/in/your-name"
            className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#0077b5]/50 outline-none"
          />
          {linkedInUrl && (
            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[#0077b5] hover:bg-[#005f9e] text-white text-xs font-black transition flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" /> Open
            </a>
          )}
        </div>
        <p className="text-[10px] text-slate-500 mt-2">Save your LinkedIn URL to display it on your campus profile (sync with settings).</p>
      </div>
    </div>
  );
}
