import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Calendar,
  Clock,
  BookOpen,
  MapPin,
  User,
  Plus,
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export function Academics() {
  const { isAdmin, isFaculty } = useAuth();
  const { success, error } = useNotification();

  const [activeTab, setActiveTab] = useState('timetable'); // 'timetable' | 'courses'
  const [timetable, setTimetable] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedDept, setSelectedDept] = useState('CSE');
  const [selectedSem, setSelectedSem] = useState(6);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);

  // New course form
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    department_code: 'CSE',
    semester: 6,
    credits: 4,
    course_type: 'Theory',
    syllabus: '',
    faculty: '',
    room: 'Hall 301',
    timing: 'Mon, Wed 10:00 AM'
  });

  useEffect(() => {
    loadAcademics();
  }, [selectedDept, selectedSem]);

  const loadAcademics = async () => {
    try {
      const [ttRes, crsRes] = await Promise.all([
        api.getTimetable({ department: selectedDept, semester: selectedSem }),
        api.getCourses({ department: selectedDept, semester: selectedSem })
      ]);
      if (ttRes.data) setTimetable(ttRes.data);
      if (crsRes.data) setCourses(crsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createCourse(newCourse);
      if (res.success) {
        success(`Course ${newCourse.code} added to syllabus repository`);
        setIsAddCourseOpen(false);
        loadAcademics();
      }
    } catch (err) {
      error(err.message || 'Failed to create course');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              ACADEMIC REPOSITORY & TIMETABLE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Curriculum & <span className="text-gradient">Classroom Matrix</span>
          </h1>
          <p className="text-sm text-slate-400">
            Interactive weekly schedule grids, credit weights, faculty mapped halls and accredited course syllabus.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddCourseOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add New Course
          </button>
        )}
      </div>

      {/* Department & Semester Switcher */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Sub Navigation Switcher */}
        <div className="flex p-1 rounded-xl bg-slate-900/90 border border-white/10">
          <button
            onClick={() => setActiveTab('timetable')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'timetable'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Weekly Class Timetable
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'courses'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Course Catalog & Syllabus
          </button>
        </div>

        {/* Branch & Semester Dropdowns */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Branch:</span>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
            >
              <option value="CSE">CSE - Computer Science & Engg</option>
              <option value="CSM">CSM - AI & Machine Learning</option>
              <option value="CSD">CSD - Data Science</option>
              <option value="ECE">ECE - Electronics & Comm</option>
              <option value="EEE">EEE - Electrical & Electronics</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Semester:</span>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(Number(e.target.value))}
              className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                <option key={num} value={num}>Semester {num}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab 1: Weekly Class Timetable Matrix */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {timetable.map((dayPlan, idx) => (
              <div
                key={dayPlan.day}
                className="glass-card p-5 rounded-3xl border border-white/10 shadow-xl space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-brand-500"></span>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">{dayPlan.day}</h3>
                  </div>
                  <span className="text-xs text-slate-400">{dayPlan.slots?.length || 0} Periods Scheduled</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {dayPlan.slots?.map((slot, sIdx) => {
                    const isLab = slot.type === 'Practical';
                    return (
                      <div
                        key={sIdx}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          isLab
                            ? 'bg-purple-950/30 border-purple-500/30 hover:border-purple-500/50'
                            : 'bg-slate-900/70 border-white/5 hover:border-indigo-500/40'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                          <span className="flex items-center gap-1 font-mono font-semibold text-indigo-300">
                            <Clock className="w-3 h-3" /> {slot.time}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                            isLab ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-300'
                          }`}>
                            {slot.type}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-white line-clamp-1">{slot.name}</h4>
                        <p className="text-[11px] font-mono text-indigo-300 mt-0.5">{slot.code}</p>

                        <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                          <span className="truncate max-w-[100px] flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400" /> {slot.faculty}
                          </span>
                          <span className="font-semibold text-slate-300 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5 text-slate-400" /> {slot.room}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Course Catalog & Syllabus */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div
              key={course.id}
              onClick={() => setSelectedCourse(course)}
              className="glass-card glass-card-hover p-5 rounded-3xl border border-white/10 shadow-xl cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {course.code}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {course.credits} Credits
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mt-2">{course.name}</h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {course.syllabus || 'Relational Algebra, SQL, Normalization, Transactions, Indexing'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="truncate">{course.faculty}</span>
                <span className="text-indigo-400 font-semibold">View Syllabus →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Syllabus Detail Modal */}
      {selectedCourse && (
        <Modal
          isOpen={!!selectedCourse}
          onClose={() => setSelectedCourse(null)}
          title={`Course Syllabus: ${selectedCourse.code} - ${selectedCourse.name}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-900/80 border border-white/5">
              <div>
                <span className="text-slate-400 block mb-0.5">Credits Weight:</span>
                <span className="text-white font-black text-base">{selectedCourse.credits} Credits</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Faculty Lead:</span>
                <span className="text-white font-bold">{selectedCourse.faculty}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Assigned Hall:</span>
                <span className="text-white font-bold">{selectedCourse.room || 'Hall 301'}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-white text-xs uppercase tracking-wider text-indigo-400">
                Comprehensive Syllabus Modules
              </h4>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 text-slate-300 leading-relaxed space-y-2">
                <p><strong>Module 1:</strong> Fundamental concepts, principles and mathematical prerequisites.</p>
                <p><strong>Module 2:</strong> Algorithmic design, data modeling and architectural constraints.</p>
                <p><strong>Module 3:</strong> Practical laboratory assignments, industry microservices and system benchmarks.</p>
                <p><strong>Module 4:</strong> Advanced topics, research paper discussions and capstone implementation.</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Course Modal */}
      <Modal
        isOpen={isAddCourseOpen}
        onClose={() => setIsAddCourseOpen(false)}
        title="Add New Academic Course"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAddCourse} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Course Code</label>
              <input
                type="text"
                required
                value={newCourse.code}
                onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. CS603"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Credits</label>
              <input
                type="number"
                min="1"
                max="6"
                value={newCourse.credits}
                onChange={(e) => setNewCourse({ ...newCourse, credits: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Course Title</label>
            <input
              type="text"
              required
              value={newCourse.name}
              onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              placeholder="e.g. Distributed Cloud Computing"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Branch / Department</label>
              <select
                value={newCourse.department_code}
                onChange={(e) => setNewCourse({ ...newCourse, department_code: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="CSE">CSE</option>
                <option value="CSM">CSM</option>
                <option value="CSD">CSD</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Faculty in Charge</label>
              <input
                type="text"
                value={newCourse.faculty}
                onChange={(e) => setNewCourse({ ...newCourse, faculty: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                placeholder="e.g. Dr. Priya Sundaram"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition"
          >
            Publish Course to Academic Registry
          </button>
        </form>
      </Modal>
    </div>
  );
}
