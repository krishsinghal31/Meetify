import api from './api';

export const meetingService = {
  getMeetings: async () => {
    const response = await api.get('/api/meetings');
    return response.data;
  },

  getMeeting: async (id) => {
    const response = await api.get(`/api/meetings/${id}`);
    return response.data;
  },

  createMeeting: async (meetingData) => {
    const response = await api.post('/api/meetings/create', meetingData);
    return response.data;
  },

  updateMeeting: async (id, meetingData) => {
    const response = await api.put(`/api/meetings/${id}`, meetingData);
    return response.data;
  },

  deleteMeeting: async (id) => {
    const response = await api.delete(`/api/meetings/${id}`);
    return response.data;
  },

  /** Body: `{ password?: string }` — meeting code is in the URL. */
  joinMeeting: async ({ meetingCode, password }) => {
    const response = await api.post(`/api/meetings/join/${encodeURIComponent(meetingCode)}`, {
      ...(password ? { password } : {}),
    });
    return response.data;
  },

  leaveMeeting: async (id) => {
    const response = await api.put(`/api/meetings/${id}/leave`);
    return response.data;
  },

  validateMeetingCode: async (meetingCode) => {
    const response = await api.get(`/api/meetings/validate/${encodeURIComponent(meetingCode)}`);
    return response.data;
  },

  inviteParticipant: async (id, email) => {
    const response = await api.post(`/api/meetings/${id}/invite-by-email`, { email });
    return response.data;
  },

  removeParticipant: async (id, userId) => {
    const response = await api.put(`/api/meetings/${id}/remove-participant`, { userId });
    return response.data;
  },

  promoteToHost: async (id, userId) => {
    const response = await api.put(`/api/meetings/${id}/promote/${userId}`);
    return response.data;
  },

  demoteToParticipant: async (id, userId) => {
    const response = await api.put(`/api/meetings/${id}/demote/${userId}`);
    return response.data;
  },

  admitParticipant: async (id, userId) => {
    const response = await api.put(`/api/meetings/${id}/admit/${userId}`);
    return response.data;
  },

  lockMeeting: async (id) => {
    const response = await api.put(`/api/meetings/${id}/lock`);
    return response.data;
  },

  unlockMeeting: async (id) => {
    const response = await api.put(`/api/meetings/${id}/lock`);
    return response.data;
  },

  endMeeting: async (id) => {
    const response = await api.put(`/api/meetings/${id}/end`);
    return response.data;
  },
};
