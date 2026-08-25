import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Music,
  Code,
  Presentation,
  Briefcase,
  Palette,
  Heart,
  Users,
  Mic2,
  Dumbbell,
  Plus,
  Award,
  TrendingUp,
  Sparkles,
  Calendar,
  CheckCircle2,
  Share2,
  ExternalLink,
  Linkedin
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Modal } from '../components/common/Modal';

const CATEGORIES = [
  { id: 'Sports', label: 'Sports', icon: Dumbbell, color: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/15', text: 'text-orange-300', border: 'border-orange-500/30' },
  { id: 'Dance', label: 'Dance', icon: Music, color: 'from-pink-500 to-rose-500', bg: 'bg-pink-500/15', text: 'text-pink-300', border: 'border-pink-500/30' },
  { id: 'Webinars', label: 'Webinars', icon: Mic2, color: 'from-cyan-500 to-sky-500', bg: 'bg-cyan-500/15', text: 'text-cyan-300', border: 'border-cyan-500/30' },
  { id: 'Hackathons', label: 'Hackathons', icon: Code, color: 'from-violet-500 to-purple-500', bg: 'bg-violet-500/15', text: 'text-violet-300', border: 'border-violet-500/30' },
  { id: 'Presentations', label: 'Presentations', icon: Presentation, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-500/15', text: 'text-blue-300', border: 'border-blue-500/30' },
  { id: 'Internships', label: 'Internships', icon: Briefcase, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/30' },
  { id: 'Poster Design', label: 'Poster Design', icon: Palette, color: 'from-fuchsia-500 to-pink-500', bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-300', border: 'border-fuchsia-500/30' },
  { id: 'Volunteering', label: 'Volunteering', icon: Heart, color: 'from-red-500 to-rose-500', bg: 'bg-red-500/15', text: 'text-red-300', border: 'border-red-500/30' },
  { id: 'Music', label: 'Music', icon: Music, color: 'from-amber-500 to-yellow-500', bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/30' },
  { id: 'Coding', label: 'Coding', icon: Code, color: 'from-green-500 to-emerald-500', bg: 'bg-green-500/15', text: 'text-green-300', border: 'border-green-500/30' },
];

// These categories support LinkedIn "Add to Profile" certification deep link
const CERTIFICATION_CATEGORIES = ['Hackathons', 'Webinars', 'Presentations', 'Internships', 'Coding'];

const STATUS_COLORS = {
  'Registered': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  'Participated': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Won': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Completed': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  'Ongoing': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

function buildLinkedInShareUrl(act) {
  const text = [
    '🎓 Excited to share my achievement!\n\n',
    `🏆 ${act.title}`,
    act.achievement ? `\n✅ ${act.achievement}` : '',
    act.description ? `\n\n${act.description}` : '',
    `\n\n📅 ${act.event_date || 'Recently'}`,
    '\n🏫 Logged via NEXORA SLMS | Campus Activity Record',
    `\n\n#StudentLife #Achievement #${(act.category || '').replace(/\s/g, '')} #NexoraERP`
  ].join('');
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
}

function buildLinkedInCertUrl(act, certLink) {
  const year = act.event_date ? act.event_date.split('-')[0] : new Date().getFullYear();
  const month = act.event_date ? parseInt(act.event_date.split('-')[1], 10) : new Date().getMonth() + 1;
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: act.title || '',
    organizationName: 'NEXORA University',
    issueYear: year,
    issueMonth: month,
    certUrl: certLink || 'https://nexora.edu.in',
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function LinkedInShareModal({ act, onClose }) {
  const isCertCategory = CERTIFICATION_CATEGORIES.includes(act.category);
  const shareUrl = buildLinkedInShareUrl(act);
  const certUrl = buildLinkedInCertUrl(act, act.certificate_link);
  const previewText = `🎓 Excited to share my achievement!\n\n🏆 ${act.title}${act.achievement ? '\n✅ ' + act.achievement : ''}${act.description ? '\n\n' + act.description : ''}\n\n📅 ${act.event_date || 'Recently'}\n🏫 Logged via NEXORA SLMS\n\n#StudentLife #Achievement #${(act.category || '').replace(/\s/g, '')} #NexoraERP`;

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#0077b5]/10 border border-[#0077b5]/30">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#0077b5] flex items-center justify-center shrink-0">
            <Linkedin className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-black text-white">{act.student_name}</p>
            <p className="text-[11px] text-slate-400">{act.roll_number} • {act.department_code}</p>
          </div>
        </div>
        <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/60 rounded-xl p-3 max-h-40 overflow-y-auto custom-scrollbar">
          {previewText}
        </div>
      </div>

      <div className="space-y-2.5">
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 rounded-2xl bg-[#0077b5] hover:bg-[#005f9e] text-white font-black text-sm transition flex items-center justify-center gap-2 shadow-lg"
        >
          <Share2 className="w-4 h-4" />
          Share as LinkedIn Post
        </a>

        {isCertCategory && (
          <a
            href={certUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-2xl bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#5faadc] border border-[#0077b5]/30 font-black text-sm transition flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Add to LinkedIn Profile (Certification)
          </a>
        )}
      </div>

      <p className="text-[10px] text-slate-500 text-center leading-relaxed">
        LinkedIn opens in a new tab with pre-filled content. Review before posting.
        {isCertCategory && ' "Add to Profile" is best for Hackathons, Internships & course certifications.'}
      </p>

      <button
        onClick={onClose}
        className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
      >
        Close
      </button>
    </div>
  );
}

export function Activities() {
  const { user, isAdmin } = useAuth();
  const { success, error } = useNotification();

  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [linkedInAct, setLinkedInAct] = useState(null);

  const [newActivity, setNewActivity] = useState({
    student_name: '',
    roll_number: '',
    department_code: 'CSE',
    category: 'Hackathons',
    title: '',
    description: '',
    event_date: '',
    achievement: '',
    status: 'Registered',
    certificate_link: ''
  });

  useEffect(() => {
    loadData();
  }, [filterCategory]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCategory !== 'ALL') params.category = filterCategory;
      const [actRes, statsRes] = await Promise.all([
        api.getActivities(params),
        api.getActivityStats()
      ]);
      if (actRes.data) setActivities(actRes.data);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createActivity(newActivity);
      if (res.success) {
        const added = { ...newActivity, id: res.data?.id || res.data?._id };
        success('Activity logged! Share it on LinkedIn?');
        setIsAddOpen(false);
        setLinkedInAct(added);
        setNewActivity({ student_name: '', roll_number: '', department_code: 'CSE', category: 'Hackathons', title: '', description: '', event_date: '', achievement: '', status: 'Registered', certificate_link: '' });
        loadData();
      }
    } catch (err) {
      error(err.message || 'Failed to add activity');
    }
  };

  const getCategoryMeta = (catId) => CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-violet-400" />
              BEYOND THE CLASSROOM
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0077b5]/20 text-[#5faadc] border border-[#0077b5]/30 uppercase tracking-wider flex items-center gap-1.5">
              <Linkedin className="w-3 h-3" />
              LinkedIn Ready
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Extracurricular <span className="text-gradient">Activities Hub</span>
          </h1>
          <p className="text-sm text-slate-400">
            Track students in Sports, Hackathons, Dance, Volunteering and more. Share achievements directly to LinkedIn.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Log Student Activity
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="glass-card p-4 rounded-2xl border border-white/5 shadow-md flex flex-col items-center text-center">
            <TrendingUp className="w-5 h-5 text-indigo-400 mb-1" />
            <span className="text-2xl font-black text-white">{stats.total}</span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Total Activities</span>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-white/5 shadow-md flex flex-col items-center text-center">
            <Users className="w-5 h-5 text-emerald-400 mb-1" />
            <span className="text-2xl font-black text-emerald-400">{stats.uniqueStudents}</span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Active Students</span>
          </div>
          {CATEGORIES.slice(0, 4).map(cat => {
            const Icon = cat.icon;
            return (
              <div key={cat.id} className={`glass-card p-4 rounded-2xl border ${cat.border} shadow-md flex flex-col items-center text-center`}>
                <Icon className={`w-5 h-5 ${cat.text} mb-1`} />
                <span className="text-2xl font-black text-white">{stats.stats[cat.id] || 0}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">{cat.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterCategory('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
            filterCategory === 'ALL'
              ? 'bg-brand-600 text-white border-brand-500 shadow-md'
              : 'bg-slate-900/80 text-slate-400 border-white/10 hover:text-white hover:border-white/20'
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${
                filterCategory === cat.id
                  ? `${cat.bg} ${cat.text} ${cat.border} shadow-md`
                  : 'bg-slate-900/80 text-slate-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Activities Grid */}
      {loading ? (
        <div className="text-center py-20 text-slate-400">
          <Sparkles className="w-8 h-8 mx-auto animate-spin mb-3" />
          <p className="text-sm font-semibold">Loading activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold">No activities found for this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activities.map((act) => {
            const catMeta = getCategoryMeta(act.category);
            const CatIcon = catMeta.icon;
            const isCert = CERTIFICATION_CATEGORIES.includes(act.category);

            return (
              <div
                key={act.id || act._id}
                className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl hover:border-indigo-500/30 transition-all duration-300 hover:shadow-2xl group flex flex-col"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className={`flex items-center gap-2 px-2.5 py-1 rounded-lg ${catMeta.bg} ${catMeta.text} border ${catMeta.border}`}>
                    <CatIcon className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-bold uppercase">{act.category}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${STATUS_COLORS[act.status] || STATUS_COLORS['Registered']}`}>
                    {act.status}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-base font-black text-white mb-1 group-hover:text-indigo-300 transition">{act.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">{act.description}</p>

                {/* Student Info */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/70 border border-white/5 mb-3">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${act.roll_number || act.student_name}`}
                    alt={act.student_name}
                    className="w-9 h-9 rounded-full ring-2 ring-white/10"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">{act.student_name}</p>
                    <p className="text-[11px] text-indigo-300 font-mono">{act.roll_number} • {act.department_code}</p>
                  </div>
                </div>

                {/* Achievement & Date */}
                <div className="flex items-center justify-between text-xs mb-4 flex-1">
                  {act.achievement && (
                    <div className="flex items-center gap-1.5 text-amber-400">
                      <Award className="w-3.5 h-3.5" />
                      <span className="font-bold">{act.achievement}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-slate-500 ml-auto">
                    <Calendar className="w-3 h-3" />
                    <span className="text-[11px]">{act.event_date}</span>
                  </div>
                </div>

                {/* LinkedIn Share Buttons */}
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <button
                    onClick={() => setLinkedInAct(act)}
                    className="flex-1 py-2 rounded-xl bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#5faadc] border border-[#0077b5]/20 text-[11px] font-black transition flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share Post
                  </button>
                  {isCert && (
                    <a
                      href={buildLinkedInCertUrl(act, act.certificate_link)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 rounded-xl bg-[#0077b5] hover:bg-[#005f9e] text-white text-[11px] font-black transition flex items-center justify-center gap-1.5"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                      Add to Profile
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Activity Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Log Student Extracurricular Activity"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAddActivity} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Student Name *</label>
              <input type="text" required value={newActivity.student_name}
                onChange={(e) => setNewActivity({ ...newActivity, student_name: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. Aarav Mehta" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number *</label>
              <input type="text" required value={newActivity.roll_number}
                onChange={(e) => setNewActivity({ ...newActivity, roll_number: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. 2024CSE001" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
              <select value={newActivity.department_code}
                onChange={(e) => setNewActivity({ ...newActivity, department_code: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white">
                {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AI_DS', 'IT'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Activity Category *</label>
              <select value={newActivity.category}
                onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white">
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Activity Title *</label>
            <input type="text" required value={newActivity.title}
              onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="e.g. Smart India Hackathon 2026" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea rows="2" value={newActivity.description}
              onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="Brief description of the activity..."></textarea>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Date</label>
              <input type="date" value={newActivity.event_date}
                onChange={(e) => setNewActivity({ ...newActivity, event_date: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Achievement</label>
              <input type="text" value={newActivity.achievement}
                onChange={(e) => setNewActivity({ ...newActivity, achievement: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. Winner" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
              <select value={newActivity.status}
                onChange={(e) => setNewActivity({ ...newActivity, status: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white">
                <option value="Registered">Registered</option>
                <option value="Participated">Participated</option>
                <option value="Won">Won</option>
                <option value="Completed">Completed</option>
                <option value="Ongoing">Ongoing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Certificate / Achievement URL (for LinkedIn)</label>
            <input type="url" value={newActivity.certificate_link}
              onChange={(e) => setNewActivity({ ...newActivity, certificate_link: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="https://drive.google.com/... or certificate URL" />
            <p className="text-[10px] text-slate-500 mt-1">Optional — enables the "Add to LinkedIn Profile" button on the activity card.</p>
          </div>

          <button type="submit"
            className="w-full py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Log Activity & Share on LinkedIn
          </button>
        </form>
      </Modal>

      {/* LinkedIn Share Modal */}
      <Modal
        isOpen={!!linkedInAct}
        onClose={() => setLinkedInAct(null)}
        title="Share on LinkedIn"
        maxWidth="max-w-md"
      >
        {linkedInAct && (
          <LinkedInShareModal act={linkedInAct} onClose={() => setLinkedInAct(null)} />
        )}
      </Modal>
    </div>
  );
}
