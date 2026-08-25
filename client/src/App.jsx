import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Breadcrumbs } from './components/layout/Breadcrumbs';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Lifecycle } from './pages/Lifecycle';
import { Students } from './pages/Students';
import { Academics } from './pages/Academics';
import { Attendance } from './pages/Attendance';
import { Examinations } from './pages/Examinations';
import { Fees } from './pages/Fees';
import { Placements } from './pages/Placements';
import { Documents } from './pages/Documents';
import { Notices } from './pages/Notices';
import { Settings } from './pages/Settings';
import { Activities } from './pages/Activities';
import { LinkedInProfile } from './pages/LinkedInProfile';

export function App() {
  const { user } = useAuth();

  // Navigation State
  const [currentTab, setTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Cross-page selection
  const [selectedStudentForDrawer, setSelectedStudentForDrawer] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');

  // If unauthenticated, show Login portal
  if (!user) {
    return <Login />;
  }

  const renderActivePage = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard setTab={setTab} onSelectStudent={(s) => { setSelectedStudentForDrawer(s); setTab('students'); }} />;
      case 'lifecycle':
        return <Lifecycle setTab={setTab} onSelectStudent={(s) => { setSelectedStudentForDrawer(s); setTab('students'); }} />;
      case 'students':
        return <Students setTab={setTab} selectedStudentForDrawer={selectedStudentForDrawer} />;
      case 'academics':
        return <Academics />;
      case 'attendance':
        return <Attendance />;
      case 'examinations':
        return <Examinations />;
      case 'fees':
        return <Fees />;
      case 'placements':
        return <Placements />;
      case 'documents':
        return <Documents />;
      case 'activities':
        return <Activities />;
      case 'linkedin':
        return <LinkedInProfile />;
      case 'notices':
        return <Notices />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard setTab={setTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Dynamic Background subtle blur accents */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10"></div>

      {/* Persistent Responsive Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setTab={setTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Top Header Navbar */}
      <Header
        setMobileOpen={setMobileOpen}
        collapsed={sidebarCollapsed}
        onSearch={setGlobalSearch}
        searchQuery={globalSearch}
      />

      {/* Main View Area */}
      <main
        className={`flex-1 p-4 sm:p-6 lg:p-8 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <Breadcrumbs currentTab={currentTab} setTab={setTab} />
          {renderActivePage()}
        </div>
      </main>
    </div>
  );
}
