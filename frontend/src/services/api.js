import axios from 'axios';

// Support both Vite (import.meta.env) and Jest (process.env) environments
const getApiBaseUrl = () => {
  if (typeof import !== 'undefined' && import.meta && import.meta.env) {
    return import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
  }
  // Fallback for Jest/test environment
  return process.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const userService = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  searchUsers: async (search, page = 0, size = 10, sortBy = 'id', sortDir = 'asc') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('page', page);
    params.append('size', size);
    params.append('sortBy', sortBy);
    params.append('sortDir', sortDir);
    
    const response = await api.get(`/users?${params.toString()}`);
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  createUser: async (user) => {
    const response = await api.post('/users', user);
    return response.data;
  },

  updateUser: async (id, user) => {
    const response = await api.put(`/users/${id}`, user);
    return response.data;
  },

  deleteUser: async (id) => {
    await api.delete(`/users/${id}`);
  },
};

export default api;

