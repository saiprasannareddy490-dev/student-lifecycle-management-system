import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Heart,
  Calendar,
  User,
  Sparkles,
  AlertTriangle,
  Send,
  Filter
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export function Notices() {
  const { user, isAdmin, isFaculty } = useAuth();
  const { success, error } = useNotification();

  const [notices, setNotices] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // New Notice Modal
  const [isNewNoticeOpen, setIsNewNoticeOpen] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: '',
    category: 'Academic',
    priority: 'normal',
    target_role: 'all',
    content: ''
  });

  useEffect(() => {
    loadNotices();
  }, [categoryFilter, priorityFilter]);

  const loadNotices = async () => {
    setLoading(true);
    try {
      const res = await api.getNotices({
        category: categoryFilter,
        priority: priorityFilter
      });
      if (res.data) setNotices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (noticeId) => {
    try {
      const res = await api.likeNotice(noticeId);
      if (res.success) {
        setNotices(prev => prev.map(n => n.id === noticeId ? { ...n, likes: res.likes } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newNotice,
        author_name: user?.name || 'Academic Dean'
      };
      const res = await api.createNotice(payload);
      if (res.success) {
        success('Campus announcement broadcasted!');
        setIsNewNoticeOpen(false);
        setNotices(prev => [res.data, ...prev]);
      }
    } catch (err) {
      error(err.message || 'Failed to publish announcement');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-indigo-400" />
              CAMPUS NOTICES & CIRCULARS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Official Bulletin & <span className="text-gradient">Announcements</span>
          </h1>
          <p className="text-sm text-slate-400">
            Real-time university administrative circulars, examination alerts, holiday schedules and placement updates.
          </p>
        </div>

        {(isAdmin || isFaculty) && (
          <button
            onClick={() => setIsNewNoticeOpen(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Circular</span>
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Academic">Academic</option>
              <option value="Examination">Examination</option>
              <option value="Placement">Placement</option>
              <option value="Event">Events & Hackathons</option>
              <option value="Administrative">Administrative</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </div>

        <span className="text-xs text-slate-400 font-semibold">Showing {notices.length} Circulars</span>
      </div>

      {/* Notices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {notices.map((notice) => {
          const isUrgent = notice.priority === 'urgent';
          const isHigh = notice.priority === 'high';

          return (
            <div
              key={notice.id}
              className={`glass-card p-6 sm:p-7 rounded-3xl border shadow-xl flex flex-col justify-between space-y-4 transition-all ${
                isUrgent
                  ? 'border-rose-500/50 bg-rose-950/20 shadow-rose-950/40 ring-1 ring-rose-500/30'
                  : isHigh
                  ? 'border-amber-500/40 bg-amber-950/10'
                  : 'border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      {notice.category}
                    </span>
                    {isUrgent && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-rose-500 text-white uppercase tracking-wider animate-pulse flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> URGENT
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-500 font-mono">
                    {new Date(notice.published_date).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-white mb-2 leading-snug">
                  {notice.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {notice.content}
                </p>
              </div>

              {/* Footer Author & Like */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="font-semibold text-slate-300">{notice.author_name}</span>
                </div>

                <button
                  onClick={() => handleLike(notice.id)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-rose-400 border border-white/5 font-semibold transition"
                >
                  <Heart className="w-3.5 h-3.5 fill-rose-500/20 text-rose-400" />
                  <span>{notice.likes || 0}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Publish Notice Modal */}
      <Modal
        isOpen={isNewNoticeOpen}
        onClose={() => setIsNewNoticeOpen(false)}
        title="Publish Campus Circular Announcement"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateNotice} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Circular Title</label>
            <input
              type="text"
              required
              value={newNotice.title}
              onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="e.g. Schedule for Mid-Term Examinations Spring 2026"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={newNotice.category}
                onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option>Academic</option>
                <option>Examination</option>
                <option>Placement</option>
                <option>Event</option>
                <option>Holiday</option>
                <option>Administrative</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Priority Level</label>
              <select
                value={newNotice.priority}
                onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="normal">Normal</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Circular</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Announcement Body Content</label>
            <textarea
              rows="4"
              required
              value={newNotice.content}
              onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="Full details of circular..."
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition"
          >
            Broadcast Notice to Campus
          </button>
        </form>
      </Modal>
    </div>
  );
}
