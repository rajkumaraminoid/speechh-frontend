import { getState, setState } from '../context/store';
import { activityService } from './activityService';
import { deleteAudioBlob } from '../utils/audioDb';

const nextId = (ms) => `MT-${Math.max(3000, ...ms.map((m) => parseInt(m.id.split('-')[1], 10) || 0)) + 1}`;

export const meetingService = {
  list: () => getState().meetings,
  get: (id) => getState().meetings.find((m) => m.id === id),
  create(data) {
    const m = { recordingId: null, transcriptStatus: 'Not started', analysisStatus: 'Not started', ...data, id: nextId(getState().meetings), createdAt: new Date().toISOString() };
    setState((s) => ({ meetings: [m, ...s.meetings] }));
    return m;
  },
  update(id, patch) { setState((s) => ({ meetings: s.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)) })); },
  removeSync(id) {
    const m = meetingService.get(id);
    if (m?.recordingId) deleteAudioBlob(m.recordingId).catch(() => {});
    setState((s) => {
      const drop = (o) => { const { [id]: _x, ...rest } = o; return rest; };
      return {
        meetings: s.meetings.filter((x) => x.id !== id),
        recordings: s.recordings.filter((r) => r.meetingId !== id),
        transcripts: drop(s.transcripts), speakers: drop(s.speakers), analyses: drop(s.analyses), notes: drop(s.notes),
        tasks: s.tasks.filter((t) => t.meetingId !== id),
      };
    });
  },
  remove(id) {
    const m = meetingService.get(id);
    meetingService.removeSync(id);
    activityService.log(`Meeting deleted: ${m?.title}`, 'meeting');
  },
  // Derived statuses used across modules
  notesStatus(id) { const n = getState().notes[id]; return n ? n.status : 'No notes'; },
};
