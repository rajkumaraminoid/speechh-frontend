import { getState, setState } from '../context/store';
import { activityService } from './activityService';
import { caseService } from './caseService';
import { USE_MOCK } from './api/httpClient';
import { clientApi } from './api/clientApi';

const nextId = (clients) => `CL-${Math.max(1000, ...clients.map((c) => parseInt(c.id.split('-')[1], 10) || 0)) + 1}`;
const FIELDS = ['name', 'email', 'phone', 'dob', 'gender', 'occupation', 'address', 'idProof'];
const wire = (o) => ({ ...Object.fromEntries(FIELDS.map((k) => [k, (o[k] ?? '').toString()])), status: o.status || 'Active' });

// All mutating methods are async so callers work unchanged in mock mode and API mode.
export const clientService = {
  list: () => getState().clients,
  get: (id) => getState().clients.find((c) => c.id === id),
  async create(data) {
    const client = USE_MOCK ? { ...data, id: nextId(getState().clients), createdAt: new Date().toISOString() } : await clientApi.create(wire(data));
    setState((s) => ({ clients: [client, ...s.clients] }));
    activityService.log(`Client created: ${client.name}`, 'client');
    return client;
  },
  async update(id, patch) {
    const next = USE_MOCK ? patch : await clientApi.update(id, wire({ ...clientService.get(id), ...patch }));
    setState((s) => ({ clients: s.clients.map((c) => (c.id === id ? { ...c, ...next } : c)) }));
    activityService.log(`Client updated: ${patch.name || id}`, 'client');
  },
  async remove(id) {
    const c = clientService.get(id);
    if (!USE_MOCK) await clientApi.remove(id); // server cascades cases/meetings/recordings and deletes audio files
    getState().cases.filter((x) => x.clientId === id).forEach((x) => caseService.removeSync(x.id));
    setState((s) => ({ clients: s.clients.filter((x) => x.id !== id), tasks: s.tasks.filter((t) => t.clientId !== id) }));
    activityService.log(`Client deleted: ${c?.name}`, 'client');
  },
};
