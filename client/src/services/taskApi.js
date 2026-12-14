import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch filtered tasks and overall unfiltered summary counts.
 */
export async function fetchTasks(filters = {}) {
  const params = {};
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.search && filters.search.trim()) params.search = filters.search.trim();

  const response = await api.get('/tasks', { params });
  return response.data;
}

/**
 * Create a new incident/task.
 */
export async function createTask(payload) {
  const response = await api.post('/tasks', payload);
  return response.data;
}

/**
 * Update an existing task (supports both full edits and quick status updates).
 */
export async function updateTask(id, payload) {
  const response = await api.put(`/tasks/${id}`, payload);
  return response.data;
}

/**
 * Permanently delete a task by ID.
 */
export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
}

export default api;
