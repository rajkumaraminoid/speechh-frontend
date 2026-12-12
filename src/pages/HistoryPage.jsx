import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckSquare, FileText, History, Mic, NotebookPen, Eye } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import { Select, TextInput } from '../components/common/FormFields';
import StoredAudioPlayer from '../components/audio/StoredAudioPlayer';
import { useStore } from '../context/store';
import { fmtDate, fmtDateTime, fmtDuration, toDateInput } from '../utils/format';

export default function HistoryPage() {
  const s = useStore();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(''); const [client, setClient] = useState(''); const [caseId, setCaseId] = useState(''); const [status, setStatus] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState('');

  const items = useMemo(() => s.meetings.map((m) => ({
    m, client: s.clients.find((c) => c.id === m.clientId), caseObj: s.cases.find((c) => c.id === m.caseId), rec: s.recordings.find((r) => r.meetingId === m.id), note: s.notes[m.id], tasks: s.tasks.filter((t) => t.meetingId === m.id),
  })).filter(({ m, client: c, caseObj, note }) => {
    if (client && m.clientId !== client) return false;
    if (caseId && m.caseId !== caseId) return false;
    if (status && (note?.status || 'No notes') !== status) return false;
    if (from && toDateInput(m.date) < from) return false;
    if (to && toDateInput(m.date) > to) return false;
    if (q && ![m.title, m.id, c?.name, caseObj?.number].some((v) => (v || '').toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }).sort((a, b) => new Date(b.m.date) - new Date(a.m.date)), [s, q, client, caseId, status, from, to]);

  const open = items.find((i) => i.m.id === sp.get('meeting')) || (sp.get('meeting') ? (() => { const m = s.meetings.find((x) => x.id === sp.get('meeting')); return m && { m, client: s.clients.find((c) => c.id === m.clientId), caseObj: s.cases.find((c) => c.id === m.caseId), rec: s.recordings.find((r) => r.meetingId === m.id), note: s.notes[m.id], tasks: s.tasks.filter((t) => t.meetingId === m.id) }; })() : null);
  const caseOpts = s.cases.filter((c) => !client || c.clientId === client);

  return (
    <>
      <PageHeader icon={History} title="Conversation History" subtitle="Chronological record of every advocate–client meeting." />
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search meetings" className="w-full sm:w-64" />
        <Select value={client} onChange={(e) => { setClient(e.target.value); setCaseId(''); }} placeholder="All clients" options={s.clients.map((c) => ({ value: c.id, label: c.name }))} className="!w-44" aria-label="Filter by client" />
        <Select value={caseId} onChange={(e) => setCaseId(e.target.value)} placeholder="All cases" options={caseOpts.map((c) => ({ value: c.id, label: c.number }))} className="!w-40" aria-label="Filter by case" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Any approval status" options={['No notes', 'Pending Review', 'Approved', 'Rejected']} className="!w-48" aria-label="Filter by approval status" />
        <div className="flex items-center gap-2 text-xs text-slate-500"><span>From</span><TextInput type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="!w-40" aria-label="From date" /><span>To</span><TextInput type="date" value={to} onChange={(e) => setTo(e.target.value)} className="!w-40" aria-label="To date" /></div>
        {(q || client || caseId || status || from || to) && <button className="btn-ghost" onClick={() => { setQ(''); setClient(''); setCaseId(''); setStatus(''); setFrom(''); setTo(''); }}>Clear filters</button>}
      </div>
      {items.length === 0 ? <div className="card"><EmptyState icon={History} title="No meetings match" message="Adjust the filters or record a new meeting." /></div> : (
        <ol className="relative ml-3 space-y-4 border-l-2 border-slate-200 pl-6 dark:border-navy-800">
          {items.map(({ m, client: c, caseObj, rec, note, tasks }) => (
            <li key={m.id} className="relative">
              <span className="absolute -left-[33px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-500 dark:border-navy-950" />
              <div className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><div className="text-xs text-slate-500">{fmtDateTime(m.date)} · {m.id}</div><button className="text-left text-base font-semibold text-navy-900 hover:text-brand-600 dark:text-white" onClick={() => setSp({ meeting: m.id })}>{m.title}</button>
                    <div className="mt-0.5 text-sm text-slate-500"><Link to={`/clients/${c?.id}`} className="hover:underline">{c?.name}</Link> · <Link to={`/cases/${caseObj?.id}`} className="hover:underline">{caseObj?.number}</Link> · {fmtDuration(m.durationSec)}</div></div>
                  <div className="flex flex-wrap gap-1.5"><Badge tone={rec ? 'green' : 'slate'}>{rec ? 'Recording saved' : 'No recording'}</Badge><Badge>{`Transcript: ${m.transcriptStatus}`}</Badge><Badge>{note ? `Notes: ${note.status}` : 'No notes'}</Badge></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-navy-800">
                  <button className="btn-secondary !py-1" onClick={() => setSp({ meeting: m.id })}><Eye size={14} />View meeting</button>
                  <Link className="btn-secondary !py-1" to={`/recordings?open=${rec?.id || ''}`} aria-disabled={!rec}><Mic size={14} />Recording</Link>
                  <Link className="btn-secondary !py-1" to={`/transcriptions?meeting=${m.id}`}><FileText size={14} />Transcript</Link>
                  <Link className="btn-secondary !py-1" to={`/notes?meeting=${m.id}`}><NotebookPen size={14} />AI notes</Link>
                  <Link className="btn-secondary !py-1" to={`/tasks?meeting=${m.id}`}><CheckSquare size={14} />Action items ({tasks.length})</Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <Modal open={!!open} onClose={() => setSp({})} title={open?.m.title || ''} size="lg" footer={open && <Link className="btn-primary" to={`/notes?meeting=${open.m.id}`}>Open case notes</Link>}>
        {open && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[['Meeting ID', open.m.id], ['Date', fmtDateTime(open.m.date)], ['Duration', fmtDuration(open.m.durationSec)], ['Client', open.client?.name], ['Case', open.caseObj?.number], ['Type', open.m.type], ['Transcript', open.m.transcriptStatus], ['AI analysis', open.m.analysisStatus], ['Approval', open.note?.status || 'No notes']].map(([l, v]) => <div key={l}><dt className="text-xs text-slate-500">{l}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
            <div><div className="mb-1 text-xs font-semibold uppercase text-slate-500">Participants</div><div className="flex flex-wrap gap-2">{(open.m.participants || []).map((p, i) => <Badge key={i} tone="slate">{p.name} · {p.role}</Badge>)}</div></div>
            {open.rec && <StoredAudioPlayer recording={open.rec} />}
            {s.analyses[open.m.id] && <div className="rounded-lg bg-slate-50 p-3 dark:bg-navy-800/60"><div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">AI quick summary <Badge tone="amber">DEMO</Badge></div>{s.analyses[open.m.id].quickSummary?.text}</div>}
            <div><div className="mb-1 text-xs font-semibold uppercase text-slate-500">Action items</div>{open.tasks.length ? <ul className="list-disc pl-5">{open.tasks.map((t) => <li key={t.id}>{t.title} <span className="text-slate-400">· {t.status} · due {fmtDate(t.dueDate)}</span></li>)}</ul> : <p className="text-slate-500">None.</p>}</div>
          </div>
        )}
      </Modal>
    </>
  );
}
