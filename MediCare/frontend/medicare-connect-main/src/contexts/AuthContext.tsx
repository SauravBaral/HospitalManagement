import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface LoginResult {
  success: boolean;
  role?: UserRole;
  message?: string;
  mustChangePassword?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapApiUser(apiUser: any): User {
  return {
    id: String(apiUser.id),
    email: apiUser.email,
    role: apiUser.role as UserRole,
    firstName: apiUser.first_name,
    lastName: apiUser.last_name,
    phone: apiUser.phone || '',
    avatar: apiUser.avatar ? (apiUser.avatar.startsWith('http') ? apiUser.avatar : `http://localhost:8000${apiUser.avatar}`) : undefined,
    createdAt: new Date(apiUser.created_at || Date.now()),
    isActive: apiUser.is_active,
  };
}

// Mock users for offline fallback
const MOCK_USERS: Record<string, { password: string; role: UserRole; firstName: string; lastName: string }> = {
  'admin@medicare.com':        { password: 'admin123',     role: 'admin',        firstName: 'System',   lastName: 'Administrator' },
  'doctor@medicare.com':       { password: 'doctor123',    role: 'doctor',       firstName: 'Dr. Anil', lastName: 'Shrestha' },
  'receptionist@medicare.com': { password: 'reception123', role: 'receptionist', firstName: 'Kamala',   lastName: 'Devi' },
  'patient@medicare.com':      { password: 'patient123',   role: 'patient',      firstName: 'Ram',      lastName: 'Sharma' },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on page load
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  // Session timeout — auto logout after 30 min of inactivity
  useEffect(() => {
    if (!user) return;
    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        localStorage.clear();
        setUser(null);
        window.location.href = '/login';
      }, 30 * 60 * 1000); // 30 minutes
    };
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, resetTimer));
    resetTimer();
    return () => {
      clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, resetTimer));
    };
  }, [user]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      // Backend now accepts both username and email
      const response = await axios.post(`${API}/auth/login/`, { username: email, password }, { timeout: 5000 });
      const { access, refresh, user: apiUser, must_change_password } = response.data;

      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      const mappedUser = mapApiUser(apiUser);
      mappedUser.mustChangePassword = must_change_password || false;
      localStorage.setItem('user', JSON.stringify(mappedUser));
      setUser(mappedUser);
      setIsLoading(false);
      return { success: true, role: mappedUser.role, mustChangePassword: must_change_password };
    } catch (err: any) {
      // Fallback to mock data when backend is unreachable
      const mock = MOCK_USERS[email.toLowerCase()];
      if (mock && mock.password === password) {
        const mockUser: User = {
          id: `mock-${mock.role}`,
          email,
          role: mock.role,
          firstName: mock.firstName,
          lastName: mock.lastName,
          phone: '',
          createdAt: new Date(),
          isActive: true,
        };
        localStorage.setItem('user', JSON.stringify(mockUser));
        setUser(mockUser);
        setIsLoading(false);
        return { success: true, role: mock.role };
      }

      setIsLoading(false);
      const msg = err.response?.data?.detail || 'Invalid email or password.';
      return { success: false, message: msg };
    }
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = async () => {
    const refresh = localStorage.getItem('refresh_token');
    const access = localStorage.getItem('access_token');
    if (refresh && access) {
      try {
        await axios.post(`${API}/auth/logout/`, { refresh }, {
          headers: { Authorization: `Bearer ${access}` },
        });
      } catch { /* ignore */ }
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
