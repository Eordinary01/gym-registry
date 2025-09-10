import api from './auth';

export const memberAPI = {
  // Get all members with pagination and filtering
  getMembers: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/members?${queryParams}`);
    return response.data;
  },

  // Get single member by ID
  getMember: async (id) => {
    const response = await api.get(`/members/${id}`);
    return response.data;
  },

  // Create new member
  createMember: async (memberData) => {
    const response = await api.post('/members', memberData);
    return response.data;
  },

  // Update member
  updateMember: async (id, memberData) => {
    const response = await api.put(`/members/${id}`, memberData);
    return response.data;
  },

  // Update member plan
  updateMemberPlan: async (id, planData) => {
    const response = await api.put(`/members/${id}/plan`, planData);
    return response.data;
  },

  // Update member physical stats
  updateMemberStats: async (id, statsData) => {
    const response = await api.put(`/members/${id}/stats`, statsData);
    return response.data;
  },

  // Delete member
  deleteMember: async (id) => {
    const response = await api.delete(`/members/${id}`);
    return response.data;
  },

  // Get members with expiring plans
  getExpiringMembers: async (days = 7) => {
    const response = await api.get(`/members/expiring?days=${days}`);
    return response.data;
  },

  // Get gym statistics
  getGymStats: async () => {
    const response = await api.get('/members/stats');
    return response.data;
  },

  // Bulk update member status
  bulkUpdateStatus: async (memberIds, status) => {
    const response = await api.patch('/members/bulk/status', {
      memberIds,
      status
    });
    return response.data;
  }
};
