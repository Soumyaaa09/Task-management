import api from './api';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const assertTaskId = (id) => {
  if (!id || id === 'undefined' || !UUID_REGEX.test(id)) {
    throw new Error('Invalid task ID');
  }
};

export const taskService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/tasks', { params });
    return data;
  },

  getById: async (id) => {
    assertTaskId(id);
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  create: async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    return data;
  },

  update: async (id, taskData) => {
    assertTaskId(id);
    const { data } = await api.put(`/tasks/${id}`, taskData);
    return data;
  },

  delete: async (id) => {
    assertTaskId(id);
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};
