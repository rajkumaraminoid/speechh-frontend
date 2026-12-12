import { getState, setState } from '../context/store';
import { meetingService } from './meetingService';
import { activityService } from './activityService';
import { unassignedSpeakers } from '../data/generators';
import { saveAudioBlob, getAudioBlob, deleteAudioBlob } from '../utils/audioDb';
import { USE_MOCK } from './api/httpClient';
import { recordingApi } from './api/recordingApi';

const extFor = (mime = '') => (mime.includes('ogg') ? 'ogg' : mime.includes('mp4') ? 'm4a' : mime.includes('wav') ? 'wav' : mime.includes('mpeg') ? 'mp3' : 'webm');

export const recordingService = {
  list: () => getState().recordings,
  get: (id) => getState().recordings.find((r) => r.id === id),
  /** MOCK: IndexedDB. API: authenticated download from the server. */
  getBlob: (id) => (USE_MOCK ? getAudioBlob(id) : recordingApi.audioBlob(id)),

  /** Saves a REAL recorded blob (MediaRecorder) + creates the meeting entry. */
  async saveFromStudio({ meta, blob, durationSec, mimeType }) {
    let meeting; let rec;
    if (USE_MOCK) {
      meeting = meetingService.create({ title: meta.title, clientId: meta.clientId, caseId: meta.caseId, type: meta.type, date: new Date().toISOString(), durationSec, participants: meta.participants, consent: meta.consent });
      rec = { id: `rec_${Date.now().toString(36)}`, meetingId: meeting.id, title: meta.title, durationSec, createdAt: new Date().toISOString(), hasAudio: true, mimeType, size: blob.size, source: 'browser', status: 'Saved' };
      await saveAudioBlob(rec.id, blob);
    } else {
      const fd = new FormData();
      fd.append('meta', JSON.stringify({ title: meta.title, clientId: meta.clientId, caseId: meta.caseId, type: meta.type, participants: meta.participants, consent: !!meta.consent, durationSec }));
      fd.append('file', new File([blob], `meeting.${extFor(mimeType)}`, { type: mimeType }));
      ({ meeting, recording: rec } = await recordingApi.create(fd));
      meeting = { ...meeting, transcriptStatus: 'Not started', analysisStatus: 'Not started' };
    }
    setState((s) => ({
      meetings: USE_MOCK ? s.meetings : [meeting, ...s.meetings],
      recordings: [rec, ...s.recordings],
      speakers: { ...s.speakers, [meeting.id]: meta.speakers || unassignedSpeakers() },
    }));
    if (USE_MOCK) meetingService.update(meeting.id, { recordingId: rec.id });
    activityService.log(`Meeting recorded: ${meta.title}`, 'recording');
    return { meeting: meetingService.get(meeting.id), recording: rec };
  },

  async remove(id) {
    const rec = recordingService.get(id);
    if (USE_MOCK) await deleteAudioBlob(id).catch(() => {}); else await recordingApi.remove(id);
    setState((s) => ({ recordings: s.recordings.filter((r) => r.id !== id) }));
    if (rec) meetingService.update(rec.meetingId, { recordingId: null });
    activityService.log(`Recording deleted: ${rec?.title}`, 'recording');
  },
};
