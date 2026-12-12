import { getState, setState } from '../context/store';
import { meetingService } from './meetingService';
import { activityService } from './activityService';
import { generateTranscript, unassignedSpeakers } from '../data/generators';
import { API_MODE } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const setProc = (id, v) => setState((s) => ({ processing: { ...s.processing, [id]: v } }));

export const transcriptService = {
  get: (mid) => getState().transcripts[mid] || [],

  /** SIMULATED transcription – inserts scripted sample transcript. No speech recognition happens. */
  async simulate(mid, provider = 'sarvam', numSpeakers = 2) {
    const m = meetingService.get(mid);
    if (!m) return;
    if (API_MODE) {
      setProc(mid, { stage: 'Transcribing audio (Sarvam AI)', progress: 50 });
      try {
        const res = await phaseAApi.transcribe(mid, provider, numSpeakers);
        const segs = res.segments || [];
        setState((s) => ({ transcripts: { ...s.transcripts, [mid]: segs }, speakers: { ...s.speakers, [mid]: s.speakers[mid] || unassignedSpeakers() } }));
        meetingService.update(mid, { transcriptStatus: 'Completed' });
        activityService.log(`Transcript generated (Sarvam AI): ${m.title}`, 'transcript');
        activityService.notify(`Transcript ready: ${m.title}`, '/transcriptions');
      } finally {
        setProc(mid, null);
      }
      return;
    }
    meetingService.update(mid, { transcriptStatus: 'Processing' });
    for (const p of [15, 40, 70, 100]) { setProc(mid, { stage: 'Transcription (demo)', progress: p }); await wait(650); }
    const c = getState().cases.find((x) => x.id === m.caseId);
    const base = generateTranscript(m, c);
    const last = base[base.length - 1].start + 20;
    const scale = m.durationSec > 0 && m.durationSec < last ? m.durationSec / last : 1;
    const segs = generateTranscript(m, c, scale);
    if (API_MODE) await phaseAApi.saveTranscript(mid, 'Tamil + English', segs);
    setState((s) => ({ transcripts: { ...s.transcripts, [mid]: segs }, speakers: { ...s.speakers, [mid]: s.speakers[mid] || unassignedSpeakers() } }));
    meetingService.update(mid, { transcriptStatus: 'Completed' });
    setProc(mid, null);
    activityService.log(`Transcript generated (demo): ${m.title}`, 'transcript');
    activityService.notify(`Demo transcript ready: ${m.title}`, '/transcriptions');
  },

  async updateSegment(mid, segId, patch) {
    const next = (getState().transcripts[mid] || []).map((g) => (g.id === segId ? { ...g, ...patch } : g));
    if (API_MODE) await phaseAApi.saveTranscript(mid, 'Tamil + English', next);
    setState((s) => ({ transcripts: { ...s.transcripts, [mid]: next } }));
  },
  async removeSegment(mid, segId) {
    const next = (getState().transcripts[mid] || []).filter((g) => g.id !== segId);
    if (API_MODE) await phaseAApi.saveTranscript(mid, 'Tamil + English', next);
    setState((s) => ({ transcripts: { ...s.transcripts, [mid]: next } }));
  },
};
