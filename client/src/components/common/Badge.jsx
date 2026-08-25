import React from 'react';

export function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5'
  };

  const variantClasses = {
    default: 'bg-slate-800 text-slate-300 border-slate-700/60',
    primary: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    // Lifecycle stages
    admitted: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    internship: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    placement: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    graduated: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    alumni: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    tc_issued: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    // Roles
    admin: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    faculty: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    student: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    placement_officer: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    finance: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border shadow-sm ${
        variantClasses[variant] || variantClasses.default
      } ${sizeClasses[size]} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {children}
    </span>
  );
}
