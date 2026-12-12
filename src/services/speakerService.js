import { getState, setState } from '../context/store';
import { unassignedSpeakers } from '../data/generators';
import { transcriptService } from './transcriptService';
import { API_MODE } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';

export const speakerService = {
  get: (mid) => getState().speakers[mid] || unassignedSpeakers(),
  async update(mid, sid, patch) {
    const cur = getState().speakers[mid] || unassignedSpeakers();
    const next = { ...cur, [sid]: { ...cur[sid], ...patch } };
    if (API_MODE) await phaseAApi.saveSpeakers(mid, next);
    setState((s) => ({ speakers: { ...s.speakers, [mid]: next } }));
  },
  reassignSegment(mid, segId, speakerId) { transcriptService.updateSegment(mid, segId, { speaker: speakerId }); },
  counts(mid) {
    const out = { S1: 0, S2: 0, S3: 0 };
    transcriptService.get(mid).forEach((g) => { out[g.speaker] = (out[g.speaker] || 0) + 1; });
    return out;
  },
};
