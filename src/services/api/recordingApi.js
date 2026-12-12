import { http, crud } from './httpClient';

export const recordingApi = {
  ...crud('recordings'),
  /** Creates the meeting and stores the audio in one request (multipart: `meta` JSON + `file`). */
  create: (formData) => http.post('/recordings', formData, { headers: { 'Content-Type': undefined }, timeout: 10 * 60 * 1000 }).then((r) => r.data),
  /** Audio needs the Authorization header, so it is fetched as a Blob rather than used as a bare <audio src>. */
  audioBlob: (id) => http.get(`/recordings/${id}/audio`, { responseType: 'blob', timeout: 10 * 60 * 1000 }).then((r) => r.data),
};
