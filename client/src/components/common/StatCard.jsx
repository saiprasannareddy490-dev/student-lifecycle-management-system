import React from 'react';

export function StatCard({ title, value, change, changeType = 'positive', icon: Icon, color = 'indigo', subtitle, className = '' }) {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      text: 'text-indigo-400',
      glow: 'group-hover:border-indigo-500/40',
      gradient: 'from-indigo-500/10 to-transparent'
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
      glow: 'group-hover:border-emerald-500/40',
      gradient: 'from-emerald-500/10 to-transparent'
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      text: 'text-amber-400',
      glow: 'group-hover:border-amber-500/40',
      gradient: 'from-amber-500/10 to-transparent'
    },
    rose: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      text: 'text-rose-400',
      glow: 'group-hover:border-rose-500/40',
      gradient: 'from-rose-500/10 to-transparent'
    },
    cyan: {
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-400',
      glow: 'group-hover:border-cyan-500/40',
      gradient: 'from-cyan-500/10 to-transparent'
    },
    purple: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      text: 'text-purple-400',
      glow: 'group-hover:border-purple-500/40',
      gradient: 'from-purple-500/10 to-transparent'
    }
  };

  const scheme = colorMap[color] || colorMap.indigo;

  return (
    <div
      className={`glass-card p-5 rounded-2xl relative overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${scheme.glow} ${className}`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${scheme.gradient} rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none`}></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">{value}</h3>
          </div>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>

        {Icon && (
          <div className={`p-3 rounded-xl ${scheme.bg} ${scheme.border} border ${scheme.text} shadow-inner`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {change && (
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2 text-xs">
          <span
            className={`font-semibold px-1.5 py-0.5 rounded ${
              changeType === 'positive'
                ? 'bg-emerald-500/10 text-emerald-400'
                : changeType === 'negative'
                ? 'bg-rose-500/10 text-rose-400'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {change}
          </span>
          <span className="text-slate-400">vs last semester</span>
        </div>
      )}
    </div>
  );
}
