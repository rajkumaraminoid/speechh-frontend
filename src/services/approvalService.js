import { getState } from '../context/store';
import { notesService } from './notesService';

export const approvalService = {
  list(status) {
    const { notes, meetings, clients, cases } = getState();
    return Object.values(notes)
      .filter((n) => !status || n.status === status)
      .map((n) => {
        const meeting = meetings.find((m) => m.id === n.meetingId);
        return { note: n, meeting, client: clients.find((c) => c.id === meeting?.clientId), caseObj: cases.find((c) => c.id === meeting?.caseId) };
      })
      .filter((x) => x.meeting);
  },
  approve: (mid, comment) => notesService.decide(mid, 'approve', comment),
  reject: (mid, comment) => notesService.decide(mid, 'reject', comment),
  requestRegeneration: (mid, comment) => notesService.requestRegeneration(mid, comment),
};
