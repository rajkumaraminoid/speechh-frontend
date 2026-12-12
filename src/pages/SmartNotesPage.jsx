import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Download, Eye, NotebookPen, Pencil, Printer, RefreshCw, Save, ThumbsDown } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import MeetingSelect from '../components/common/MeetingSelect';
import ProcessingBar from '../components/common/ProcessingBar';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import NotesDocument from '../components/notes/NotesDocument';
import NotesEditor from '../components/notes/NotesEditor';
import { useMeetingBundle } from '../hooks/useApp';
import { useMeetingParam } from '../hooks/useMeetingParam';
import { notesService } from '../services/notesService';
import { useUI } from '../context/UIContext';
import { buildNotesPdf, notesHaveNonLatin } from '../utils/pdf';
import { download } from '../utils/format';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function SmartNotesPage() {
  const [mid, setMid] = useMeetingParam((m) => !!notesService.get(m.id));
  const { meeting, notes, analysis, processing, client, caseObj } = useMeetingBundle(mid);
  const { toast, confirm } = useUI();
  const [mode, setMode] = useState('edit');
  const [draft, setDraft] = useState(null);

  useEffect(() => { setDraft(notes ? JSON.parse(JSON.stringify(notes.sections)) : null); setMode('edit'); }, [mid, notes?.version, notes?.generatedAt]); // eslint-disable-line
  const dirty = useMemo(() => !!(notes && draft && !same(draft, notes.sections)), [notes, draft]);

  const generate = async () => {
    if (notes && !(await confirm({ title: 'Regenerate demo notes?', message: 'A new AI draft will replace the current text (including your edits) and will need approval again.', confirmLabel: 'Regenerate', tone: 'primary' }))) return;
    await notesService.generate(mid); toast('New AI draft generated – pending review.');
  };
  const saveDraft = () => { notesService.saveDraft(mid, draft); toast(notes.status === 'Approved' ? 'Saved. Edited notes were returned to “Pending Review”.' : 'Draft saved.'); };
  const approve = async () => {
    const ok = await confirm({ title: 'Approve these notes?', message: 'By approving, you confirm you have verified the notes against the recording and source documents. Approved notes become the official notes for this meeting.', confirmLabel: 'Approve notes', tone: 'success', withComment: true, commentLabel: 'Approval comment (optional)' });
    if (ok === false) return;
    if (dirty) notesService.saveDraft(mid, draft);
    notesService.decide(mid, 'approve', typeof ok === 'string' ? ok : ''); toast('Notes approved. Status updated across the app.');
  };
  const reject = async () => {
    const ok = await confirm({ title: 'Reject these notes?', message: 'Explain what must be corrected. You can regenerate or edit and resubmit later.', confirmLabel: 'Reject notes', withComment: true, commentLabel: 'Reason for rejection', commentRequired: true });
    if (!ok) return;
    if (dirty) notesService.saveDraft(mid, draft);
    notesService.decide(mid, 'reject', ok); toast('Notes rejected.', 'info');
  };
  const pdf = () => {
    const live = { ...notes, sections: draft };
    if (notesHaveNonLatin(live)) toast('Notes contain Tamil/non-Latin text, which the built-in PDF font cannot render. Use Print → “Save as PDF” for full Unicode support.', 'warn');
    download(buildNotesPdf({ meeting, client, caseObj, note: live }).output('blob'), `${meeting.id}-case-notes.pdf`);
  };
  const print = () => { setMode('preview'); setTimeout(() => window.print(), 150); };

  if (!meeting) return <><PageHeader icon={NotebookPen} title="Smart Case Notes" /><div className="card"><EmptyState title="No meetings yet" action={<Link to="/studio" className="btn-primary">Record a meeting</Link>} /></div></>;

  const statusTone = notes?.status === 'Approved' ? 'green' : notes?.status === 'Rejected' ? 'red' : 'amber';
  return (
    <>
      <PageHeader icon={NotebookPen} title="Smart Case Notes" subtitle="Structured legal notes generated from the meeting analysis."
        actions={notes && <>
          <button className="btn-secondary" onClick={() => setMode(mode === 'edit' ? 'preview' : 'edit')}>{mode === 'edit' ? <><Eye size={15} />Preview</> : <><Pencil size={15} />Edit</>}</button>
          <button className="btn-secondary" onClick={pdf}><Download size={15} />Export PDF</button>
          <button className="btn-secondary" onClick={print}><Printer size={15} />Print</button></>} />
      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <MeetingSelect value={mid} onChange={setMid} />
        <div className="card flex flex-wrap items-center gap-3 p-3 text-sm lg:col-span-2"><span><span className="text-xs text-slate-500">Client </span><b>{client?.name}</b></span><span><span className="text-xs text-slate-500">Case </span><b>{caseObj?.number}</b></span>
          {notes && <span className="ml-auto flex flex-wrap items-center gap-2">{notes.isAiDraft && <Badge tone="violet">AI DRAFT</Badge>}<Badge tone={statusTone}>{notes.status}</Badge>{dirty && <Badge tone="blue">Unsaved changes</Badge>}</span>}</div>
      </div>
      <ProcessingBar processing={processing} />
      {!analysis && !processing && <div className="card"><EmptyState title="AI analysis required" message="Case notes are generated from the AI analysis of a transcript." action={<Link className="btn-primary" to={`/ai-intelligence?meeting=${mid}`}>Go to AI Intelligence</Link>} /></div>}
      {analysis && !notes && !processing && <div className="card"><EmptyState icon={NotebookPen} title="No case notes yet" message="Generate a structured, 18-section AI draft from the analysis. It will not be approved automatically." action={<button className="btn-primary" onClick={generate}>Generate demo notes</button>} /></div>}
      {notes && draft && (
        <>
              {notes.status === 'Approved' && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">These notes are approved. Editing and saving will return them to “Pending Review”.</div>}
          {notes.status === 'Rejected' && <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">These notes were rejected. Edit and approve them, or regenerate a new draft.</div>}
          <div className="sticky top-16 z-10 mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-card backdrop-blur dark:border-navy-800 dark:bg-navy-900/95">
            <button className="btn-secondary" onClick={saveDraft} disabled={!dirty}><Save size={15} />Save draft</button>
            <button className="btn-secondary" onClick={generate} disabled={!!processing}><RefreshCw size={15} />Regenerate demo notes</button>
            <span className="flex-1" />
            <button className="btn-danger" onClick={reject} disabled={notes.status === 'Rejected' && !dirty}><ThumbsDown size={15} />Reject</button>
            <button className="btn-success" onClick={approve} disabled={notes.status === 'Approved' && !dirty}><Check size={15} />Approve</button>
          </div>
          {mode === 'edit' ? <NotesEditor sections={draft} onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))} /> : <div className="card p-6"><NotesDocument meeting={meeting} client={client} caseObj={caseObj} note={notes} sections={draft} /></div>}
          <div className="mt-4"><Link to={`/approval`} className="btn-ghost">Go to Review &amp; Approval →</Link></div>
          <div id="print-area" className="hidden print:block"><NotesDocument meeting={meeting} client={client} caseObj={caseObj} note={notes} sections={draft} /></div>
        </>
      )}
    </>
  );
}
