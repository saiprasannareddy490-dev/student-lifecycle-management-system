import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export function Breadcrumbs({ currentTab, setTab, subTitle }) {
  const tabNames = {
    dashboard: 'Command Center & Analytics',
    lifecycle: 'Student Lifecycle Roadmap',
    students: '360° Student Directory & Registry',
    academics: 'Academics, Syllabus & Schedule',
    attendance: 'Smart Classroom Attendance',
    examinations: 'Examinations, Grading & Transcripts',
    fees: 'Fee Invoicing & Payment Ledger',
    placements: 'Campus Placements & Career Hub',
    documents: 'Certificates, Bonafide & TC Clearance',
    notices: 'Campus Bulletins & Circulars',
    settings: 'System Status & Supabase Config'
  };

  return (
    <div className="flex items-center justify-between py-2 mb-6 border-b border-white/5">
      <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
        <button
          onClick={() => setTab('dashboard')}
          className="flex items-center gap-1 hover:text-white transition"
        >
          <Home className="w-4 h-4 text-indigo-400" />
          <span className="hidden sm:inline font-medium">Portal</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 opacity-50" />
        <span className="text-white font-semibold">{tabNames[currentTab] || currentTab}</span>
        {subTitle && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <span className="text-indigo-400 font-medium">{subTitle}</span>
          </>
        )}
      </div>
    </div>
  );
}
