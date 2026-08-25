import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  Shield,
  GraduationCap,
  UserCheck,
  Briefcase,
  Wallet,
  Sparkles,
  CheckCircle2,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export function Login() {
  const { login, personas, switchPersona, loading } = useAuth();
  const { success, error } = useNotification();

  const [email, setEmail] = useState('admin@apexuniversity.edu');
  const [password, setPassword] = useState('admin123');
  const [selectedRole, setSelectedRole] = useState('admin');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password, selectedRole);
      success(`Welcome back! Logged in as ${selectedRole.toUpperCase()}`);
    } catch (err) {
      error(err.message || 'Login failed. Please check credentials.');
    }
  };

  const handleQuickPersona = (persona) => {
    switchPersona(persona);
    success(`Quick Switched to Demo Persona: ${persona.name} (${persona.role.replace('_', ' ').toUpperCase()})`);
  };

  const roleIcons = {
    admin: Shield,
    faculty: GraduationCap,
    student: UserCheck,
    placement_officer: Briefcase,
    finance: Wallet
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-900/40 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-5xl relative z-10 space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 mb-2 shadow-glow-brand">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-black tracking-wider uppercase">Apex University SLMS</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Student Lifecycle <span className="text-gradient">Command Center</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Unified higher-education portal for Admissions, Academics, Smart Attendance, Exams, Fee Billing, Campus Placements & Clearance.
          </p>
        </div>

        {/* 1-Click Demo Personas Banner */}
        <div className="glass-card p-5 sm:p-6 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 animate-bounce" />
              <h2 className="text-base font-bold text-white">Instant 1-Click Demo Personas</h2>
            </div>
            <span className="text-xs text-slate-400">Click any card below to launch that role instantly</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {personas.map((p) => {
              const Icon = roleIcons[p.role] || UserCheck;
              return (
                <button
                  key={p.id}
                  onClick={() => handleQuickPersona(p)}
                  className="glass-card glass-card-hover p-3.5 rounded-2xl flex flex-col items-center text-center group border border-white/10 hover:border-indigo-500/50 transition-all text-left"
                >
                  <div className="relative mb-2.5">
                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/40 group-hover:scale-105 transition"
                    />
                    <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-slate-900 border border-white/20 text-indigo-400">
                      <Icon className="w-3 h-3" />
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition truncate w-full">
                    {p.name}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5 capitalize">
                    {p.role.replace('_', ' ')}
                  </span>
                  <div className="mt-2 text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium truncate w-full">
                    {p.badge || p.designation || 'Sign In'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Traditional Credentials Form Card */}
        <div className="max-w-md mx-auto glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-400" /> Sign In with Credentials
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Select Portal Role
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-white/10 text-xs">
                {['admin', 'faculty', 'student'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRole(r);
                      const match = personas.find(p => p.role === r);
                      if (match) setEmail(match.email);
                    }}
                    className={`py-1.5 rounded-lg font-bold capitalize transition ${
                      selectedRole === r
                        ? 'bg-brand-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
                  placeholder="name@apexuniversity.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Enter Command Center</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-500">
          Powered by Supabase Cloud PostgreSQL • React 18 • Tailwind CSS • Express
        </p>
      </div>
    </div>
  );
}
