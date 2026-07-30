import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// API Service Wrapper Methods
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const interviewAPI = {
  // Interview
  create: (data) => api.post('/interviews', data),
  getAll: () => api.get('/interviews'),
  getById: (id) => api.get(`/interviews/${id}`),
  submitAnswer: (id, payload) =>
    api.post(`/interviews/${id}/answer`, payload),
  finish: (id) => api.post(`/interviews/${id}/finish`),
  getDashboardStats: () =>
    api.get('/interviews/dashboard/stats'),

  // Settings
  saveSettings: (data) =>
    api.post('/interviews/settings', data),

  getSettings: () =>
    api.get('/interviews/settings'),
};

export const resumeAPI = {
  upload: (formData) =>
    api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: () => api.get('/resumes'),
};

export const reportAPI = {
  getByInterviewId: (interviewId) => api.get(`/reports/interview/${interviewId}`),
  getAll: () => api.get('/reports'),
};

export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
};

export default api;
