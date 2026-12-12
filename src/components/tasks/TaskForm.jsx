import { useState } from 'react';
import { Field, Select, TextArea, TextInput } from '../common/FormFields';
import Combobox from '../common/Combobox';
import { clientService } from '../../services/clientService';
import { caseService } from '../../services/caseService';
import { useCases, useClients } from '../../hooks/useApp';
import { ADVOCATES, TASK_PRIORITIES, TASK_STATUSES } from '../../utils/constants';
import { toDateInput } from '../../utils/format';
import { required } from '../../utils/validators';

export default function TaskForm({ initial, onSubmit, formId = 'task-form' }) {
  const clients = useClients(); const cases = useCases();
  const [v, setV] = useState({ title: '', description: '', clientId: '', caseId: '', assignee: ADVOCATES[0], priority: 'Medium', status: 'Pending', ...initial, dueDate: toDateInput(initial?.dueDate) || '' });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!required(v.title)) er.title = 'Enter a task title.';
    if (!v.dueDate) er.dueDate = 'Choose a due date.';
    if (!required(v.assignee)) er.assignee = 'Assign the task to someone.';
    setErr(er);
    if (!Object.keys(er).length) onSubmit({ ...v, title: v.title.trim(), dueDate: new Date(`${v.dueDate}T10:00:00`).toISOString() });
  };
  return (
    <form id={formId} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Task title" required error={err.title} className="sm:col-span-2"><TextInput value={v.title} onChange={set('title')} error={err.title} autoFocus /></Field>
      <Field label="Description" className="sm:col-span-2"><TextArea rows={3} value={v.description} onChange={set('description')} /></Field>
      <Field label="Client">
        <Combobox
          value={v.clientId}
          onChange={(val) => setV((x) => ({ ...x, clientId: val, caseId: '' }))}
          placeholder="— None —"
          options={clients.map((c) => ({ value: c.id, label: c.name }))}
          onCreate={async (name) => {
            const c = await clientService.create({ name, email: '', phone: '', status: 'Active' });
            return { value: c.id, label: c.name };
          }}
        />
      </Field>
      <Field label="Case">
        <Combobox
          value={v.caseId}
          onChange={(val) => setV((x) => ({ ...x, caseId: val }))}
          placeholder="— None —"
          options={cases.filter((c) => !v.clientId || c.clientId === v.clientId).map((c) => ({ value: c.id, label: `${c.number} – ${c.title}` }))}
          onCreate={v.clientId ? async (title) => {
            const cs = await caseService.create({ title, clientId: v.clientId, status: 'Open', description: title });
            return { value: cs.id, label: `${cs.number} – ${cs.title}` };
          } : undefined}
        />
      </Field>
      <Field label="Assigned to" required error={err.assignee}><TextInput value={v.assignee} onChange={set('assignee')} error={err.assignee} list="assignees" /><datalist id="assignees">{[...ADVOCATES, 'Client', 'Clerk – Murali'].map((a) => <option key={a} value={a} />)}</datalist></Field>
      <Field label="Due date" required error={err.dueDate}><TextInput type="date" value={v.dueDate} onChange={set('dueDate')} error={err.dueDate} /></Field>
      <Field label="Priority"><Select value={v.priority} onChange={set('priority')} options={TASK_PRIORITIES} /></Field>
      <Field label="Status"><Select value={v.status} onChange={set('status')} options={TASK_STATUSES} /></Field>
    </form>
  );
}
