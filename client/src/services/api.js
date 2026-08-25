const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  // Allow browser to set boundary for FormData
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });
    
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, error.message);
    throw error;
  }
}

export const api = {
  // Auth & Personas
  getPersonas: () => request('/auth/personas'),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getCurrentUser: (role) => request(`/auth/me?role=${role || ''}`),

  // Students & Lifecycle
  getStudents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/students${query ? `?${query}` : ''}`);
  },
  getStudentById: (id) => request(`/students/${id}`),
  createStudent: (studentData) => request('/students', { method: 'POST', body: JSON.stringify(studentData) }),
  uploadBulkStudents: (formData) => request('/students/bulk-upload', { method: 'POST', body: formData }),
  updateStudentStage: (id, stage) => request(`/students/${id}/stage`, { method: 'PATCH', body: JSON.stringify({ stage }) }),
  updateStudent: (id, studentData) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(studentData) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),

  // Academics
  getDepartments: () => request('/academics/departments'),
  getCourses: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/academics/courses${query ? `?${query}` : ''}`);
  },
  createCourse: (courseData) => request('/academics/courses', { method: 'POST', body: JSON.stringify(courseData) }),
  getTimetable: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/academics/timetable${query ? `?${query}` : ''}`);
  },

  // Attendance
  getAttendanceSummary: (studentId) => request(`/attendance/summary?student_id=${studentId || ''}`),
  getClassSchedule: (year) => request(`/attendance/schedule${year ? '?year=' + year : ''}`),
  markBatchAttendance: (payload) => request('/attendance/mark', { method: 'POST', body: JSON.stringify(payload) }),
  getLeaves: () => request('/attendance/leaves'),
  applyLeave: (payload) => request('/attendance/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  updateLeaveStatus: (id, status, approvedBy) => request(`/attendance/leaves/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, approved_by: approvedBy })
  }),

  // Exams & Grading
  getExamSchedules: () => request('/exams/schedules'),
  createExamSchedule: (data) => request('/exams/schedules', { method: 'POST', body: JSON.stringify(data) }),
  getStudentGrades: (studentId) => request(`/exams/grades/${studentId}`),
  submitGradeEntry: (data) => request('/exams/grades/entry', { method: 'POST', body: JSON.stringify(data) }),

  // Fees & Invoicing
  getFeeStructures: () => request('/fees/structures'),
  getFeePayments: (studentId) => request(`/fees/payments${studentId ? `?student_id=${studentId}` : ''}`),
  getStudentFeeLedger: (studentId) => request(`/fees/student/${studentId}`),
  recordFeePayment: (payload) => request('/fees/pay', { method: 'POST', body: JSON.stringify(payload) }),

  // Placements
  getPlacementStats: () => request('/placements/stats'),
  getPlacementDrives: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/placements/drives${query ? `?${query}` : ''}`);
  },
  createPlacementDrive: (data) => request('/placements/drives', { method: 'POST', body: JSON.stringify(data) }),
  getPlacementApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/placements/applications${query ? `?${query}` : ''}`);
  },
  applyForDrive: (driveId, studentId) => request('/placements/apply', {
    method: 'POST',
    body: JSON.stringify({ drive_id: driveId, student_id: studentId })
  }),
  updateApplicationStage: (id, payload) => request(`/placements/applications/${id}/stage`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  }),

  // Documents & Certificates
  getDocumentRequests: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/documents/requests${query ? `?${query}` : ''}`);
  },
  applyForDocument: (payload) => request('/documents/request', { method: 'POST', body: JSON.stringify(payload) }),
  updateDocumentStatus: (id, status, approvedBy) => request(`/documents/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, approved_by: approvedBy })
  }),

  // Notices
  getNotices: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/notices${query ? `?${query}` : ''}`);
  },
  createNotice: (data) => request('/notices', { method: 'POST', body: JSON.stringify(data) }),
  likeNotice: (id) => request(`/notices/${id}/like`, { method: 'POST' }),

  // Analytics & Config
  getAnalyticsOverview: () => request('/analytics/overview'),
  getSystemStatus: () => request('/config/status'),

  // Extracurricular Activities
  getActivities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/activities${query ? `?${query}` : ''}`);
  },
  getActivityStats: () => request('/activities/stats'),
  createActivity: (data) => request('/activities', { method: 'POST', body: JSON.stringify(data) }),
  deleteActivity: (id) => request(`/activities/${id}`, { method: 'DELETE' })
};
