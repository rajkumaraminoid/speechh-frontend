import { http } from './httpClient';
// TODO(backend): LLM analysis job (summary, facts, dates, contradictions, tasks)
export const aiAnalysisApi = {
  start: (meetingId) => http.post(`/meetings/${meetingId}/analysis`).then((r) => r.data),
  get: (meetingId) => http.get(`/meetings/${meetingId}/analysis`).then((r) => r.data),
  update: (meetingId, body) => http.put(`/meetings/${meetingId}/analysis`, body).then((r) => r.data),
};
