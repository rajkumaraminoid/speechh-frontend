import { getState, setState } from '../context/store';
import { activityService } from './activityService';
import { uid } from '../utils/format';
import { API_MODE } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';

export const actionItemService = {
  list: () => getState().tasks,
  async create(data) {
    if (API_MODE) {
      const t = await phaseAApi.createActionItem({
        meeting_id: data.meetingId || null,
        client_id: data.clientId || null,
        case_id: data.caseId || null,
        title: data.title,
        assignee: data.assignee || '',
        due_date: data.dueDate || '',
        priority: data.priority || 'Medium',
        status: data.status || 'Pending',
      });
      setState((s) => ({ tasks: [t, ...s.tasks] }));
      activityService.log(`Task created: ${t.title}`, 'task');
      return t;
    }
    const t = { source: 'Manual', status: 'Pending', ...data, id: uid('task'), createdAt: new Date().toISOString() };
    setState((s) => ({ tasks: [t, ...s.tasks] }));
    activityService.log(`Task created: ${t.title}`, 'task');
    return t;
  },
  async update(id, patch) {
    if (API_MODE) {
      const updated = await phaseAApi.updateActionItem(id, patch);
      setState((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
      return updated;
    }
    setState((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  },
  async toggleComplete(id) {
    const cur = getState().tasks.find((t) => t.id === id);
    if (!cur) return;
    const nextStatus = cur.status === 'Completed' ? 'Pending' : 'Completed';
    if (API_MODE) {
      const updated = await phaseAApi.updateActionItem(id, { status: nextStatus });
      setState((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
      return updated;
    }
    setState((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)) }));
  },
  async remove(id) {
    if (API_MODE) await phaseAApi.deleteActionItem(id);
    setState((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
  },
};
