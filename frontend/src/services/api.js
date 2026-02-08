import axios from 'axios';

/**
 * Axios instance configured for the Task Management API.
 * Uses /api base URL which is proxied to the backend by Vite in development.
 */
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Task API ────────────────────────────────────

/**
 * Fetch all tasks with optional filter parameters.
 * @param {Object} params - Query params: status, priority, search, sortBy, sortDesc
 */
export const getTasks = (params = {}) =>
  api.get('/tasks', { params }).then((res) => res.data);

/**
 * Fetch a single task by ID.
 */
export const getTask = (id) =>
  api.get(`/tasks/${id}`).then((res) => res.data);

/**
 * Create a new task.
 * @param {Object} data - { title, description?, priority?, dueDate? }
 */
export const createTask = (data) =>
  api.post('/tasks', data).then((res) => res.data);

/**
 * Update an existing task (partial update supported).
 * @param {number} id - Task ID
 * @param {Object} data - Fields to update
 */
export const updateTask = (id, data) =>
  api.put(`/tasks/${id}`, data).then((res) => res.data);

/**
 * Toggle task status between Completed and Pending.
 */
export const toggleTask = (id) =>
  api.patch(`/tasks/${id}/toggle`).then((res) => res.data);

/**
 * Reorder tasks by providing new ordered list of IDs.
 * @param {number[]} taskIds - Ordered array of task IDs
 */
export const reorderTasks = (taskIds) =>
  api.put('/tasks/reorder', { taskIds });

/**
 * Delete a task by ID.
 */
export const deleteTask = (id) =>
  api.delete(`/tasks/${id}`);

// ── Auth API ────────────────────────────────────

export const register = (data) =>
  api.post('/auth/register', data).then((res) => res.data);

export const login = (data) =>
  api.post('/auth/login', data).then((res) => res.data);

export default api;
