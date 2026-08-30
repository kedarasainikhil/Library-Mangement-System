import api from './api';

export const reportService = {
  getDashboardStats: async () => {
    const response = await api.get('/reports/dashboard');
    return response.data;
  },

  getDetailedReports: async (params = {}) => {
    const response = await api.get('/reports/detailed', { params });
    return response.data;
  },

  exportCsv: async (type) => {
    const response = await api.get(`/reports/export/${type}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
