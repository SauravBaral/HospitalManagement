// API Service for Django Backend Integration
import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '30000');

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any; // eslint-disable-line @typescript-eslint/no-explicit-any

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('access_token', access);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login/', { email, password }),

  logout: () =>
    api.post('/auth/logout/'),

  refreshToken: (refresh: string) =>
    api.post('/auth/token/refresh/', { refresh }),

  getCurrentUser: () =>
    api.get('/auth/user/'),
};

export const patientsAPI = {
  getAll: () => api.get('/patients/'),
  getById: (id: string) => api.get(`/patients/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/patients/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/patients/${id}/`, data),
  delete: (id: string) => api.delete(`/patients/${id}/`),
};

export const doctorsAPI = {
  getAll: () => api.get('/doctors/'),
  getById: (id: string) => api.get(`/doctors/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/doctors/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/doctors/${id}/`, data),
  delete: (id: string) => api.delete(`/doctors/${id}/`),
};

export const appointmentsAPI = {
  getAll: () => api.get('/appointments/'),
  getById: (id: string) => api.get(`/appointments/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/appointments/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/appointments/${id}/`, data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/appointments/${id}/`, { status }),
  delete: (id: string) => api.delete(`/appointments/${id}/`),
};

export const billsAPI = {
  getAll: () => api.get('/bills/'),
  getById: (id: string) => api.get(`/bills/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/bills/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/bills/${id}/`, data),
  updateStatus: (id: string, status: string, paymentMethod?: string) =>
    api.patch(`/bills/${id}/`, { status, payment_method: paymentMethod }),
  delete: (id: string) => api.delete(`/bills/${id}/`),
};

export const medicalRecordsAPI = {
  getAll: () => api.get('/medical-records/'),
  getById: (id: string) => api.get(`/medical-records/${id}/`),
  getByPatient: (patientId: string) => api.get(`/medical-records/?patient=${patientId}`),
  create: (data: Record<string, unknown>) => api.post('/medical-records/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/medical-records/${id}/`, data),
  delete: (id: string) => api.delete(`/medical-records/${id}/`),
};

export const prescriptionsAPI = {
  getAll: () => api.get('/prescriptions/'),
  getById: (id: string) => api.get(`/prescriptions/${id}/`),
  getByPatient: (patientId: string) => api.get(`/prescriptions/?patient=${patientId}`),
  create: (data: Record<string, unknown>) => api.post('/prescriptions/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/prescriptions/${id}/`, data),
  delete: (id: string) => api.delete(`/prescriptions/${id}/`),
};

export const departmentsAPI = {
  getAll: () => api.get('/departments/'),
  getById: (id: string) => api.get(`/departments/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/departments/', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/departments/${id}/`, data),
  delete: (id: string) => api.delete(`/departments/${id}/`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats/'),
  getRecentActivity: () => api.get('/dashboard/recent-activity/'),
};

export default api;
