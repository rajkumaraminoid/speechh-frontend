import { http } from './httpClient';
export const approvalApi = {
  list: (status) => http.get('/approvals', { params: { status } }).then((r) => r.data),
  decide: (meetingId, decision, comment) => http.post(`/meetings/${meetingId}/notes/${decision}`, { comment }).then((r) => r.data),
  history: (meetingId) => http.get(`/meetings/${meetingId}/notes/history`).then((r) => r.data),
};
