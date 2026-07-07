import api from './axios';

// ---------- Auth ----------
export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
};

// ---------- User / Profile ----------
export const userAPI = {
  updateProfile: (payload) => api.put('/users/profile', payload),
  changePassword: (payload) => api.put('/users/change-password', payload),
};

// ---------- Subjects ----------
export const subjectAPI = {
  getAll: () => api.get('/subjects'),
  getOne: (id) => api.get(`/subjects/${id}`),
  create: (payload) => api.post('/subjects', payload),
  update: (id, payload) => api.put(`/subjects/${id}`, payload),
  remove: (id) => api.delete(`/subjects/${id}`),
};

// ---------- Tasks ----------
export const taskAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (payload) => api.post('/tasks', payload),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  toggleComplete: (id) => api.patch(`/tasks/${id}/complete`),
  remove: (id) => api.delete(`/tasks/${id}`),
};

// ---------- Study Sessions ----------
export const sessionAPI = {
  getAll: (params) => api.get('/sessions', { params }),
  getOne: (id) => api.get(`/sessions/${id}`),
  create: (payload) => api.post('/sessions', payload),
  update: (id, payload) => api.put(`/sessions/${id}`, payload),
  remove: (id) => api.delete(`/sessions/${id}`),
};

// ---------- Notes ----------
export const noteAPI = {
  getAll: (params) => api.get('/notes', { params }),
  getOne: (id) => api.get(`/notes/${id}`),
  create: (payload) => api.post('/notes', payload),
  update: (id, payload) => api.put(`/notes/${id}`, payload),
  remove: (id) => api.delete(`/notes/${id}`),
};

// ---------- Dashboard / Analytics ----------
export const dashboardAPI = {
  summary: () => api.get('/dashboard/summary'),
  weeklyStudyHours: () => api.get('/dashboard/study-hours-weekly'),
  monthlyStudyHours: () => api.get('/dashboard/study-hours-monthly'),
  taskCompletion: () => api.get('/dashboard/task-completion'),
  subjectDistribution: () => api.get('/dashboard/subject-distribution'),
  productivity: () => api.get('/dashboard/productivity'),
};
