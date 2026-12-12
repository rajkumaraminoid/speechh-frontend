import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, FileText, Library, NotebookPen, Play, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import IconButton from '../components/common/IconButton';
import EmptyState from '../components/common/EmptyState';
import { Select } from '../components/common/FormFields';
import StoredAudioPlayer from '../components/audio/StoredAudioPlayer';
import { useStore } from '../context/store';
import { recordingService } from '../services/recordingService';
import { useUI } from '../context/UIContext';
import { fmtBytes, fmtDate, fmtDateTime, fmtDuration } from '../utils/format';

export default function RecordingLibraryPage() {
  const s = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const { confirm, toast } = useUI();
  const [q, setQ] = useState(''); const [client, setClient] = useState(''); const [ts, setTs] = useState(''); const [ns, setNs] = useState(''); const [src, setSrc] = useState('');

  const rows = useMemo(() => s.recordings.map((r) => {
    const m = s.meetings.find((x) => x.id === r.meetingId);
    return { ...r, meeting: m, clientId: m?.clientId, clientName: s.clients.find((c) => c.id === m?.clientId)?.name || '—', caseNumber: s.cases.find((c) => c.id === m?.caseId)?.number || '—', meetingDate: m?.date || r.createdAt, transcriptStatus: m?.transcriptStatus || 'Not started', notesStatus: s.notes[r.meetingId]?.status || 'No notes' };
  }).filter((r) => (!client || r.clientId === client) && (!ts || r.transcriptStatus === ts) && (!ns || r.notesStatus === ns) && (!src || r.source === src) && (!q || [r.title, r.clientName, r.caseNumber].some((v) => v.toLowerCase().includes(q.toLowerCase())))), [s.recordings, s.meetings, s.clients, s.cases, s.notes, q, client, ts, ns, src]);

  const openId = sp.get('open');
  const open = rows.find((r) => r.id === openId) || (openId ? s.recordings.find((r) => r.id === openId) && rows.find((r) => r.id === openId) : null);
  const setOpen = (id) => setSp(id ? { open: id } : {}, { replace: true });

  const del = async (r) => {
    if (await confirm({ title: 'Delete recording?', message: `“${r.title}” and its audio will be removed. The meeting, transcript and notes remain in the system.`, confirmLabel: 'Delete recording' })) { await recordingService.remove(r.id); toast('Recording deleted.'); setOpen(null); }
  };

  const columns = [
    { key: 'title', label: 'Recording', render: (r) => <div><div className="font-medium text-navy-900 dark:text-white">{r.title}</div><div className="text-xs text-slate-500">{r.source === 'browser' ? `Recorded in browser · ${fmtBytes(r.size)}` : 'Sample record (no audio)'}</div></div> },
    { key: 'clientName', label: 'Client' },
    { key: 'caseNumber', label: 'Case', render: (r) => <span className="font-mono text-xs">{r.caseNumber}</span> },
    { key: 'meetingDate', label: 'Meeting date', render: (r) => fmtDate(r.meetingDate) },
    { key: 'durationSec', label: 'Duration', render: (r) => fmtDuration(r.durationSec) },
    { key: 'status', label: 'Recording', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'transcriptStatus', label: 'Transcript', render: (r) => <Badge>{r.transcriptStatus}</Badge> },
    { key: 'notesStatus', label: 'AI notes', render: (r) => <Badge>{r.notesStatus}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, render: (r) => (
      <div className="flex gap-0.5"><IconButton icon={Play} label="Play recording" onClick={() => setOpen(r.id)} /><IconButton icon={Eye} label="View details" onClick={() => setOpen(r.id)} /><IconButton icon={FileText} label="Open transcript" onClick={() => nav(`/transcriptions?meeting=${r.meetingId}`)} /><IconButton icon={NotebookPen} label="Open notes" onClick={() => nav(`/notes?meeting=${r.meetingId}`)} /><IconButton icon={Trash2} tone="danger" label="Delete recording" onClick={() => del(r)} /></div>) },
  ];

  return (
    <>
      <PageHeader icon={Library} title="Recording Library" subtitle="All meeting recordings. Browser-made recordings keep real, playable audio in IndexedDB." actions={<Link to="/studio" className="btn-primary">New recording</Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search title, client or case" className="w-full sm:w-72" />
        <Select value={client} onChange={(e) => setClient(e.target.value)} placeholder="All clients" options={s.clients.map((c) => ({ value: c.id, label: c.name }))} className="!w-48" aria-label="Filter by client" />
        <Select value={ts} onChange={(e) => setTs(e.target.value)} placeholder="Any transcript status" options={['Not started', 'Processing', 'Completed']} className="!w-52" aria-label="Filter by transcript status" />
        <Select value={ns} onChange={(e) => setNs(e.target.value)} placeholder="Any notes status" options={['No notes', 'Pending Review', 'Approved', 'Rejected']} className="!w-48" aria-label="Filter by notes status" />
        <Select value={src} onChange={(e) => setSrc(e.target.value)} placeholder="All sources" options={[{ value: 'browser', label: 'Recorded in browser' }, { value: 'sample', label: 'Sample records' }]} className="!w-48" aria-label="Filter by source" />
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(r) => setOpen(r.id)} initialSort={{ key: 'meetingDate', dir: 'desc' }} empty={<EmptyState icon={Library} title="No recordings found" message="Record a meeting in the Recording Studio." action={<Link to="/studio" className="btn-primary">Open Recording Studio</Link>} />} />
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title || 'Recording'} size="lg" footer={open && <><button className="btn-danger" onClick={() => del(open)}><Trash2 size={15} />Delete</button><Link className="btn-secondary" to={`/transcriptions?meeting=${open.meetingId}`}>Transcript</Link><Link className="btn-primary" to={`/notes?meeting=${open.meetingId}`}>Notes</Link></>}>
        {open && (
          <div className="space-y-4">
            <StoredAudioPlayer recording={open} />
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {[['Client', open.clientName], ['Case', open.caseNumber], ['Meeting date', fmtDateTime(open.meetingDate)], ['Duration', fmtDuration(open.durationSec)], ['Format', open.mimeType || '—'], ['Size', open.size ? fmtBytes(open.size) : '—'], ['Transcript', open.transcriptStatus], ['AI notes', open.notesStatus], ['Source', open.source === 'browser' ? 'Recorded in browser' : 'Sample record']].map(([l, v]) => <div key={l}><dt className="text-xs text-slate-500">{l}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
          </div>
        )}
      </Modal>
    </>
  );
}
