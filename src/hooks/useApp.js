import { useMemo } from 'react';
import { useStore } from '../context/store';
import { analyticsService } from '../services/analyticsService';

export const useClients = () => useStore((s) => s.clients);
export const useCases = () => useStore((s) => s.cases);
export const useMeetings = () => useStore((s) => s.meetings);
export const useRecordings = () => useStore((s) => s.recordings);
export const useTasks = () => useStore((s) => s.tasks);
export const useSettings = () => useStore((s) => s.settings);

export const useLookups = () => {
  const clients = useStore((s) => s.clients);
  const cases = useStore((s) => s.cases);
  const meetings = useStore((s) => s.meetings);
  return useMemo(() => ({
    client: (id) => clients.find((c) => c.id === id),
    caseOf: (id) => cases.find((c) => c.id === id),
    meeting: (id) => meetings.find((m) => m.id === id),
    clientName: (id) => clients.find((c) => c.id === id)?.name || '—',
    caseNumber: (id) => cases.find((c) => c.id === id)?.number || '—',
  }), [clients, cases, meetings]);
};

export const useStats = () => {
  const s = useStore();
  return useMemo(() => analyticsService.stats(s), [s.clients, s.cases, s.meetings, s.recordings, s.notes, s.tasks, s.transcripts]); // eslint-disable-line
};

export const useMeetingBundle = (mid) => {
  const m = useStore((s) => s.meetings.find((x) => x.id === mid));
  const transcript = useStore((s) => s.transcripts[mid]);
  const speakers = useStore((s) => s.speakers[mid]);
  const analysis = useStore((s) => s.analyses[mid]);
  const notes = useStore((s) => s.notes[mid]);
  const processing = useStore((s) => s.processing[mid]);
  const client = useStore((s) => s.clients.find((c) => c.id === m?.clientId));
  const caseObj = useStore((s) => s.cases.find((c) => c.id === m?.caseId));
  const recording = useStore((s) => s.recordings.find((r) => r.meetingId === mid));
  return { meeting: m, transcript: transcript || [], speakers, analysis, notes, processing, client, caseObj, recording };
};
