import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, Trash2, UserCog, UserPlus, Wand2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import MeetingSelect from '../components/common/MeetingSelect';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { Field, Select, TextInput } from '../components/common/FormFields';
import { useMeetingBundle } from '../hooks/useApp';
import { useMeetingParam } from '../hooks/useMeetingParam';
import { speakerService } from '../services/speakerService';
import { phaseAApi } from '../services/api/phaseAApi';
import { API_MODE } from '../services/api/httpClient';
import { unassignedSpeakers } from '../data/generators';
import { useUI } from '../context/UIContext';
import { PARTICIPANT_ROLES, SPEAKER_COLORS, LANG_LABELS } from '../utils/constants';
import { apiError } from '../utils/apiError';
import { fmtClock } from '../utils/format';

export default function SpeakersPage() {
  const [mid, setMid] = useMeetingParam((m) => m.transcriptStatus === 'Completed');
  const { meeting, transcript, speakers } = useMeetingBundle(mid);
  const { toast, confirm } = useUI();
  const [filter, setFilter] = useState('');
  const [profiles, setProfiles] = useState([]);
  const [vpName, setVpName] = useState('');
  const [vpRole, setVpRole] = useState('Advocate');
  const [vpConsent, setVpConsent] = useState(false);
  const [vpFile, setVpFile] = useState(null);
  const [vpBusy, setVpBusy] = useState(false);

  const sps = speakers || unassignedSpeakers();
  const speakerIds = Object.keys(sps).filter((k) => k !== '_hints');
  const hints = Array.isArray(sps._hints) ? sps._hints : [];
  const counts = speakerService.counts(mid);
  useEffect(() => setFilter(''), [mid]);
  useEffect(() => {
    if (API_MODE) phaseAApi.listVoiceProfiles().then(setProfiles).catch(() => {});
  }, []);
  const ensure = (id, patch) => speakerService.update(mid, id, patch);

  const createProfile = async (e) => {
    e.preventDefault();
    if (!vpName.trim()) return toast('Enter a profile name.', 'error');
    if (!vpConsent) return toast('Explicit consent is required.', 'error');
    setVpBusy(true);
    try {
      const fd = new FormData();
      fd.append('name', vpName.trim());
      fd.append('role', vpRole);
      fd.append('consent', 'true');
      if (vpFile) fd.append('file', vpFile);
      const created = await phaseAApi.createVoiceProfile(fd);
      setProfiles((p) => [created, ...p]);
      setVpName(''); setVpConsent(false); setVpFile(null);
      toast(`Voice profile "${created.name}" created.`);
    } catch (err) {
      toast(apiError(err), 'error');
    } finally {
      setVpBusy(false);
    }
  };

  const enrollSpeaker = async (id, s) => {
    if (!(await confirm({ title: `Save voice sample for ${s.name || id}?`, message: 'Confirm that this participant has given explicit consent to store their voice profile for future meetings.', confirmLabel: 'Confirm & Save' }))) return;
    try {
      const fd = new FormData();
      fd.append('name', s.name || s.label || id);
      fd.append('role', s.role || 'Other');
      fd.append('consent', 'true');
      if (s.profileId) fd.append('profile_id', s.profileId);
      const saved = await phaseAApi.enrollMeetingSpeaker(mid, id, fd);
      setProfiles((p) => [saved, ...p.filter((x) => x.id !== saved.id)]);
      ensure(id, { profileId: saved.id, status: 'matched' });
      toast(`Voice sample saved for ${saved.name}.`);
    } catch (err) {
      toast(apiError(err), 'error');
    }
  };

  const deleteProfile = async (pid, name) => {
    if (!(await confirm({ title: `Delete voice profile "${name}"?`, message: 'This removes the profile and all associated biometric voice samples.', confirmLabel: 'Delete' }))) return;
    try {
      await phaseAApi.deleteVoiceProfile(pid);
      setProfiles((p) => p.filter((x) => x.id !== pid));
      toast('Voice profile deleted.');
    } catch (err) {
      toast(apiError(err), 'error');
    }
  };

  const autoMap = () => {
    const adv = meeting.participants.find((p) => p.role === 'Advocate'); const cl = meeting.participants.find((p) => p.role === 'Client'); const other = meeting.participants.find((p) => p.role === 'Other participant');
    if (adv) ensure('S1', { name: adv.name, role: 'Advocate' }); if (cl) ensure('S2', { name: cl.name, role: 'Client' }); if (other) ensure('S3', { name: other.name, role: 'Other participant' });
    toast('Speakers mapped from the meeting’s participant list (manual convenience, not automatic diarization).');
  };

  if (!meeting) return <><PageHeader icon={UserCog} title="Speaker Management" /><div className="card"><EmptyState title="No meetings yet" /></div></>;
  const segs = transcript.filter((g) => !filter || g.speaker === filter);

  return (
    <>
      <PageHeader icon={UserCog} title="Speaker Management" subtitle="Map diarized speakers to people and roles." actions={<button className="btn-secondary" onClick={autoMap}><Wand2 size={15} />Map from participants</button>} />
      <MeetingSelect value={mid} onChange={setMid} className="mb-4 max-w-xl" />
      {meeting.transcriptStatus !== 'Completed' ? (
        <div className="card"><EmptyState title="No transcript for this meeting" message="Run the demo transcription first to see speaker segments." action={<Link className="btn-primary" to={`/transcriptions?meeting=${mid}`}>Go to Transcription Center</Link>} /></div>
      ) : (
        <>
          <div className="mb-5 grid gap-4 md:grid-cols-3">
            {speakerIds.map((id, i) => {
              const s = sps[id] || { label: id, name: id, role: 'Other', color: SPEAKER_COLORS[i % SPEAKER_COLORS.length] };
              return (
                <div key={id} className={`card p-4 ${filter === id ? 'ring-2 ring-brand-500' : ''}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full" style={{ background: s.color || SPEAKER_COLORS[i % SPEAKER_COLORS.length] }} /><b>{s.label || id}</b></div>
                    <div className="flex items-center gap-1.5">
                      {s.confidence > 0 && <Badge tone={s.status === 'matched' ? 'green' : 'amber'}>{Math.round(s.confidence * 100)}%</Badge>}
                      <Badge>{s.role}</Badge>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Field label="Display name"><TextInput value={s.name} onChange={(e) => ensure(id, { name: e.target.value })} aria-label={`${s.label || id} display name`} /></Field>
                    <Field label="Role"><Select value={s.role} onChange={(e) => ensure(id, { role: e.target.value })} options={[...PARTICIPANT_ROLES, 'Junior Advocate', 'Witness', 'Other', 'Unassigned']} aria-label={`${s.label || id} role`} /></Field>
                    <div><div className="label">Colour</div><div className="flex gap-1.5">{SPEAKER_COLORS.map((c) => <button key={c} type="button" onClick={() => ensure(id, { color: c })} aria-label={`Set colour ${c}`} aria-pressed={s.color === c} className={`h-6 w-6 rounded-full ring-offset-2 dark:ring-offset-navy-900 ${s.color === c ? 'ring-2 ring-slate-700 dark:ring-white' : ''}`} style={{ background: c }} />)}</div></div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm dark:border-navy-800"><span className="text-slate-500">Transcript segments</span><b>{counts[id] || 0}</b></div>
                    <button className={`${filter === id ? 'btn-primary' : 'btn-secondary'} w-full`} onClick={() => setFilter(filter === id ? '' : id)}>{filter === id ? 'Showing only this speaker' : 'Filter transcript by speaker'}</button>
                    {API_MODE && <button type="button" className="btn-secondary w-full" onClick={() => enrollSpeaker(id, s)}><UserPlus size={14} />{s.profileId ? 'Add voice sample' : 'Save voice profile'}</button>}
                  </div>
                </div>
              );
            })}
          </div>
          {hints.length > 0 && (
            <div className="card mb-5 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <b>Possible speaker mismatch hints ({hints.length}):</b> Review segments {hints.map((h) => `${h.segmentId} (suggested: ${h.suggestedName}, ${Math.round(h.confidence * 100)}%)`).join(', ')}.
            </div>
          )}
          <div className="card">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-navy-800"><h3 className="font-semibold">Segments {filter && <span className="font-normal text-slate-500">· {sps[filter].label}</span>}</h3>{filter && <button className="btn-ghost !py-1" onClick={() => setFilter('')}>Clear filter</button>}</div>
            <div className="divide-y divide-slate-100 dark:divide-navy-800">
              {segs.map((g) => (
                <div key={g.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                  <span className="w-12 pt-0.5 font-mono text-xs text-slate-400">{fmtClock(g.start)}</span>
                  <div className="min-w-0 flex-1 border-l-4 pl-3" style={{ borderColor: sps[g.speaker].color }}><div className="mb-0.5 flex gap-2 text-xs"><b style={{ color: sps[g.speaker].color }}>{sps[g.speaker].name}</b><Badge tone="slate">{LANG_LABELS[g.lang]}</Badge></div><p className="text-sm">{g.text}</p></div>
                  <select className="input !w-44 !py-1 !text-xs" value={g.speaker} onChange={(e) => { speakerService.reassignSegment(mid, g.id, e.target.value); toast('Segment reassigned.', 'info'); }} aria-label="Reassign this segment to speaker">{speakerIds.map((id) => <option key={id} value={id}>{sps[id]?.label || id} – {sps[id]?.name || id}</option>)}</select>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4"><Link to={`/ai-intelligence?meeting=${mid}`} className="btn-primary">Continue to AI Intelligence →</Link></div>
        </>
      )}
      {API_MODE && (
        <div className="card mt-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Voice Profiles (ECAPA-TDNN)</h3>
              <p className="text-xs text-slate-500">Enrolled profiles with explicit consent are matched automatically across future meetings.</p>
            </div>
            <Badge tone="blue">{profiles.length} profiles</Badge>
          </div>
          <form onSubmit={createProfile} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-4 dark:border-navy-800">
            <Field label="Person name"><TextInput value={vpName} onChange={(e) => setVpName(e.target.value)} placeholder="e.g. Rajkumar" /></Field>
            <Field label="Role"><Select value={vpRole} onChange={(e) => setVpRole(e.target.value)} options={['Advocate', 'Client', 'Junior Advocate', 'Witness', 'Other']} /></Field>
            <Field label="Voice sample (optional)">
              <input type="file" accept="audio/*" className="input !py-1.5 text-xs" onChange={(e) => setVpFile(e.target.files?.[0] || null)} />
            </Field>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={vpConsent} onChange={(e) => setVpConsent(e.target.checked)} />
                Explicit consent obtained
              </label>
              <button type="submit" className="btn-primary justify-center" disabled={vpBusy}><Mic size={14} />{vpBusy ? 'Saving…' : 'Create profile'}</button>
            </div>
          </form>
          {profiles.length > 0 && (
            <div className="divide-y divide-slate-100 dark:divide-navy-800">
              {profiles.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <b>{p.name}</b> <Badge className="ml-1">{p.role}</Badge>
                    <span className="ml-2 text-xs text-slate-500">{p.sampleCount} sample(s) · {p.consent ? 'Consented' : 'No consent'}</span>
                  </div>
                  <button type="button" className="btn-ghost text-rose-600" onClick={() => deleteProfile(p.id, p.name)}><Trash2 size={14} />Delete</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
