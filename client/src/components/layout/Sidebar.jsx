import React from 'react';
import {
  LayoutDashboard,
  GitMerge,
  Users,
  GraduationCap,
  CalendarCheck,
  Award,
  CreditCard,
  Briefcase,
  FileCheck2,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Sparkles,
  Linkedin
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

export function Sidebar({ currentTab, setTab, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, role, logout } = useAuth();

  const navigationItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, roles: ['admin', 'faculty', 'student', 'placement_officer', 'finance'] },
    { id: 'lifecycle', label: 'Lifecycle Pipeline', icon: GitMerge, roles: ['admin', 'faculty', 'student'], badge: 'Journey' },
    { id: 'students', label: 'Student Directory', icon: Users, roles: ['admin', 'faculty', 'placement_officer', 'finance'] },
    { id: 'academics', label: 'Academics & Schedule', icon: GraduationCap, roles: ['admin', 'faculty', 'student'] },
    { id: 'attendance', label: 'Smart Attendance', icon: CalendarCheck, roles: ['admin', 'faculty', 'student'], badge: role === 'student' ? '91%' : undefined },
    { id: 'examinations', label: 'Exams & Grades', icon: Award, roles: ['admin', 'faculty', 'student'] },
    { id: 'fees', label: 'Fee Management', icon: CreditCard, roles: ['admin', 'finance', 'student'] },
    { id: 'placements', label: 'Placements & Career', icon: Briefcase, roles: ['admin', 'placement_officer', 'student'], badge: '18 Active' },
    { id: 'documents', label: 'Certificates & TC', icon: FileCheck2, roles: ['admin', 'faculty', 'student'] },
    { id: 'activities', label: 'Extracurriculars', icon: Sparkles, roles: ['admin', 'faculty', 'student'] },
    { id: 'linkedin', label: 'LinkedIn Profile', icon: Linkedin, roles: ['student'] },
    { id: 'notices', label: 'Campus Bulletins', icon: Bell, roles: ['admin', 'faculty', 'student', 'placement_officer', 'finance'] },
    { id: 'settings', label: 'System & Supabase', icon: Settings, roles: ['admin'] }
  ];

  const allowedNav = navigationItems.filter(item => item.roles.includes(role));

  const handleNavClick = (id) => {
    setTab(id);
    if (mobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col glass-sidebar transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand / Logo */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center text-white shadow-glow-brand shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-black text-base tracking-tight text-white flex items-center gap-1.5">
                  NEXORA <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 font-semibold border border-indigo-500/30">SLMS</span>
                </span>
                <span className="text-[11px] text-slate-400 truncate">Apex University ERP</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition shrink-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Current Active Persona Pill */}
        {!collapsed && user && (
          <div className="px-4 py-3 mx-3 my-3 rounded-xl bg-slate-900/80 border border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/50 shrink-0"
              />
              <div className="overflow-hidden flex-1">
                <h4 className="text-xs font-bold text-white truncate">{user.name}</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant={role} size="sm">
                    {role.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto custom-scrollbar">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!collapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isActive ? 'bg-white/20 text-white' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition ${
              collapsed ? 'justify-center' : ''
            }`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Switch / Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
