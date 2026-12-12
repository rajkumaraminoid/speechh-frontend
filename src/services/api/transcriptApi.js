import { http } from './httpClient';
// TODO(backend): STT job (Tamil/Tanglish/English). Live events via wsService.
export const transcriptApi = {
  start: (meetingId) => http.post(`/meetings/${meetingId}/transcription`).then((r) => r.data),
  get: (meetingId) => http.get(`/meetings/${meetingId}/transcript`).then((r) => r.data),
  updateSegment: (meetingId, segId, body) => http.patch(`/meetings/${meetingId}/transcript/${segId}`, body).then((r) => r.data),
};
