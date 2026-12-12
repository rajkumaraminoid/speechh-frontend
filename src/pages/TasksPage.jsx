import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import IconButton from '../components/common/IconButton';
import Tabs from '../components/common/Tabs';
import { Select } from '../components/common/FormFields';
import TaskForm from '../components/tasks/TaskForm';
import { useCases, useLookups, useTasks } from '../hooks/useApp';
import { actionItemService } from '../services/actionItemService';
import { useUI } from '../context/UIContext';
import { fmtDate, isOverdue } from '../utils/format';
import { TASK_PRIORITIES } from '../utils/constants';

export default function TasksPage() {
  const tasks = useTasks(); const cases = useCases(); const { clientName, caseNumber } = useLookups();
  const [sp, setSp] = useSearchParams();
  const { confirm, toast } = useUI();
  const [view, setView] = useState('all');
  const [q, setQ] = useState(''); const [pri, setPri] = useState(''); const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const highlight = sp.get('task'); const meetingFilter = sp.get('meeting');
  useEffect(() => { if (highlight) { const t = tasks.find((x) => x.id === highlight); if (t) setQ(t.title); } }, []); // eslint-disable-line

  const soon = (t) => t.status !== 'Completed' && !isOverdue(t) && new Date(t.dueDate) <= new Date(Date.now() + 7 * 864e5);
  const counts = { all: tasks.length, overdue: tasks.filter(isOverdue).length, upcoming: tasks.filter(soon).length, done: tasks.filter((t) => t.status === 'Completed').length };
  const rows = useMemo(() => tasks.filter((t) => {
    if (meetingFilter && t.meetingId !== meetingFilter) return false;
    if (view === 'overdue' && !isOverdue(t)) return false;
    if (view === 'upcoming' && !soon(t)) return false;
    if (view === 'done' && t.status !== 'Completed') return false;
    if (pri && t.priority !== pri) return false;
    if (status && t.status !== status) return false;
    return !q || [t.title, t.description, t.assignee, clientName(t.clientId), caseNumber(t.caseId)].some((v) => (v || '').toLowerCase().includes(q.toLowerCase()));
  }).map((t) => ({ ...t, clientName: clientName(t.clientId), caseNumber: caseNumber(t.caseId) })), [tasks, view, q, pri, status, meetingFilter, clientName, caseNumber]); // eslint-disable-line

  const save = (d) => {
    if (editing?.id) { actionItemService.update(editing.id, d); toast('Task updated.'); } else { actionItemService.create(d); toast('Task created.'); }
    setEditing(null);
  };
  const del = async (t) => { if (await confirm({ title: 'Delete task?', message: `“${t.title}” will be permanently removed.`, confirmLabel: 'Delete task' })) { actionItemService.remove(t.id); toast('Task deleted.'); } };

  const columns = [
    { key: 'done', label: '', sortable: false, className: 'w-10', render: (t) => <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={t.status === 'Completed'} onChange={() => actionItemService.toggleComplete(t.id)} aria-label={`Mark “${t.title}” as completed`} onClick={(e) => e.stopPropagation()} /> },
    { key: 'title', label: 'Task', render: (t) => <div className={t.status === 'Completed' ? 'opacity-60' : ''}><div className={`font-medium ${t.status === 'Completed' ? 'line-through' : ''}`}>{t.title}</div><div className="line-clamp-1 max-w-xs text-xs text-slate-500">{t.description}</div>{t.source?.startsWith('AI') && <Badge tone="violet" className="mt-1">AI extracted (demo)</Badge>}</div> },
    { key: 'clientName', label: 'Client' },
    { key: 'caseNumber', label: 'Case', render: (t) => <span className="font-mono text-xs">{t.caseNumber}</span> },
    { key: 'assignee', label: 'Assigned to' },
    { key: 'priority', label: 'Priority', sortValue: (t) => TASK_PRIORITIES.indexOf(t.priority), render: (t) => (
      <select className="rounded border border-transparent bg-transparent text-xs font-medium hover:border-slate-300 dark:hover:border-navy-600" value={t.priority} onChange={(e) => actionItemService.update(t.id, { priority: e.target.value })} onClick={(e) => e.stopPropagation()} aria-label="Change priority">{TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>) },
    { key: 'dueDate', label: 'Due', render: (t) => <span className={isOverdue(t) ? 'font-medium text-rose-600' : ''}>{fmtDate(t.dueDate)}</span> },
    { key: 'status', label: 'Status', render: (t) => <Badge>{isOverdue(t) ? 'Overdue' : t.status}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, render: (t) => <div className="flex gap-0.5"><IconButton icon={Check} tone="success" label={t.status === 'Completed' ? 'Reopen' : 'Mark completed'} onClick={() => { actionItemService.toggleComplete(t.id); toast(t.status === 'Completed' ? 'Task reopened.' : 'Task completed.'); }} /><IconButton icon={Pencil} label="Edit task" onClick={() => setEditing(t)} /><IconButton icon={Trash2} tone="danger" label="Delete task" onClick={() => del(t)} /></div> },
  ];

  return (
    <>
      <PageHeader icon={ListChecks} title="Action Items & Follow-ups" subtitle="Tasks extracted from meetings and created manually." actions={<button className="btn-primary" onClick={() => setEditing({})}><Plus size={16} />Create task</button>} />
      <Tabs value={view} onChange={setView} tabs={[{ value: 'all', label: 'All', count: counts.all }, { value: 'overdue', label: 'Overdue', count: counts.overdue }, { value: 'upcoming', label: 'Upcoming (7 days)', count: counts.upcoming }, { value: 'done', label: 'Completed', count: counts.done }]} />
      <div className="my-4 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search tasks, client, case, assignee" className="w-full sm:w-80" />
        <Select value={pri} onChange={(e) => setPri(e.target.value)} placeholder="All priorities" options={TASK_PRIORITIES} className="!w-40" aria-label="Filter by priority" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All statuses" options={['Pending', 'In Progress', 'Completed']} className="!w-40" aria-label="Filter by status" />
        {meetingFilter && <button className="btn-secondary" onClick={() => setSp({})}>Meeting filter: {meetingFilter} ✕</button>}
      </div>
      <DataTable columns={columns} rows={rows} initialSort={{ key: 'dueDate', dir: 'asc' }} />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit task' : 'Create task'} size="lg" footer={<><button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" type="submit" form="task-form">{editing?.id ? 'Save changes' : 'Create task'}</button></>}>
        {editing && <TaskForm initial={editing} onSubmit={save} />}
      </Modal>
    </>
  );
}
