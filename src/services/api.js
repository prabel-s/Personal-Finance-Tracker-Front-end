import axiosClient from './axiosClient';

const api = {
  auth: {
    login: async (username, password) => {
      const response = await axiosClient.post('/api/auth/login/', { username, password });
      return response.data;
    },
    register: async (userData) => {
      const response = await axiosClient.post('/api/auth/register/', userData);
      return response.data;
    },
    logout: async (refreshToken) => {
      const response = await axiosClient.post('/api/auth/logout/', { refresh: refreshToken });
      return response.data;
    },
    getProfile: async () => {
      const response = await axiosClient.get('/api/auth/profile/');
      return response.data;
    },
    updateProfile: async (data) => {
      const response = await axiosClient.put('/api/auth/profile/', data);
      return response.data;
    },
    changePassword: async (data) => {
      const response = await axiosClient.post('/api/auth/change-password/', data);
      return response.data;
    },
    resetPassword: async (email) => {
      const response = await axiosClient.post('/api/auth/password-reset/', { email });
      return response.data;
    },
    resetPasswordConfirm: async (data) => {
      const response = await axiosClient.post('/api/auth/password-reset-confirm/', data);
      return response.data;
    },
  },
  transactions: {
    list: async (params) => {
      const response = await axiosClient.get('/api/transactions/', { params });
      return response.data;
    },
    get: async (id) => {
      const response = await axiosClient.get(`/api/transactions/${id}/`);
      return response.data;
    },
    create: async (data) => {
      const response = await axiosClient.post('/api/transactions/', data);
      return response.data;
    },
    update: async (id, data) => {
      const response = await axiosClient.put(`/api/transactions/${id}/`, data);
      return response.data;
    },
    delete: async (id) => {
      const response = await axiosClient.delete(`/api/transactions/${id}/`);
      return response.data;
    },
  },
  budgets: {
    list: async (params) => {
      const response = await axiosClient.get('/api/budgets/', { params });
      return response.data;
    },
    create: async (data) => {
      const response = await axiosClient.post('/api/budgets/', data);
      return response.data;
    },
    update: async (id, data) => {
      const response = await axiosClient.put(`/api/budgets/${id}/`, data);
      return response.data;
    },
    delete: async (id) => {
      const response = await axiosClient.delete(`/api/budgets/${id}/`);
      return response.data;
    },
  },
  dashboard: {
    getSummary: async () => {
      const response = await axiosClient.get('/api/dashboard/summary/');
      return response.data;
    },
  },
  reports: {
    getData: async (params) => {
      const response = await axiosClient.get('/api/reports/', { params });
      return response.data;
    },
    // The export download will need direct access or token query param in some cases,
    // but since we are doing browser download, we can fetch it with axios as blob or trigger it.
    // Let's implement helper to download blob.
    exportFile: async (params) => {
      const response = await axiosClient.get('/api/reports/export/', {
        params,
        responseType: 'blob'
      });
      return response;
    }
  }
};

export default api;
