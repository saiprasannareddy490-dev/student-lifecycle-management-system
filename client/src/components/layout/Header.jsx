import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Sparkles,
  ChevronDown,
  UserCheck,
  Building,
  GraduationCap,
  Briefcase,
  Wallet,
  Shield,
  Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

export function Header({ setMobileOpen, collapsed, onSearch, searchQuery }) {
  const { user, role, personas, switchPersona } = useAuth();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const roleIcons = {
    admin: Shield,
    faculty: GraduationCap,
    student: UserCheck,
    placement_officer: Briefcase,
    finance: Wallet
  };

  const currentRoleIcon = roleIcons[role] || Shield;
  const CurrentIcon = currentRoleIcon;

  return (
    <header
      className={`h-16 glass-header sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 transition-all duration-300 ${
        collapsed ? 'lg:ml-20' : 'lg:ml-64'
      }`}
    >
      {/* Left section: Hamburger & Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students, roll no, courses, drives..."
            value={searchQuery || ''}
            onChange={(e) => onSearch && onSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
          />
        </div>
      </div>

      {/* Right section: Role switcher & Quick profile */}
      <div className="flex items-center gap-3">
        {/* Session Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-400 font-medium">Academic Term:</span>
          <span className="text-slate-200 font-semibold">Spring 2026</span>
        </div>

        {/* 1-Click Role Switcher Pill Dropdown */}
        <div className="relative">
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 text-indigo-200 hover:text-white transition shadow-sm"
          >
            <CurrentIcon className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold capitalize hidden sm:inline">
              {role.replace('_', ' ')}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-indigo-300 opacity-75" />
          </button>

          {roleDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-64 glass-modal rounded-2xl shadow-2xl border border-white/15 p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
              onClick={() => setRoleDropdownOpen(false)}
            >
              <div className="px-3 py-2 border-b border-white/10 mb-1">
                <p className="text-[11px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Demo Persona Switcher
                </p>
              </div>

              {personas.map((p) => {
                const Icon = roleIcons[p.role] || UserCheck;
                const isCurrent = p.role === role;

                return (
                  <button
                    key={p.id}
                    onClick={() => switchPersona(p)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                      isCurrent
                        ? 'bg-indigo-600/30 border border-indigo-500/40 text-white'
                        : 'hover:bg-white/5 text-slate-300'
                    }`}
                  >
                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20 shrink-0"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-bold truncate text-white">{p.name}</p>
                      <p className="text-[11px] text-slate-400 truncate capitalize">{p.role.replace('_', ' ')}</p>
                    </div>
                    {isCurrent && (
                      <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0"></span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-950"></span>
          </button>

          {notificationOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 glass-modal rounded-2xl shadow-2xl border border-white/15 p-3 z-50 animate-in fade-in zoom-in-95 duration-150"
              onClick={() => setNotificationOpen(false)}
            >
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Campus Alerts</span>
                <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full font-semibold border border-indigo-500/20">3 Unread</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-rose-500/30 text-xs hover:bg-slate-800 transition">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-rose-400">Exam Controller</span>
                    <span className="text-[10px] text-slate-400">10m ago</span>
                  </div>
                  <p className="text-slate-200">Spring 2026 Final Exam hall tickets are now available for download.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-indigo-500/30 text-xs hover:bg-slate-800 transition">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-indigo-400">TPO Cell</span>
                    <span className="text-[10px] text-slate-400">2h ago</span>
                  </div>
                  <p className="text-slate-200">Google Associate Software Engineer drive applications close this Friday.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5 text-xs hover:bg-slate-800 transition">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-emerald-400">Finance Division</span>
                    <span className="text-[10px] text-slate-400">1d ago</span>
                  </div>
                  <p className="text-slate-200">Fee payment receipt REC-2026-08912 generated successfully.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
