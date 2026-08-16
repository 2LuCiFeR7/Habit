import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('habitflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry / unauth
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('habitflow_token');
      localStorage.removeItem('habitflow_user');
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login/', credentials);
    if (response.data.access) {
      localStorage.setItem('habitflow_token', response.data.access);
      localStorage.setItem('habitflow_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register/', userData);
    if (response.data.access) {
      localStorage.setItem('habitflow_token', response.data.access);
      localStorage.setItem('habitflow_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('habitflow_token');
    localStorage.removeItem('habitflow_user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('habitflow_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => localStorage.getItem('habitflow_token'),
};

export const habitService = {
  getWeekHabits: async (startDateStr) => {
    const url = startDateStr ? `/habits/week/?start=${startDateStr}` : '/habits/week/';
    const response = await api.get(url);
    return response.data;
  },

  getAllHabits: async () => {
    const response = await api.get('/habits/');
    return response.data;
  },

  getTodayReminders: async () => {
    const response = await api.get('/habits/reminders/today/');
    return response.data;
  },

  createHabit: async (habitData) => {
    // habitData can be string or object
    const payload = typeof habitData === 'string' ? { name: habitData } : habitData;
    const response = await api.post('/habits/', payload);
    return response.data;
  },

  updateHabit: async (id, habitData) => {
    const response = await api.patch(`/habits/${id}/`, habitData);
    return response.data;
  },

  deleteHabit: async (id) => {
    const response = await api.delete(`/habits/${id}/`);
    return response.data;
  },

  toggleHabitLog: async (habitId, dateStr) => {
    const response = await api.post(`/habits/${habitId}/toggle/`, { date: dateStr });
    return response.data;
  },
};

export const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard/');
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get('/admin/users/');
    return response.data;
  },

  getUserDetail: async (userId) => {
    const response = await api.get(`/admin/users/${userId}/`);
    return response.data;
  },
};

export default api;
