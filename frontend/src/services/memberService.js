import api from './api';

export const memberService = {
  // Admin endpoints
  getAllMembers: async (params = {}) => {
    const response = await api.get('/members', { params });
    return response.data;
  },

  getMemberById: async (id) => {
    const response = await api.get(`/members/${id}`);
    return response.data;
  },

  createMember: async (memberData) => {
    const response = await api.post('/members', memberData);
    return response.data;
  },

  updateMember: async (id, memberData) => {
    const response = await api.put(`/members/${id}`, memberData);
    return response.data;
  },

  toggleMemberStatus: async (id) => {
    const response = await api.put(`/members/${id}/toggle-status`);
    return response.data;
  },

  deleteMember: async (id) => {
    const response = await api.delete(`/members/${id}`);
    return response.data;
  },

  // Logged-in member portal endpoints
  getMyIssuedBooks: async () => {
    const response = await api.get('/members/me/books');
    return response.data;
  },

  getMyHistory: async () => {
    const response = await api.get('/members/me/history');
    return response.data;
  },

  getMyFines: async () => {
    const response = await api.get('/members/me/fines');
    return response.data;
  },
};
