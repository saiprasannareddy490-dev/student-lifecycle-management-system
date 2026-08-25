import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Database,
  Server,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useNotification } from '../context/NotificationContext';

export function Settings() {
  const { success, info } = useNotification();
  const [systemStatus, setSystemStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setChecking(true);
    try {
      const res = await api.getSystemStatus();
      setSystemStatus(res);
    } catch (err) {
      console.error(err);
    } finally {
      setChecking(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    success('Copied to clipboard!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <SettingsIcon className="w-3.5 h-3.5 text-indigo-400" />
              SYSTEM DIAGNOSTICS & SUPABASE CONFIG
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Infrastructure & <span className="text-gradient">Database Engine</span>
          </h1>
          <p className="text-sm text-slate-400">
            Monitor API health, Supabase PostgreSQL cloud persistence status, and automated database migrations.
          </p>
        </div>

        <button
          onClick={loadStatus}
          disabled={checking}
          className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-bold transition flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 text-indigo-400 ${checking ? 'animate-spin' : ''}`} />
          <span>Refresh Live Diagnostics</span>
        </button>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">System Mode</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Server className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-black text-white">{systemStatus?.mode || 'Hybrid-Mock Mode'}</h3>
          <p className="text-xs text-slate-400">
            Express 4.21 REST API with full lifecycle memory engine & seamless Supabase cloud bridge.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Database Engine</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-black text-emerald-400">{systemStatus?.dbStatus || 'Connected'}</h3>
          <p className="text-xs text-slate-400">
            Relational PostgreSQL schema supporting Departments, Students, Attendance, Grades, Fees & Placements.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Security & RBAC</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-black text-purple-300">5 Distinct Roles</h3>
          <p className="text-xs text-slate-400">
            Admin, Faculty, Student, Placement Officer, Finance Controller with instant demo role switcher.
          </p>
        </div>
      </div>

      {/* Supabase Connection Setup Guide */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl space-y-6">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            Connecting Live Supabase Cloud Project
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            To connect your live Supabase cloud database, place your credentials in <code className="text-indigo-300 font-mono">server/.env</code>:
          </p>
        </div>

        <div className="relative p-4 rounded-2xl bg-slate-900 border border-white/10 font-mono text-xs text-slate-300 space-y-1">
          <p className="text-slate-500"># server/.env</p>
          <p><span className="text-indigo-400">PORT</span>=5000</p>
          <p><span className="text-indigo-400">SUPABASE_URL</span>=https://your-project.supabase.co</p>
          <p><span className="text-indigo-400">SUPABASE_ANON_KEY</span>=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...</p>

          <button
            onClick={() => handleCopy("PORT=5000\nSUPABASE_URL=https://your-project.supabase.co\nSUPABASE_ANON_KEY=your-anon-key")}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition flex items-center gap-1"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Config
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white font-bold block mb-1">SQL Migration & Seed Scripts Ready:</strong>
            The full PostgreSQL table schemas and mock dataset have been generated in <code className="text-indigo-300 font-mono">supabase/schema.sql</code> and <code className="text-indigo-300 font-mono">supabase/seed.sql</code>. You can paste them into your Supabase SQL Editor for 1-click cloud synchronization.
          </div>
        </div>
      </div>
    </div>
  );
}
