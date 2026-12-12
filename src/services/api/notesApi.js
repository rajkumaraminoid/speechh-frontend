import { http } from './httpClient';
export const notesApi = {
  generate: (meetingId) => http.post(`/meetings/${meetingId}/notes/generate`).then((r) => r.data),
  get: (meetingId) => http.get(`/meetings/${meetingId}/notes`).then((r) => r.data),
  save: (meetingId, body) => http.put(`/meetings/${meetingId}/notes`, body).then((r) => r.data),
};
