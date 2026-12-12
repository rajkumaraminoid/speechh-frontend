import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Download, FileText, Pencil, PlayCircle, Save, Star, Trash2, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import MeetingSelect from '../components/common/MeetingSelect';
import ProcessingBar from '../components/common/ProcessingBar';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import StoredAudioPlayer from '../components/audio/StoredAudioPlayer';
import { Select } from '../components/common/FormFields';
import { useMeetingBundle } from '../hooks/useApp';
import { useMeetingParam } from '../hooks/useMeetingParam';
import { transcriptService } from '../services/transcriptService';
import { phaseAApi } from '../services/api/phaseAApi';
import { API_MODE } from '../services/api/httpClient';
import { speakerService } from '../services/speakerService';
import { unassignedSpeakers } from '../data/generators';
import { useUI } from '../context/UIContext';
import { LANG_LABELS } from '../utils/constants';
import { download, fmtClock, fmtDate } from '../utils/format';

const Highlight = ({ text, q }) => {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="rounded bg-yellow-200 px-0.5 dark:bg-yellow-600/50 dark:text-white">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
};

export default function TranscriptionsPage() {
  const [mid, setMid, sp] = useMeetingParam((m) => m.transcriptStatus === 'Completed');
  const { meeting, transcript, speakers, processing, client, caseObj, recording } = useMeetingBundle(mid);
  const { toast, confirm } = useUI();
  const player = useRef(null);
  const [q, setQ] = useState(''); const [spk, setSpk] = useState(''); const [only, setOnly] = useState('');
  const [numSpeakers, setNumSpeakers] = useState('');
  const speakerOptions = [{ value: '', label: 'Auto-detect' }, ...[2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} speakers` }))];
  const [editing, setEditing] = useState(false); const [draft, setDraft] = useState({});
  const [curTime, setCurTime] = useState(0); const [flash, setFlash] = useState(null);
  const sps = speakers || unassignedSpeakers();

  useEffect(() => { setEditing(false); setDraft({}); setQ(''); setSpk(''); setOnly(''); }, [mid]);
  useEffect(() => { // deep link ?t=seconds
    const t = Number(sp.get('t')); if (!t || !transcript.length) return;
    const seg = transcript.find((g) => g.start === t); if (!seg) return;
    setFlash(seg.id); document.getElementById(seg.id)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const x = setTimeout(() => setFlash(null), 2500); return () => clearTimeout(x);
  }, [sp, transcript.length]); // eslint-disable-line

  const activeId = useMemo(() => { let a = null; transcript.forEach((g) => { if (g.start <= curTime) a = g.id; }); return curTime > 0 ? a : null; }, [curTime, transcript]);
  const shown = transcript.filter((g) => (!spk || g.speaker === spk) && (!only || (only === 'important' ? g.important : g.uncertain)) && (!q || (draft[g.id]?.text ?? g.text).toLowerCase().includes(q.toLowerCase())));
  const get = (g, k) => draft[g.id]?.[k] ?? g[k];
  const setD = (id, patch) => setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
  const dirty = Object.keys(draft).length > 0;

  const jump = (t) => { if (!recording?.hasAudio) { toast('This sample record has no audio file. Jump-to-timestamp works for recordings made in the browser.', 'info'); return; } player.current?.seek(t); };
  const save = () => { Object.entries(draft).forEach(([id, patch]) => transcriptService.updateSegment(mid, id, patch)); setDraft({}); setEditing(false); toast('Transcript changes saved.'); };
  const cancel = async () => { if (!dirty || await confirm({ title: 'Discard changes?', message: 'Unsaved transcript edits will be lost.', confirmLabel: 'Discard' })) { setDraft({}); setEditing(false); } };
  const remove = async (g) => { if (await confirm({ title: 'Delete this segment?', message: 'The segment will be removed from the transcript.', confirmLabel: 'Delete segment' })) { transcriptService.removeSegment(mid, g.id); toast('Segment deleted.'); } };
  const exportTxt = () => { const t = transcript.map((g) => `[${fmtClock(g.start)}] ${sps[g.speaker]?.name || g.speaker} (${sps[g.speaker]?.role}): ${g.text}`).join('\n'); download(new Blob([`${meeting.title}\nDEMO TRANSCRIPT – NOT REAL AI TRANSCRIPTION\n\n${t}`], { type: 'text/plain;charset=utf-8' }), `${meeting.id}-transcript.txt`); };
  const run = () => { transcriptService.simulate(mid); toast('Simulated transcription started.', 'info'); };

  if (!meeting) return (<><PageHeader icon={FileText} title="Transcription Center" /><div className="card"><EmptyState icon={FileText} title="No meetings yet" action={<Link to="/studio" className="btn-primary">Record a meeting</Link>} /></div></>);

  return (
    <>
      <PageHeader icon={FileText} title="Transcription Center" subtitle="Review, correct and annotate meeting transcripts."
        actions={meeting.transcriptStatus === 'Completed' && <>{API_MODE && !meeting.transcriptReviewedAt && <button className="btn-secondary" onClick={() => phaseAApi.reviewTranscript(mid).then((m) => { meetingService.update(mid, { transcriptReviewedAt: m.transcriptReviewedAt, transcriptReviewedBy: m.transcriptReviewedBy }); toast('Transcript marked as reviewed.'); }).catch(() => toast('Failed to mark reviewed.', 'error'))}>Mark transcript as reviewed</button>}{API_MODE && meeting.transcriptReviewedAt && <Badge tone="green">Reviewed</Badge>}{API_MODE && <Select value={String(numSpeakers)} onChange={(e) => setNumSpeakers(e.target.value)} options={speakerOptions} className="!w-32" aria-label="Number of speakers" />}<button className="btn-secondary" onClick={() => transcriptService.simulate(mid, 'sarvam', numSpeakers ? Number(numSpeakers) : null).catch((e) => toast(e.response?.data?.detail || 'Transcription failed.', 'error'))} disabled={!!processing}><PlayCircle size={15} />Re-transcribe</button><button className="btn-secondary" onClick={exportTxt}><Download size={15} />Export .txt</button>{editing ? <><button className="btn-secondary" onClick={cancel}><X size={15} />Cancel</button><button className="btn-primary" onClick={save} disabled={!dirty}><Save size={15} />Save changes</button></> : <button className="btn-primary" onClick={() => setEditing(true)}><Pencil size={15} />Edit transcript</button>}</>} />
      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <MeetingSelect value={mid} onChange={setMid} className="lg:col-span-1" />
        <div className="card flex flex-wrap items-center gap-x-6 gap-y-1 p-3 text-sm lg:col-span-2">
          <div><span className="text-xs text-slate-500">Client </span><Link className="font-medium hover:underline" to={`/clients/${client?.id}`}>{client?.name}</Link></div>
          <div><span className="text-xs text-slate-500">Case </span><Link className="font-medium hover:underline" to={`/cases/${caseObj?.id}`}>{caseObj?.number}</Link></div>
          <div><span className="text-xs text-slate-500">Date </span><span className="font-medium">{fmtDate(meeting.date)}</span></div>
          <Badge>{meeting.transcriptStatus}</Badge>
        </div>
      </div>
      <ProcessingBar processing={processing} />
      {meeting.transcriptStatus !== 'Completed' && !processing && (
        <div className="card"><EmptyState icon={PlayCircle} title="No transcript yet" message="Select speaker count (or Auto-detect) and transcribe the recorded audio with Sarvam AI." action={<div className="flex flex-wrap items-center justify-center gap-2">{API_MODE && <Select value={String(numSpeakers)} onChange={(e) => setNumSpeakers(e.target.value)} options={speakerOptions} className="!w-32" aria-label="Number of speakers" />}<button className="btn-primary" onClick={() => transcriptService.simulate(mid, 'sarvam', numSpeakers ? Number(numSpeakers) : null).catch((e) => toast(e.response?.data?.detail || 'Transcription failed.', 'error'))}><PlayCircle size={16} />Transcribe audio</button></div>} /></div>
      )}
      {meeting.transcriptStatus === 'Completed' && (
        <div className="space-y-4">
          {recording && <div className="sticky top-16 z-10"><StoredAudioPlayer ref={player} recording={recording} onTime={setCurTime} /></div>}
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput value={q} onChange={setQ} placeholder="Search within transcript" className="w-full sm:w-72" />
            <Select value={spk} onChange={(e) => setSpk(e.target.value)} placeholder="All speakers" options={Object.keys(sps).filter((k) => k !== '_hints').map((id) => ({ value: id, label: `${sps[id]?.label || id} – ${sps[id]?.name || id}` }))} className="!w-60" aria-label="Filter by speaker" />
            <Select value={only} onChange={(e) => setOnly(e.target.value)} placeholder="All statements" options={[{ value: 'important', label: 'Important only' }, { value: 'uncertain', label: 'Uncertain only' }]} className="!w-44" aria-label="Filter statements" />
            <span className="text-xs text-slate-500">{shown.length} of {transcript.length} segments</span>
            <Link to={`/speakers?meeting=${mid}`} className="btn-ghost ml-auto">Manage speakers →</Link>
          </div>
          <div className="card divide-y divide-slate-100 dark:divide-navy-800">
            {shown.length === 0 && <EmptyState title="No segments match" message="Try a different search or filter." />}
            {shown.map((g) => {
              const sp2 = sps[get(g, 'speaker')] || sps.S1 || { color: '#64748b', name: get(g, 'speaker') || 'Speaker', label: 'Speaker' };
              return (
                <div key={g.id} id={g.id} className={`flex gap-3 px-4 py-3 transition ${activeId === g.id ? 'bg-brand-50/70 dark:bg-brand-950/30' : ''} ${flash === g.id ? 'ring-2 ring-inset ring-yellow-400' : ''}`}>
                  <button className="mt-0.5 w-14 shrink-0 rounded bg-slate-100 py-1 text-center font-mono text-xs text-brand-700 hover:bg-brand-100 dark:bg-navy-800 dark:text-brand-300" onClick={() => jump(g.start)} title="Jump to this time in the audio">{fmtClock(g.start)}</button>
                  <div className="min-w-0 flex-1 border-l-4 pl-3" style={{ borderColor: sp2.color }}>
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                      <b style={{ color: sp2.color }}>{sp2.label} – {sp2.role === 'Unassigned' ? 'Unassigned' : `${sp2.role} (${sp2.name})`}</b>
                      <Badge tone="slate">{LANG_LABELS[g.lang]}</Badge>
                      {g.important && <Badge tone="blue">★ Important</Badge>}{g.uncertain && <Badge tone="amber">? Uncertain</Badge>}
                    </div>
                    {editing ? <textarea className="input" rows={2} value={get(g, 'text')} onChange={(e) => setD(g.id, { text: e.target.value })} aria-label="Edit transcript text" /> : <p className={`text-[15px] leading-relaxed ${g.important ? 'font-medium' : ''}`}><Highlight text={g.text} q={q} /></p>}
                    {editing && <div className="mt-2 flex items-center gap-2 text-xs"><span className="text-slate-500">Speaker</span><select className="input !w-56 !py-1 !text-xs" value={get(g, 'speaker')} onChange={(e) => setD(g.id, { speaker: e.target.value })} aria-label="Reassign speaker">{['S1', 'S2', 'S3'].map((id) => <option key={id} value={id}>{sps[id].label} – {sps[id].name}</option>)}</select></div>}
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <button className={`rounded p-1.5 ${g.important ? 'bg-brand-50 text-brand-600' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800'}`} title="Highlight as important" aria-pressed={!!g.important} aria-label="Toggle important" onClick={() => transcriptService.updateSegment(mid, g.id, { important: !g.important })}><Star size={15} fill={g.important ? 'currentColor' : 'none'} /></button>
                    <button className={`rounded p-1.5 ${g.uncertain ? 'bg-amber-50 text-amber-600' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800'}`} title="Mark as uncertain" aria-pressed={!!g.uncertain} aria-label="Toggle uncertain" onClick={() => transcriptService.updateSegment(mid, g.id, { uncertain: !g.uncertain })}><AlertCircle size={15} /></button>
                    {editing && <button className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete segment" onClick={() => remove(g)}><Trash2 size={15} /></button>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2"><Link to={`/ai-intelligence?meeting=${mid}`} className="btn-primary">Continue to AI Intelligence →</Link></div>
        </div>
      )}
    </>
  );
}
