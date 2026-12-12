import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Eye, History, Pencil, RefreshCw, ShieldCheck, ThumbsDown } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import DataTable from '../components/common/DataTable';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import IconButton from '../components/common/IconButton';
import EmptyState from '../components/common/EmptyState';
import SearchInput from '../components/common/SearchInput';
import { useStore } from '../context/store';
import { approvalService } from '../services/approvalService';
import { notesService } from '../services/notesService';
import { useUI } from '../context/UIContext';
import { fmtDate, fmtDateTime } from '../utils/format';

export default function ApprovalPage() {
  const notesState = useStore((s) => s.notes);
  useStore((s) => s.meetings); useStore((s) => s.clients); useStore((s) => s.cases);
  const [tab, setTab] = useState('Pending Review');
  const [q, setQ] = useState('');
  const [hist, setHist] = useState(null);
  const nav = useNavigate(); const { confirm, toast } = useUI();

  const all = approvalService.list();
  const counts = useMemo(() => ({ 'Pending Review': all.filter((x) => x.note.status === 'Pending Review').length, Approved: all.filter((x) => x.note.status === 'Approved').length, Rejected: all.filter((x) => x.note.status === 'Rejected').length }), [notesState]); // eslint-disable-line
  const rows = all.filter((x) => x.note.status === tab && (!q || [x.meeting.title, x.client?.name, x.caseObj?.number].some((v) => (v || '').toLowerCase().includes(q.toLowerCase())))).map((x) => ({ id: x.meeting.id, ...x, title: x.meeting.title, clientName: x.client?.name || '—', caseNumber: x.caseObj?.number || '—', generatedAt: x.note.generatedAt, reviewer: x.note.reviewer }));

  const approve = async (r) => {
    const c = await confirm({ title: 'Approve notes?', message: `Approve AI notes for “${r.title}”? You confirm they were verified against the recording and documents.`, confirmLabel: 'Approve', tone: 'success', withComment: true, commentLabel: 'Comment (optional)' });
    if (c === false) return; approvalService.approve(r.id, typeof c === 'string' ? c : ''); toast('Notes approved.');
  };
  const reject = async (r) => {
    const c = await confirm({ title: 'Reject notes?', message: `Reject AI notes for “${r.title}”?`, confirmLabel: 'Reject', withComment: true, commentLabel: 'Reason', commentRequired: true });
    if (!c) return; approvalService.reject(r.id, c); toast('Notes rejected.', 'info');
  };
  const regen = async (r) => {
    const c = await confirm({ title: 'Request regeneration?', message: 'A fresh demo AI draft will be generated and returned to Pending Review.', confirmLabel: 'Regenerate', tone: 'primary', withComment: true, commentLabel: 'What should change? (optional)' });
    if (c === false) return; approvalService.requestRegeneration(r.id, typeof c === 'string' ? c : ''); await notesService.generate(r.id, { createTasks: false }); toast('New AI draft generated – pending review.');
  };

  const columns = [
    { key: 'title', label: 'Meeting', render: (r) => <div><div className="font-medium text-navy-900 dark:text-white">{r.title}</div><div className="text-xs text-slate-500">{r.id} · v{r.note.version || 1}</div></div> },
    { key: 'clientName', label: 'Client' },
    { key: 'caseNumber', label: 'Case', render: (r) => <span className="font-mono text-xs">{r.caseNumber}</span> },
    { key: 'generatedAt', label: 'Generated', render: (r) => fmtDate(r.generatedAt) },
    { key: 'reviewer', label: 'Reviewer', render: (r) => r.reviewer || <span className="text-slate-400">Unassigned</span> },
    { key: 'status', label: 'Status', sortValue: (r) => r.note.status, render: (r) => <div className="flex gap-1">{r.note.isAiDraft && <Badge tone="violet">AI Draft</Badge>}<Badge>{r.note.status}</Badge></div> },
    { key: 'actions', label: 'Actions', sortable: false, render: (r) => (
      <div className="flex gap-0.5">
        <IconButton icon={Eye} label="Open note" onClick={() => nav(`/notes?meeting=${r.id}`)} /><IconButton icon={Pencil} label="Edit note" onClick={() => nav(`/notes?meeting=${r.id}`)} />
        <IconButton icon={Check} tone="success" label="Approve" disabled={r.note.status === 'Approved'} onClick={() => approve(r)} /><IconButton icon={ThumbsDown} tone="danger" label="Reject" disabled={r.note.status === 'Rejected'} onClick={() => reject(r)} />
        <IconButton icon={RefreshCw} label="Request regeneration" onClick={() => regen(r)} /><IconButton icon={History} label="Approval history" onClick={() => setHist(r)} /></div>) },
  ];

  return (
    <>
      <PageHeader icon={ShieldCheck} title="Review & Approval" subtitle="AI-generated notes are never approved automatically. A reviewer must verify and approve them." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'Pending Review', label: 'Pending notes', count: counts['Pending Review'] }, { value: 'Approved', label: 'Approved notes', count: counts.Approved }, { value: 'Rejected', label: 'Rejected notes', count: counts.Rejected }]} />
      <div className="my-4"><SearchInput value={q} onChange={setQ} placeholder="Search meeting, client or case" className="w-full sm:w-80" /></div>
      <DataTable columns={columns} rows={rows} onRowClick={(r) => nav(`/notes?meeting=${r.id}`)} empty={<EmptyState icon={ShieldCheck} title={`No ${tab.toLowerCase()} notes`} message={tab === 'Pending Review' ? 'Generate notes from the AI Intelligence page to start a review.' : undefined} />} />
      <Modal open={!!hist} onClose={() => setHist(null)} title={`Approval history – ${hist?.title || ''}`} size="md">
        {hist && (
          <ol className="relative ml-2 space-y-4 border-l-2 border-slate-200 pl-5 dark:border-navy-700">
            {[...(useStore.getState().notes[hist.id]?.history || [])].reverse().map((h) => (
              <li key={h.id} className="relative"><span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-500 dark:border-navy-900" />
                <div className="flex items-center gap-2 text-sm font-medium">{h.action}</div><div className="text-xs text-slate-500">{h.by} · {fmtDateTime(h.at)}</div>{h.comment && <p className="mt-1 rounded bg-slate-50 p-2 text-sm dark:bg-navy-800">{h.comment}</p>}</li>))}
          </ol>
        )}
      </Modal>
    </>
  );
}
