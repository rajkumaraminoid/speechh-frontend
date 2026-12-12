import { CheckCircle2, Mic, ShieldAlert } from 'lucide-react';
import { Field, Select, TextInput } from '../common/FormFields';
import ParticipantEditor from './ParticipantEditor';
import { MEETING_TYPES } from '../../utils/constants';

export default function SessionSetup({ meta, setMeta, errors, clients, cases, locked, recorder, micDeviceId, setMicDeviceId }) {
  const caseOptions = cases.filter((c) => c.clientId === meta.clientId);
  const perm = recorder.permission;
  const set = (k) => (e) => setMeta((m) => ({ ...m, [k]: e.target.value }));
  const onClient = (e) => {
    const clientId = e.target.value; const client = clients.find((c) => c.id === clientId);
    setMeta((m) => ({ ...m, clientId, caseId: '', participants: m.participants.map((p) => (p.role === 'Client' ? { ...p, name: client?.name || '' } : p)) }));
  };
  const onCase = (e) => {
    const caseId = e.target.value; const c = cases.find((x) => x.id === caseId);
    setMeta((m) => ({ ...m, caseId, title: m.title || (c ? `Meeting – ${c.title.split(' – ')[0]}` : ''), participants: m.participants.map((p) => (p.role === 'Advocate' && c ? { ...p, name: c.advocate } : p)) }));
  };
  return (
    <div className="card p-5">
      <h2 className="mb-1 text-base font-semibold">1 · Meeting setup</h2>
      <p className="mb-4 text-xs text-slate-500">Complete these details before recording. The form locks while a recording is in progress.</p>
      <fieldset disabled={locked} className="grid gap-4 disabled:opacity-60">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Client" required error={errors.clientId}><Select value={meta.clientId} onChange={onClient} error={errors.clientId} placeholder="Select client…" options={clients.filter((c) => c.status === 'Active').map((c) => ({ value: c.id, label: c.name }))} /></Field>
          <Field label="Case" required error={errors.caseId}><Select value={meta.caseId} onChange={onCase} error={errors.caseId} placeholder={meta.clientId ? (caseOptions.length ? 'Select case…' : 'No cases for this client') : 'Select a client first'} options={caseOptions.map((c) => ({ value: c.id, label: `${c.number} – ${c.title}` }))} disabled={!meta.clientId} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Meeting title" required error={errors.title}><TextInput value={meta.title} onChange={set('title')} error={errors.title} placeholder="e.g. Initial consultation" /></Field>
          <Field label="Meeting type"><Select value={meta.type} onChange={set('type')} options={MEETING_TYPES} /></Field>
        </div>
        <Field label="Participants & roles" required error={errors.participants}><ParticipantEditor participants={meta.participants} onChange={(participants) => setMeta((m) => ({ ...m, participants }))} /></Field>
        <Field label="Microphone" hint="Device names appear after microphone permission is granted.">
          <Select value={micDeviceId} onChange={(e) => setMicDeviceId(e.target.value)} options={[{ value: '', label: 'System default microphone' }, ...recorder.devices.filter((d) => d.deviceId && d.deviceId !== 'default').map((d, i) => ({ value: d.deviceId, label: d.label || `Microphone ${i + 1}` }))]} />
        </Field>
        <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${errors.consent ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-navy-700'}`}>
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={meta.consent} onChange={(e) => setMeta((m) => ({ ...m, consent: e.target.checked }))} />
          <span><b>Recording consent confirmed.</b> All participants have been informed of and have consented to this meeting being recorded and transcribed.{errors.consent && <span className="mt-1 block text-xs text-rose-600">Consent must be confirmed before recording.</span>}</span>
        </label>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-navy-800">
        <button type="button" className="btn-secondary" disabled={locked || recorder.status === 'requesting'} onClick={() => recorder.requestPermission()}><Mic size={16} />{perm === 'granted' ? 'Re-check microphone' : 'Request microphone permission'}</button>
        {perm === 'granted' && <span className="flex items-center gap-1 text-sm text-emerald-600"><CheckCircle2 size={16} />Microphone ready</span>}
        {perm === 'denied' && <span className="flex items-center gap-1 text-sm text-rose-600"><ShieldAlert size={16} />Permission denied</span>}
      </div>
      {recorder.error && <div role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{recorder.error}</div>}
    </div>
  );
}
