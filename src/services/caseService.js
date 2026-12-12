import { getState, setState } from '../context/store';
import { activityService } from './activityService';
import { meetingService } from './meetingService';
import { USE_MOCK } from './api/httpClient';
import { caseApi } from './api/caseApi';

const nextNumber = (cases) => {
  const max = Math.max(0, ...cases.map((c) => parseInt(c.number.split('-')[2], 10) || 0));
  return `CS-${new Date().getFullYear()}-${String(Math.max(max, 183) + 1).padStart(4, '0')}`;
};
const wire = (o) => ({ title: o.title, clientId: o.clientId, advocate: o.advocate || '', type: o.type || '', court: o.court || '', status: o.status || 'Open', description: o.description || '', importantDates: o.importantDates || [], documents: o.documents || [] });

export const caseService = {
  list: () => getState().cases,
  get: (id) => getState().cases.find((c) => c.id === id),
  async create(data) {
    const c = USE_MOCK
      ? { importantDates: [], documents: [], ...data, id: `cs_${Date.now().toString(36)}`, number: nextNumber(getState().cases), createdAt: new Date().toISOString() }
      : await caseApi.create(wire(data));
    setState((s) => ({ cases: [c, ...s.cases] }));
    activityService.log(`Case created: ${c.number}`, 'case');
    return c;
  },
  async update(id, patch) {
    const next = USE_MOCK ? patch : await caseApi.update(id, wire({ ...caseService.get(id), ...patch })); // PUT needs the full object
    setState((s) => ({ cases: s.cases.map((c) => (c.id === id ? { ...c, ...next } : c)) }));
    activityService.log(`Case updated: ${caseService.get(id)?.number}`, 'case');
  },
  removeSync(id) { // local cascade only (server does its own)
    getState().meetings.filter((m) => m.caseId === id).forEach((m) => meetingService.removeSync(m.id));
    setState((s) => ({ cases: s.cases.filter((c) => c.id !== id), tasks: s.tasks.filter((t) => t.caseId !== id) }));
  },
  async remove(id) {
    const c = caseService.get(id);
    if (!USE_MOCK) await caseApi.remove(id);
    caseService.removeSync(id);
    activityService.log(`Case deleted: ${c?.number}`, 'case');
  },
};
