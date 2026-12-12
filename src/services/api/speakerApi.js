import { http } from './httpClient';
// TODO(backend): diarization results + manual speaker mapping
export const speakerApi = {
  get: (meetingId) => http.get(`/meetings/${meetingId}/speakers`).then((r) => r.data),
  update: (meetingId, speakerId, body) => http.patch(`/meetings/${meetingId}/speakers/${speakerId}`, body).then((r) => r.data),
};
