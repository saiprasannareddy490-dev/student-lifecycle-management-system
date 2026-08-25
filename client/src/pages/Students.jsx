import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Award,
  CalendarCheck,
  CreditCard,
  FileCheck2,
  Trash2,
  Edit,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  BookOpen,
  Building,
  RefreshCw,
  Hash,
  Layers,
  GraduationCap
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const BRANCH_OPTIONS = [
  { code: 'CSE', name: 'CSE - Computer Science & Engineering' },
  { code: 'CSM', name: 'CSM - CSE (AI & Machine Learning)' },
  { code: 'CSD', name: 'CSD - CSE (Data Science)' },
  { code: 'ECE', name: 'ECE - Electronics & Communication Engg' },
  { code: 'EEE', name: 'EEE - Electrical & Electronics Engg' }
];

export const SECTION_OPTIONS = ['A', 'B', 'C', 'D'];

export function Students({ setTab, selectedStudentForDrawer }) {
  const { isAdmin, isFaculty, isFinance } = useAuth();
  const { success, error } = useNotification();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [drawerStudent, setDrawerStudent] = useState(null);
  const [isAdmissionOpen, setIsAdmissionOpen] = useState(false);
  const [admissionStep, setAdmissionStep] = useState(1);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // New Student Admission Form Data
  const [formData, setFormData] = useState({
    roll_number: '2026CSE001',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department_code: 'CSE',
    section: 'A',
    current_year: 1,
    current_semester: 1,
    batch_year: '2026-2030',
    date_of_birth: '2005-06-15',
    gender: 'Male',
    blood_group: 'B+',
    address: 'Bengaluru, Karnataka',
    guardian_name: '',
    guardian_phone: '',
    guardian_email: '',
    lifecycle_stage: 'admitted',
    cgpa: '0.00',
    attendance_rate: '100.0',
    fee_status: 'pending'
  });

  useEffect(() => {
    loadData();
  }, [deptFilter, sectionFilter, stageFilter, yearFilter]);

  useEffect(() => {
    if (selectedStudentForDrawer) {
      handleOpenDrawer(selectedStudentForDrawer);
    }
  }, [selectedStudentForDrawer]);

  const loadData = async () => {
    setLoading(true);
    try {
      const stdRes = await api.getStudents({
        search,
        department: deptFilter,
        section: sectionFilter,
        stage: stageFilter,
        year: yearFilter
      });
      if (stdRes.data) setStudents(stdRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleOpenDrawer = async (student) => {
    try {
      const full = await api.getStudentById(student.id);
      setDrawerStudent(full.data || student);
    } catch (e) {
      setDrawerStudent(student);
    }
  };

  const generateRollNumber = (dept = formData.department_code, sec = formData.section) => {
    const year = new Date().getFullYear();
    const count = students.filter(s => s.department_code === dept).length + 1;
    const generated = `${year}${dept}${sec}${String(count).padStart(3, '0')}`;
    setFormData(prev => ({ ...prev, roll_number: generated, department_code: dept, section: sec }));
  };

  const handleAdmissionSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createStudent(formData);
      if (res.success) {
        success(`Candidate ${formData.first_name} ${formData.last_name} enrolled with Roll No: ${res.data.roll_number} in Branch ${formData.department_code} (Section ${formData.section})!`);
        setIsAdmissionOpen(false);
        setAdmissionStep(1);
        loadData();
      }
    } catch (err) {
      error(err.message || 'Failed to submit student admission');
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return error('Please select a CSV file to upload.');
    
    setUploading(true);
    const formPayload = new FormData();
    formPayload.append('file', csvFile);

    try {
      const res = await api.uploadBulkStudents(formPayload);
      if (res.success) {
        success(res.message);
        setIsBulkUploadOpen(false);
        setCsvFile(null);
        loadData();
      }
    } catch (err) {
      error(err.message || 'Failed to upload bulk students');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              STUDENT REGISTRY & DIRECTORY
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Comprehensive <span className="text-gradient">Student 360°</span> Database
          </h1>
          <p className="text-sm text-slate-400">
            Search, filter by Branch (CSE, CSM, CSD, ECE, EEE), Section (A, B, C, D) and manage candidate lifecycle stages.
          </p>
        </div>

        {isAdmin && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsBulkUploadOpen(true)}
              className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition flex items-center gap-2 shrink-0 border border-white/10"
            >
              <FileCheck2 className="w-4 h-4" />
              <span className="hidden sm:inline">Bulk CSV Upload</span>
            </button>
            <button
              onClick={() => {
                generateRollNumber('CSE', 'A');
                setIsAdmissionOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">New Student Admission Wizard</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter & Search Bar with Branch & Section Dropdowns */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 shadow-xl flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, roll number, admission ID, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition"
          />
        </form>

        {/* Branch / Department Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Branch:</span>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Branches</option>
            {BRANCH_OPTIONS.map(b => (
              <option key={b.code} value={b.code}>{b.code} - {b.name.split(' - ')[1] || b.name}</option>
            ))}
          </select>
        </div>

        {/* Year Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Year:</span>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Years</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
          </select>
        </div>

        {/* Section Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Section:</span>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Sections</option>
            {SECTION_OPTIONS.map(sec => (
              <option key={sec} value={sec}>Section {sec}</option>
            ))}
          </select>
        </div>

        {/* Lifecycle Stage Filter */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Stage:</span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="ALL">All Lifecycle Stages</option>
            <option value="admitted">Admitted</option>
            <option value="active">Active (Coursework)</option>
            <option value="internship">Internship</option>
            <option value="placement">Campus Placement</option>
            <option value="graduated">Graduated</option>
            <option value="alumni">Alumni</option>
            <option value="tc_issued">TC Issued</option>
          </select>
        </div>
      </div>

      {/* Student Registry Table */}
      <div className="glass-card rounded-3xl border border-white/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
              <tr>
                <th className="p-4">Student & ID</th>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Branch</th>
                <th className="p-4 text-center">Section</th>
                <th className="p-4">Semester</th>
                <th className="p-4">Lifecycle Stage</th>
                <th className="p-4 text-center">CGPA</th>
                <th className="p-4 text-center">Attendance</th>
                <th className="p-4 text-center">Fee Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-white/5 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={s.avatar}
                        alt={s.first_name}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/30 shrink-0"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm">{s.first_name} {s.last_name}</h4>
                        <span className="text-slate-500 text-[11px]">{s.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-mono text-indigo-300 font-bold px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                      {s.roll_number}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-white/5">
                      {s.department_code}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <span className="font-extrabold text-amber-300 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20">
                      Sec {s.section || 'A'}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="px-2 py-1 rounded-lg bg-slate-800 font-bold text-slate-200 border border-white/5">
                      Sem {s.current_semester}
                    </span>
                  </td>

                  <td className="p-4">
                    <Badge variant={s.lifecycle_stage} size="sm">
                      {s.lifecycle_stage.toUpperCase()}
                    </Badge>
                  </td>

                  <td className="p-4 text-center">
                    <span className="font-black text-white text-sm">{s.cgpa?.toFixed(2)}</span>
                  </td>

                  <td className="p-4 text-center">
                    <span className={`font-bold ${s.attendance_rate < 75 ? 'text-rose-400 font-black' : 'text-emerald-400'}`}>
                      {s.attendance_rate}%
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      s.fee_status === 'paid'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {s.fee_status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleOpenDrawer(s)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition flex items-center gap-1.5 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" /> 360° Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 360° Student Profile Modal Drawer */}
      {drawerStudent && (
        <Modal
          isOpen={!!drawerStudent}
          onClose={() => setDrawerStudent(null)}
          title={`360° Student Dossier: ${drawerStudent.first_name} ${drawerStudent.last_name}`}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-6">
            {/* Header Persona */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 rounded-2xl bg-slate-900/80 border border-white/10">
              <img
                src={drawerStudent.avatar}
                alt={drawerStudent.first_name}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-indigo-500/40 shadow-xl"
              />
              <div className="space-y-1.5 text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-xl font-black text-white">{drawerStudent.first_name} {drawerStudent.last_name}</h3>
                  <Badge variant={drawerStudent.lifecycle_stage} size="md">
                    {drawerStudent.lifecycle_stage?.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1 text-indigo-300 font-mono font-bold">
                    Roll No: {drawerStudent.roll_number}
                  </span>
                  <span>Branch: <strong className="text-white">{drawerStudent.department_code}</strong></span>
                  <span>Section: <strong className="text-amber-300 font-bold">Section {drawerStudent.section}</strong></span>
                  <span>Semester: <strong className="text-white">Sem {drawerStudent.current_semester}</strong></span>
                </div>
              </div>
            </div>

            {/* Grid Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400 block mb-1">Academic CGPA</span>
                <span className="text-xl font-black text-emerald-400">{drawerStudent.cgpa?.toFixed(2)}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400 block mb-1">Attendance Rate</span>
                <span className="text-xl font-black text-indigo-300">{drawerStudent.attendance_rate}%</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400 block mb-1">Backlogs Count</span>
                <span className="text-xl font-black text-white">{drawerStudent.backlogs || 0}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400 block mb-1">Fee Status</span>
                <span className="text-xl font-black text-teal-300 capitalize">{drawerStudent.fee_status}</span>
              </div>
            </div>

            {/* Contact & Guardian Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2">
                <h4 className="font-bold text-white uppercase tracking-wider text-[11px] text-indigo-400">Student Contact</h4>
                <p className="text-slate-300 flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {drawerStudent.email}</p>
                <p className="text-slate-300 flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {drawerStudent.phone}</p>
                <p className="text-slate-300 flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {drawerStudent.address}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2">
                <h4 className="font-bold text-white uppercase tracking-wider text-[11px] text-indigo-400">Guardian Details</h4>
                <p className="text-slate-300 font-semibold">{drawerStudent.guardian_name}</p>
                <p className="text-slate-300 flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {drawerStudent.guardian_phone}</p>
                <p className="text-slate-300 flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {drawerStudent.guardian_email}</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* New Student Admission Wizard Modal */}
      <Modal
        isOpen={isAdmissionOpen}
        onClose={() => setIsAdmissionOpen(false)}
        title={`New Student Admission Wizard (Step ${admissionStep} of 2)`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAdmissionSubmit} className="space-y-5">
          {admissionStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Hash className="w-4 h-4" /> 1. Roll No & Identity Details
                </h4>
                <span className="text-[11px] text-slate-400">Step 1 of 2</span>
              </div>

              {/* Roll Number, Branch & Section in Step 1 for immediate prominence */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-indigo-200">Roll Number *</label>
                    <button
                      type="button"
                      onClick={() => generateRollNumber(formData.department_code, formData.section)}
                      className="text-[10px] text-indigo-400 hover:text-white flex items-center gap-0.5 font-semibold"
                      title="Auto-Generate Roll Number"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> Auto
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.roll_number}
                    onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                    className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl px-3 py-2 text-xs font-mono font-bold text-indigo-300 focus:outline-none focus:border-brand-400"
                    placeholder="e.g. 2026CSE001"
                  />
                </div>

                {/* Branch Dropdown: CSE, CSM, CSD, ECE, EEE */}
                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1">Branch (Department) *</label>
                  <select
                    value={formData.department_code}
                    onChange={(e) => {
                      const newDept = e.target.value;
                      generateRollNumber(newDept, formData.section);
                    }}
                    className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-400 cursor-pointer"
                  >
                    {BRANCH_OPTIONS.map(b => (
                      <option key={b.code} value={b.code}>{b.code} ({b.name.split(' - ')[1] || b.name})</option>
                    ))}
                  </select>
                </div>

                {/* Section Dropdown: A, B, C, D */}
                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1">Section *</label>
                  <select
                    value={formData.section}
                    onChange={(e) => {
                      const newSec = e.target.value;
                      generateRollNumber(formData.department_code, newSec);
                    }}
                    className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl px-3 py-2 text-xs font-bold text-amber-300 focus:outline-none focus:border-brand-400 cursor-pointer"
                  >
                    {SECTION_OPTIONS.map(sec => (
                      <option key={sec} value={sec}>Section {sec}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Name fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                    placeholder="e.g. Neil"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                    placeholder="e.g. Armstrong"
                  />
                </div>
              </div>

              {/* Contact info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                    placeholder="student@apex.edu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                    placeholder="+91 98765 00000"
                  />
                </div>
              </div>

              {/* Gender, Blood Group, DOB */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Blood Group</label>
                  <select
                    value={formData.blood_group}
                    onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option>A+</option><option>B+</option><option>O+</option><option>AB+</option>
                    <option>A-</option><option>B-</option><option>O-</option><option>AB-</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdmissionStep(2)}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center justify-center gap-2"
              >
                Proceed to Guardian & Academic Verification →
              </button>
            </div>
          )}

          {admissionStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> 2. Guardian & Enrollment Verification
                </h4>
                <span className="text-[11px] text-slate-400">Step 2 of 2</span>
              </div>

              {/* Selected Program Summary Badge */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Allotted Roll No & Branch:</span>
                  <strong className="text-indigo-300 font-mono font-bold">{formData.roll_number}</strong>
                  <span className="text-slate-300 ml-2">({formData.department_code} • Section {formData.section})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAdmissionStep(1)}
                  className="text-[11px] text-indigo-400 hover:text-white underline font-semibold"
                >
                  Edit
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Batch Year</label>
                  <input
                    type="text"
                    value={formData.batch_year}
                    onChange={(e) => setFormData({ ...formData, batch_year: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Residential City/Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                    placeholder="e.g. Bengaluru, Karnataka"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.guardian_name}
                    onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                    placeholder="Father / Mother / Sponsor"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Guardian Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.guardian_phone}
                    onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                    placeholder="+91 98000 00000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Guardian Email</label>
                <input
                  type="email"
                  value={formData.guardian_email}
                  onChange={(e) => setFormData({ ...formData, guardian_email: e.target.value })}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                  placeholder="guardian@gmail.com"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setAdmissionStep(1)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confer Admission & Issue Roll Number</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Bulk Upload CSV Modal */}
      <Modal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        title="Bulk Student CSV Upload"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleBulkUpload} className="space-y-4">
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30">
            <h4 className="text-xs font-bold text-indigo-300 mb-2">CSV Format Requirements:</h4>
            <p className="text-[11px] text-slate-300 mb-2">Your CSV file should contain the following headers. Roll numbers and branches will be auto-generated if left blank.</p>
            <code className="block bg-slate-900 p-2 rounded-lg text-[10px] text-emerald-400 overflow-x-auto whitespace-nowrap">
              first_name,last_name,email,phone,department_code,section,cgpa,attendance_rate
            </code>
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select CSV File *</label>
            <input
              type="file"
              accept=".csv"
              required
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsBulkUploadOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
              <span>{uploading ? 'Uploading & Processing...' : 'Upload Students CSV'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
