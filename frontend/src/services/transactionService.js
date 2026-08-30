import api from './api';

export const transactionService = {
  issueBook: async (issueData) => {
    const response = await api.post('/issues', issueData);
    return response.data;
  },

  getAllIssues: async (params = {}) => {
    const response = await api.get('/issues', { params });
    return response.data;
  },

  getActiveIssues: async (params = {}) => {
    const response = await api.get('/issues/active', { params });
    return response.data;
  },

  previewFine: async (issueId, returnDate) => {
    const response = await api.get(`/returns/preview/${issueId}`, {
      params: { return_date: returnDate },
    });
    return response.data;
  },

  processReturn: async (issueId, returnData) => {
    const response = await api.post(`/returns/${issueId}`, returnData);
    return response.data;
  },

  updateFineStatus: async (issueId, fineStatus) => {
    const response = await api.put(`/returns/${issueId}/fine-status`, { fine_status: fineStatus });
    return response.data;
  },
};
