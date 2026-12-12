import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Square, Pause, Play, Sparkles, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiError } from '../../utils/apiError';
import { recordingService } from '../../services/recordingService';
import { phaseAApi } from '../../services/api/phaseAApi';
import { hydrateFromApi } from '../../services/syncService';
import { useCases } from '../../hooks/useApp';
import { useUI } from '../../context/UIContext';
import { fmtClock } from '../../utils/format';

const AI_CARDS = [
  ['facts', 'KEY FACTS'],
  ['dates', 'IMPORTANT DATES'],
  ['documents', 'DOCUMENTS MENTIONED'],
  ['questions', 'CLIENT CONCERNS'],
  ['actionItems', 'ACTION ITEMS'],
  ['risks', 'POINTS REQUIRING VERIFICATION'],
];

export default function LiveWorkspace({ recorder }) {
  const cases = useCases();
  const { toast } = useUI();
  const nav = useNavigate();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saveMode, setSaveMode] = useState('new');
  const [existingCaseId, setExistingCaseId] = useState('');
  const [caseQuery, setCaseQuery] = useState('');

  const startLive = () => {
    setError('');
    setResult(null);
    setDraft(null);
    recorder.start();
  };

  const processLive = async () => {
    if (!recorder.result?.blob) return toast('Record audio first.', 'error');
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', recorder.result?.blob, 'live-meeting.webm');
      fd.append('consent', 'true');
      fd.append('duration_sec', String(Math.round(recorder.result?.durationSec ?? recorder.elapsed ?? 0)));
      fd.append('title', 'Live Meeting');
      const res = await phaseAApi.quickRecordProcess(fd);
      setResult(res);
      setDraft(res.suggestedCase);
      toast('Sarvam STT & Gemini analysis complete.');
    } catch (e) {
      const msg = apiError(e);
      setError(msg);
      toast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveRecordingOnly = async () => {
    if (!recorder.result?.blob) return toast('Record audio first.', 'error');
    setBusy(true);
    setError('');
    try {
      await recordingService.saveFromStudio({
        meta: {
          title: draft?.caseTitle || 'Live Meeting',
          clientId: '',
          caseId: '',
          type: 'Initial Consultation',
          participants: [{ name: 'Advocate', role: 'Advocate' }],
          consent: true,
        },
        blob: recorder.result.blob,
        durationSec: Math.round(recorder.result.durationSec ?? recorder.elapsed ?? 1),
        mimeType: recorder.result.mimeType || 'audio/webm',
      });
      toast('Recording saved to the Recording Library.');
    } catch (e) {
      const msg = apiError(e);
      setError(msg);
      toast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveLive = async () => {
    if (!result || !draft) return;
    if (saveMode === 'existing' && !existingCaseId) return toast('Select an existing case.', 'error');
    if (saveMode === 'new' && (!draft.clientName?.trim() || draft.clientName === 'Not Provided' || !draft.caseTitle?.trim())) {
      return toast('Client Name and Case Title are required for a new case.', 'error');
    }
    setBusy(true);
    try {
      const saved = await phaseAApi.quickRecordSave(result.meetingId, {
        ...draft,
        mode: saveMode,
        caseId: existingCaseId,
      });
      await hydrateFromApi().catch(() => {});
      toast('Live meeting saved to database.');
      if (saved.caseId && saveMode !== 'unassigned') nav(`/cases/${saved.caseId}`);
      else nav(`/transcriptions?meeting=${result.meetingId}`);
    } catch (e) {
      const msg = apiError(e);
      setError(msg);
      toast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const levelPct = Math.min(100, Math.round((recorder.level || 0) * 100));

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Meeting Details + Recording Controls */}
        <div className="space-y-4 lg:col-span-3">
          <div className="card p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Meeting details</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                {recorder.status === 'recording' ? 'Recording' : recorder.status === 'paused' ? 'Paused' : result ? 'Processed' : 'Not recording'}
              </span>
            </div>
            <div className="flex justify-between"><span className="text-slate-500">Title</span><span>{draft?.caseTitle || 'Live Meeting'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Client</span><span>{draft?.clientName || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Type</span><span>Initial Consultation</span></div>
          </div>

          <div className="card p-4 text-center space-y-3">
            <div className="font-mono text-3xl font-bold tracking-tight">{fmtClock(recorder.elapsed || 0)}</div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-800">
              <div className="h-full bg-brand-600 transition-all" style={{ width: `${levelPct}%` }} />
            </div>
            <div className="flex justify-center gap-2">
              {(recorder.status === 'idle' || recorder.status === 'ready') && (
                <button type="button" className="btn-primary flex-1 justify-center" onClick={startLive}>
                  <Mic size={15} /> Start recording
                </button>
              )}
              {recorder.status === 'recording' && (
                <>
                  <button type="button" className="btn-secondary flex-1 justify-center" onClick={recorder.pause}>
                    <Pause size={15} /> Pause
                  </button>
                  <button type="button" className="btn-danger flex-1 justify-center" onClick={recorder.stop}>
                    <Square size={15} /> Stop
                  </button>
                </>
              )}
              {recorder.status === 'paused' && (
                <>
                  <button type="button" className="btn-primary flex-1 justify-center" onClick={recorder.resume}>
                    <Play size={15} /> Resume
                  </button>
                  <button type="button" className="btn-danger flex-1 justify-center" onClick={recorder.stop}>
                    <Square size={15} /> Stop
                  </button>
                </>
              )}
            </div>
            {recorder.result?.blob && recorder.status === 'stopped' && !result && (
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-navy-800">
                <audio controls className="w-full" src={recorder.result.url} />
                <button type="button" className="btn-secondary w-full justify-center" onClick={saveRecordingOnly} disabled={busy}>
                  <Save size={15} /> {error ? 'Retry Save recording' : 'Save recording'}
                </button>
                <button type="button" className="btn-primary w-full justify-center" onClick={processLive} disabled={busy}>
                  <Sparkles size={15} /> {busy ? 'Summarizing (Sarvam + Gemini)…' : error ? 'Retry Summarize with Gemini' : 'Summarize with Gemini'}
                </button>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 p-2 text-left text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200">
                <AlertCircle size={14} className="shrink-0" /> {error}
              </div>
            )}
          </div>
        </div>

        {/* Center Column: Live / Sarvam Diarized Transcript */}
        <div className="card p-4 lg:col-span-5 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Transcript</h3>
            <span className="text-xs text-slate-500">{result?.transcript?.length || 0} segments</span>
          </div>
          {!result?.transcript?.length ? (
            <div className="flex flex-1 items-center justify-center py-16 text-center text-xs text-slate-400">
              {recorder.status === 'recording' ? 'Recording audio… click Stop and Process when finished.' : 'Start recording to capture audio for Sarvam STT & diarization.'}
            </div>
          ) : (
            <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1 text-sm">
              {result.transcript.map((seg) => {
                const pNum = String(seg.speakerId || 'S1').replace(/^S/, '');
                return (
                  <div key={seg.id} className="rounded-lg border border-slate-100 p-2.5 dark:border-navy-800">
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-brand-600">{`Person ${pNum}`}</span>
                      <span>{seg.start}s – {seg.end}s</span>
                    </div>
                    <p>{seg.text}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: AI Summary & Key Sections */}
        <div className="card p-4 lg:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5"><Sparkles size={15} className="text-brand-600" /> AI Summary</h3>
          <div className="rounded-lg bg-brand-50/70 p-3 text-xs text-slate-700 dark:bg-navy-800 dark:text-slate-200">
            {result?.analysis?.overallSummary?.text || 'Summary will appear after Sarvam + Gemini processing.'}
          </div>
          <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1 text-xs">
            {AI_CARDS.map(([key, label]) => {
              const items = result?.analysis?.[key] || [];
              return (
                <div key={key}>
                  <div className="font-semibold tracking-wide text-slate-500">{label}</div>
                  {items.length ? (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                      {items.map((it) => <li key={it.id}>{it.text}</li>)}
                    </ul>
                  ) : (
                    <div className="text-slate-400">Waiting for analysis…</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Editable Suggested Case Details & 3 Save Options */}
      {result && draft && (
        <div className="card p-5 space-y-4">
          <h4 className="text-sm font-semibold">Review AI-Suggested Case & Client Details</h4>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ['clientName', 'Client Name *'],
              ['clientPhone', 'Client Phone'],
              ['clientEmail', 'Client Email'],
              ['oppositeParty', 'Opposite Party'],
              ['caseTitle', 'Case Title *'],
              ['caseCategory', 'Case Category'],
              ['court', 'Court'],
            ].map(([k, label]) => (
              <label key={k} className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                {label}
                <input className="input mt-1" value={draft[k] || ''} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))} />
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Case Description
              <textarea className="input mt-1" rows={2} value={draft.caseDescription || ''} onChange={(e) => setDraft((d) => ({ ...d, caseDescription: e.target.value }))} />
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Legal Issues
              <textarea className="input mt-1" rows={2} value={draft.legalIssues || ''} onChange={(e) => setDraft((d) => ({ ...d, legalIssues: e.target.value }))} />
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              AI Case Summary
              <textarea className="input mt-1" rows={2} value={draft.summary || ''} onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))} />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-navy-800">
            <div className="flex flex-wrap gap-4 text-xs font-medium">
              <label className="flex items-center gap-1.5"><input type="radio" name="saveMode" checked={saveMode === 'new'} onChange={() => setSaveMode('new')} /> Create New Case</label>
              <label className="flex items-center gap-1.5"><input type="radio" name="saveMode" checked={saveMode === 'existing'} onChange={() => setSaveMode('existing')} /> Attach to Existing Case</label>
              <label className="flex items-center gap-1.5"><input type="radio" name="saveMode" checked={saveMode === 'unassigned'} onChange={() => setSaveMode('unassigned')} /> Unassigned Draft</label>
            </div>
            {saveMode === 'existing' && (
              <div className="flex flex-wrap gap-2">
                <input className="input !w-56" placeholder="Search cases…" value={caseQuery} onChange={(e) => setCaseQuery(e.target.value)} />
                <select className="input !w-64" value={existingCaseId} onChange={(e) => setExistingCaseId(e.target.value)}>
                  <option value="">Select existing case…</option>
                  {cases
                    .filter((c) => !caseQuery.trim() || `${c.number} ${c.title}`.toLowerCase().includes(caseQuery.trim().toLowerCase()))
                    .map((c) => <option key={c.id} value={c.id}>{c.number} – {c.title}</option>)}
                </select>
              </div>
            )}
            <button type="button" className="btn-primary" onClick={saveLive} disabled={busy}>
              <CheckCircle2 size={16} /> {busy ? 'Saving…' : 'Confirm & Save Live Meeting'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
