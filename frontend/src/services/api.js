import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('adminUser');
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

export const propertyAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getFeatured: (limit) => api.get('/properties/featured', { params: { limit } }),
  getById: (id) => api.get(`/properties/${id}`),
  getBySlug: (slug) => api.get(`/properties/slug/${slug}`),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
  updateStatus: (id, status) => api.patch(`/properties/${id}/status`, { status }),
  getStats: () => api.get('/properties/stats'),
};

export const categoryAPI = {
  getAll: (includeInactive) => api.get('/categories', { params: { includeInactive } }),
  getById: (id) => api.get(`/categories/${id}`),
  getBySlug: (slug) => api.get(`/categories/slug/${slug}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const inquiryAPI = {
  create: (data) => api.post('/inquiries', data),
  getAll: (params) => api.get('/inquiries', { params }),
  getById: (id) => api.get(`/inquiries/${id}`),
  updateStatus: (id, data) => api.patch(`/inquiries/${id}/status`, data),
  delete: (id) => api.delete(`/inquiries/${id}`),
  getStats: () => api.get('/inquiries/stats'),
};

export const viewingRequestAPI = {
  create: (data) => api.post('/viewing-requests', data),
  getAll: (params) => api.get('/viewing-requests', { params }),
  getById: (id) => api.get(`/viewing-requests/${id}`),
  updateStatus: (id, data) => api.patch(`/viewing-requests/${id}/status`, data),
  delete: (id) => api.delete(`/viewing-requests/${id}`),
  getStats: () => api.get('/viewing-requests/stats'),
};

export const settingsAPI = {
  getPublic: () => api.get('/settings/public'),
  getAll: () => api.get('/settings'),
  getByKey: (key) => api.get(`/settings/${key}`),
  create: (data) => api.post('/settings', data),
  update: (key, data) => api.put(`/settings/${key}`, data),
  updateBulk: (data) => api.post('/settings/bulk', data),
  delete: (key) => api.delete(`/settings/${key}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getQuickStats: () => api.get('/dashboard/quick-stats'),
};

export const uploadAPI = {
  images: (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return api.post('/uploads/images', formData, {
      headers: { 'Content-Type': undefined }
    });
  }
};

export default api;