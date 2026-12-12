import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Briefcase, CalendarClock, FileText, Pencil, Plus, Trash2, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import CaseForm from '../components/cases/CaseForm';
import { Field, TextInput, Select } from '../components/common/FormFields';
import { MeetingList, NotesList, RecordingList, TaskList, TranscriptList } from '../components/common/RelatedLists';
import { useStore } from '../context/store';
import { caseService } from '../services/caseService';
import { useUI } from '../context/UIContext';
import { fmtDate } from '../utils/format';

export default function CaseDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { confirm, toast } = useUI();
  const s = useStore();
  const c = s.cases.find((x) => x.id === id);
  const [tab, setTab] = useState('meetings');
  const [edit, setEdit] = useState(false);
  const [docModal, setDocModal] = useState(false);
  const [doc, setDoc] = useState({ name: '', type: 'PDF' });
  const [dateModal, setDateModal] = useState(false);
  const [dt, setDt] = useState({ label: '', date: '' });
  if (!c) return <EmptyState title="Case not found" action={<Link to="/cases" className="btn-primary">Back to cases</Link>} />;

  const client = s.clients.find((x) => x.id === c.clientId);
  const meetings = s.meetings.filter((m) => m.caseId === id);
  const recs = s.recordings.filter((r) => meetings.some((m) => m.id === r.meetingId));
  const notes = Object.values(s.notes).filter((n) => meetings.some((m) => m.id === n.meetingId));
  const tasks = s.tasks.filter((t) => t.caseId === id);

  const del = async () => { if (await confirm({ title: `Delete ${c.number}?`, message: 'Linked meetings, recordings, notes and tasks will be deleted.', confirmLabel: 'Delete case' })) { await caseService.remove(id); toast('Case deleted.'); nav('/cases'); } };
  const addDoc = async () => { if (!doc.name.trim()) return; await caseService.update(id, { documents: [...c.documents, { ...doc, name: doc.name.trim() }] }); setDoc({ name: '', type: 'PDF' }); setDocModal(false); toast('Document reference added (metadata only – no file is uploaded in demo).'); };
  const addDate = async () => { if (!dt.label.trim() || !dt.date) return; await caseService.update(id, { importantDates: [...c.importantDates, { label: dt.label.trim(), date: new Date(dt.date).toISOString() }] }); setDt({ label: '', date: '' }); setDateModal(false); toast('Important date added.'); };

  return (
    <>
      <PageHeader icon={Briefcase} title={c.title} subtitle={`${c.number} · ${c.type}`}
        actions={<><Badge>{c.status}</Badge><Link to="/studio" state={{ clientId: c.clientId, caseId: id }} className="btn-primary">Record meeting</Link><button className="btn-secondary" onClick={() => setEdit(true)}><Pencil size={15} />Edit</button><button className="btn-danger" onClick={del}><Trash2 size={15} />Delete</button></>} />
      <div className="mb-5 grid gap-5 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Case overview</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{c.description}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            {[['Court', c.court], ['Case type', c.type], ['Created', fmtDate(c.createdAt)], ['Status', c.status]].map(([l, v]) => <div key={l}><div className="text-xs text-slate-500">{l}</div><div className="font-medium">{v}</div></div>)}
          </div>
        </div>
        <div className="card p-5 text-sm">
          <h3 className="mb-3 font-semibold">Client & advocate</h3>
          <div className="text-xs text-slate-500">Client</div><Link to={`/clients/${client?.id}`} className="font-medium text-brand-700 hover:underline dark:text-brand-300">{client?.name}</Link><div className="text-xs text-slate-500">{client?.email} · {client?.phone}</div>
          <div className="mt-3 text-xs text-slate-500">Assigned advocate</div><div className="font-medium">{c.advocate}</div>
        </div>
      </div>
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Important dates</h3><button className="btn-ghost !py-1" onClick={() => setDateModal(true)}><Plus size={14} />Add</button></div>
          {c.importantDates.length === 0 && <p className="text-sm text-slate-500">No dates recorded.</p>}
          <ul className="space-y-2">{c.importantDates.map((d, i) => <li key={i} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><CalendarClock size={15} className="text-brand-500" />{d.label}</span><span className="flex items-center gap-2 text-slate-500">{fmtDate(d.date)}<button aria-label="Remove date" className="text-slate-400 hover:text-rose-600" onClick={() => caseService.update(id, { importantDates: c.importantDates.filter((_, j) => j !== i) })}><X size={14} /></button></span></li>)}</ul>
        </div>
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Documents</h3><button className="btn-ghost !py-1" onClick={() => setDocModal(true)}><Plus size={14} />Add</button></div>
          {c.documents.length === 0 && <p className="text-sm text-slate-500">No documents listed.</p>}
          <ul className="space-y-2">{c.documents.map((d, i) => <li key={i} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><FileText size={15} className="text-violet-500" />{d.name}</span><span className="flex items-center gap-2 text-slate-500"><Badge tone="slate">{d.type}</Badge><button aria-label="Remove document" className="text-slate-400 hover:text-rose-600" onClick={() => caseService.update(id, { documents: c.documents.filter((_, j) => j !== i) })}><X size={14} /></button></span></li>)}</ul>
        </div>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'meetings', label: 'Meetings', count: meetings.length }, { value: 'recordings', label: 'Recordings', count: recs.length }, { value: 'transcripts', label: 'Transcripts' }, { value: 'notes', label: 'AI Notes', count: notes.length }, { value: 'tasks', label: 'Action Items', count: tasks.length }]} />
      <div className="mt-5">
        {tab === 'meetings' && <MeetingList meetings={meetings} />}
        {tab === 'recordings' && <RecordingList recordings={recs} />}
        {tab === 'transcripts' && <TranscriptList meetings={meetings} />}
        {tab === 'notes' && <NotesList notes={notes} meetings={meetings} />}
        {tab === 'tasks' && <TaskList tasks={tasks} />}
      </div>
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit case" size="lg" footer={<><button className="btn-secondary" onClick={() => setEdit(false)}>Cancel</button><button className="btn-primary" type="submit" form="case-form">Save changes</button></>}>
        <CaseForm initial={c} onSubmit={async (d) => { await caseService.update(id, d); setEdit(false); toast('Case updated.'); }} />
      </Modal>
      <Modal open={docModal} onClose={() => setDocModal(false)} title="Add document reference" size="sm" footer={<><button className="btn-secondary" onClick={() => setDocModal(false)}>Cancel</button><button className="btn-primary" onClick={addDoc} disabled={!doc.name.trim()}>Add</button></>}>
        <div className="space-y-3"><Field label="Document name" required><TextInput value={doc.name} onChange={(e) => setDoc({ ...doc, name: e.target.value })} autoFocus /></Field><Field label="Type"><Select value={doc.type} onChange={(e) => setDoc({ ...doc, type: e.target.value })} options={['PDF', 'DOCX', 'Image', 'Other']} /></Field></div>
      </Modal>
      <Modal open={dateModal} onClose={() => setDateModal(false)} title="Add important date" size="sm" footer={<><button className="btn-secondary" onClick={() => setDateModal(false)}>Cancel</button><button className="btn-primary" onClick={addDate} disabled={!dt.label.trim() || !dt.date}>Add</button></>}>
        <div className="space-y-3"><Field label="Label" required><TextInput value={dt.label} onChange={(e) => setDt({ ...dt, label: e.target.value })} autoFocus /></Field><Field label="Date" required><TextInput type="date" value={dt.date} onChange={(e) => setDt({ ...dt, date: e.target.value })} /></Field></div>
      </Modal>
    </>
  );
}
