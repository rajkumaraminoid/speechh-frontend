import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Mic, PlayCircle } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import SessionSetup from '../components/recording/SessionSetup';
import RecorderPanel from '../components/recording/RecorderPanel';
import SavedReview from '../components/recording/SavedReview';
import LiveWorkspace from '../components/studio/LiveWorkspace';
import EmptyState from '../components/common/EmptyState';
import { clearRecordingDraft, getRecordingDraft } from '../utils/audioDb';
import { useCases, useClients, useSettings } from '../hooks/useApp';
import { useRecorder } from '../hooks/useRecorder';

import { useUI } from '../context/UIContext';
import { recordingService } from '../services/recordingService';
import { phaseAApi } from '../services/api/phaseAApi';
import { hydrateFromApi } from '../services/syncService';
import { transcriptService } from '../services/transcriptService';
import { defaultSpeakers } from '../data/generators';
import { apiError } from '../utils/apiError';

const newMeta = (settings, pre = {}) => ({
  clientId: pre.clientId || '', caseId: pre.caseId || '', title: '', type: settings.preferences.defaultMeetingType || 'Initial Consultation',
  participants: [{ name: '', role: 'Advocate' }, { name: '', role: 'Client' }], consent: false,
});

export default function RecordingStudioPage() {
  const clients = useClients(); const cases = useCases(); const settings = useSettings();
  const loc = useLocation(); const nav = useNavigate(); const [sp, setSp] = useSearchParams();
  const { toast, confirm } = useUI();
  const [meta, setMeta] = useState(() => newMeta(settings, loc.state || {}));
  const [errors, setErrors] = useState({});
  const [micDeviceId, setMicDeviceId] = useState(settings.recording.micDeviceId || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);
  const [pendingDraft, setPendingDraft] = useState(null);

  useEffect(() => {
    getRecordingDraft().then((d) => { if (d?.blob?.size) setPendingDraft(d); }).catch(() => {});
  }, []);
  const view = sp.get('view') === 'live' ? 'live' : 'studio';
  const [liveSpeakers, setLiveSpeakers] = useState(() => ({ ...defaultSpeakers(''), S1: { id: 'S1', label: 'Speaker 1', name: 'Speaker 1', role: 'Unassigned', color: '#3366ff' }, S2: { id: 'S2', label: 'Speaker 2', name: 'Speaker 2', role: 'Unassigned', color: '#8b5cf6' }, S3: { id: 'S3', label: 'Speaker 3', name: 'Speaker 3', role: 'Unassigned', color: '#0d9488' } }));

  const recorder = useRecorder({ deviceId: micDeviceId, quality: settings.recording.audioQuality, noiseSuppression: settings.recording.noiseSuppression, echoCancellation: settings.recording.echoCancellation });
  const client = clients.find((c) => c.id === meta.clientId);
  const caseObj = cases.find((c) => c.id === meta.caseId);

  const locked = recorder.status === 'recording' || recorder.status === 'paused' || saving;

  // Prefill from case/client navigation state
  useEffect(() => {
    const pre = loc.state;
    if (pre?.clientId) {
      const c = clients.find((x) => x.id === pre.clientId); const cs = cases.find((x) => x.id === pre.caseId);
      setMeta((m) => ({ ...m, clientId: pre.clientId, caseId: pre.caseId || '', title: cs ? `Meeting – ${cs.title.split(' – ')[0]}` : m.title, participants: m.participants.map((p) => (p.role === 'Client' ? { ...p, name: c?.name || '' } : p.role === 'Advocate' && cs ? { ...p, name: cs.advocate } : p)) }));
    }
  }, []); // eslint-disable-line

  // Warn on tab close while recording
  useEffect(() => {
    if (!locked && !recorder.result) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h);
  }, [locked, recorder.result]);

  const validate = () => {
    const er = {};
    if (!meta.clientId) er.clientId = 'Select a client.';
    if (!meta.caseId) er.caseId = 'Select a case.';
    if (!meta.title.trim()) er.title = 'Enter a meeting title.';
    if (!meta.consent) er.consent = true;
    if (!meta.participants.some((p) => p.name.trim())) er.participants = 'Add at least one participant with a name.';
    else if (meta.participants.some((p) => !p.name.trim())) er.participants = 'Fill in or remove empty participant rows.';
    setErrors(er);
    return !Object.keys(er).length;
  };

  const start = async () => {
    if (!validate()) { toast('Please complete the meeting setup before recording.', 'warn'); if (view === 'live') setSp({}); return; }
    setSaved(null);
    await recorder.start();
  };

  const save = async () => {
    if (!recorder.result) return;
    setSaving(true);
    try {
      const speakers = Object.fromEntries(Object.entries(liveSpeakers).map(([k, v]) => [k, v]));
      const out = await recordingService.saveFromStudio({ meta: { ...meta, title: meta.title.trim(), participants: meta.participants.filter((p) => p.name.trim()), speakers }, blob: recorder.result.blob, durationSec: recorder.result.durationSec, mimeType: recorder.result.mimeType });
      setSaved(out); toast('Recording saved to the Recording Library.');
      recorder.reset(); setMeta(newMeta(settings));
    } catch (e) { toast(`Could not save recording: ${apiError(e)}`, 'error'); }
    finally { setSaving(false); }
  };
  const discard = async (again) => {
    if (!(await confirm({ title: 'Discard recording?', message: 'This unsaved recording will be permanently deleted.', confirmLabel: 'Discard' }))) return;
    recorder.reset();
    toast('Recording discarded.', 'info');
    if (again) setTimeout(() => recorder.requestPermission(), 50);
  };

  const hasData = clients.length > 0;
  return (
    <>
      <PageHeader icon={Mic} title="Recording Studio" subtitle="Record advocate–client meetings with your browser microphone, then transcribe and analyze them."
        actions={<Link to="/recordings" className="btn-secondary">Recording Library</Link>} />
      {pendingDraft && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span>An unsaved recording was found from a previous session.</span>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={() => { recorder.restoreDraft(pendingDraft); setPendingDraft(null); }}>Recover unsaved recording</button>
            <button type="button" className="btn-secondary" onClick={() => { clearRecordingDraft().catch(() => {}); setPendingDraft(null); }}>Dismiss</button>
          </div>
        </div>
      )}
      <Tabs value={view} onChange={(v) => setSp(v === 'live' ? { view: 'live' } : {})} tabs={[{ value: 'studio', label: 'Studio' }, { value: 'live', label: 'Live Meeting Workspace' }]} />
      <div className="mt-5">
        {!hasData && view !== 'live' ? <div className="card"><EmptyState title="No clients yet" message="Create a client and a case before recording." action={<Link to="/clients" className="btn-primary">Add client</Link>} /></div> : view === 'studio' ? (
          <div className="grid gap-5 lg:grid-cols-5">
            {view === 'studio' && <div className="lg:col-span-2"><SessionSetup meta={meta} setMeta={setMeta} errors={errors} clients={clients} cases={cases} locked={locked} recorder={recorder} micDeviceId={micDeviceId} setMicDeviceId={setMicDeviceId} /></div>}
            <div className="space-y-5 lg:col-span-3">
              <RecorderPanel recorder={recorder} onStart={start} meta={meta} clientName={client?.name} caseNumber={caseObj?.number} />
              {recorder.status === 'stopped' && recorder.result && <SavedReview result={recorder.result} saving={saving} onSave={save} onDiscard={discard} />}
              {saved && (
                <div className="card border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">
                  <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">Recording saved · {saved.meeting.id}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">“{saved.recording.title}” is now in the Recording Library. Next, transcribe it in the Transcription Center.</p>
                  <div className="mt-3 flex flex-wrap gap-2"><Link className="btn-primary" to={`/transcriptions?meeting=${saved.meeting.id}`}><PlayCircle size={16} />Transcribe recording</Link><Link className="btn-secondary" to={`/recordings?open=${saved.recording.id}`}>Open in library</Link></div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {recorder.status === 'idle' && view === 'studio' && !meta.clientId && (
              <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4 text-sm"><span>Complete the meeting setup first (client, case, consent) in the Studio tab.</span><button className="btn-secondary" onClick={() => setSp({})}>Go to setup</button></div>
            )}
            <LiveWorkspace recorder={recorder} />
          </>
        )}
      </div>
    </>
  );
}
