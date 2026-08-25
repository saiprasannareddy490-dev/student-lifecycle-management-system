import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const DEFAULT_PERSONAS = [
  {
    id: 'user-admin',
    email: 'admin@apexuniversity.edu',
    name: 'Dr. Thanveer Jahan',
    role: 'admin',
    designation: 'Dean of Academic Affairs',
    department_code: 'CSE',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    badge: 'Campus Administrator'
  },
  {
    id: 'user-faculty',
    email: 'faculty@apexuniversity.edu',
    name: 'Dr. Priya Sundaram',
    role: 'faculty',
    designation: 'Associate Professor & HOD-in-charge',
    department_code: 'CSE',
    phone: '+91 98765 43211',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    badge: 'Course Instructor'
  },
  {
    id: 'user-student',
    email: 'student@apexuniversity.edu',
    name: 'Aarav Patel',
    role: 'student',
    student_id: 'stu-1',
    roll_number: '2023CS101',
    department_code: 'CSE',
    phone: '+91 98765 43212',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    badge: 'B.Tech CSE - 6th Sem'
  },
  {
    id: 'user-placement',
    email: 'placement@apexuniversity.edu',
    name: 'Capt. Rajesh Verma',
    role: 'placement_officer',
    designation: 'Head - Training & Corporate Relations',
    department_code: 'CSE',
    phone: '+91 98765 43213',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    badge: 'TPO Placement Head'
  },
  {
    id: 'user-finance',
    email: 'finance@apexuniversity.edu',
    name: 'Meenakshi Iyer, CA',
    role: 'finance',
    designation: 'Chief Accounts & Comptroller',
    department_code: 'ADMIN',
    phone: '+91 98765 43214',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    badge: 'Accounts & Bursar'
  }
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('slms_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return DEFAULT_PERSONAS[0]; }
    }
    return DEFAULT_PERSONAS[0]; // Default to Admin
  });

  const [personas, setPersonas] = useState(DEFAULT_PERSONAS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch live personas from backend if available
    api.getPersonas()
      .then(res => {
        if (res.personas && res.personas.length > 0) {
          setPersonas(res.personas);
        }
      })
      .catch(() => {
        // Fallback to static list
      });
  }, []);

  const login = async (email, password, role) => {
    setLoading(true);
    try {
      const res = await api.login({ email, role });
      if (res.user) {
        setUser(res.user);
        localStorage.setItem('slms_user', JSON.stringify(res.user));
        return res.user;
      }
    } catch (err) {
      // Offline / Local fallback match
      const matched = personas.find(p => p.email.toLowerCase() === (email || '').toLowerCase() || p.role === role) || personas[0];
      setUser(matched);
      localStorage.setItem('slms_user', JSON.stringify(matched));
      return matched;
    } finally {
      setLoading(false);
    }
  };

  const switchPersona = (personaOrRole) => {
    let target = null;
    if (typeof personaOrRole === 'string') {
      target = personas.find(p => p.role === personaOrRole || p.id === personaOrRole);
    } else {
      target = personaOrRole;
    }

    if (target) {
      setUser(target);
      localStorage.setItem('slms_user', JSON.stringify(target));
    }
  };

  const logout = () => {
    localStorage.removeItem('slms_user');
    setUser(null);
  };

  const role = user?.role || 'guest';
  const isAdmin = role === 'admin';
  const isFaculty = role === 'faculty';
  const isStudent = role === 'student';
  const isPlacement = role === 'placement_officer';
  const isFinance = role === 'finance';

  return (
    <AuthContext.Provider
      value={{
        user,
        personas,
        role,
        isAdmin,
        isFaculty,
        isStudent,
        isPlacement,
        isFinance,
        login,
        switchPersona,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
