import { useEffect, useState } from 'react';
import { Mic, Settings, Trash2, Upload } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SettingsSection from '../components/common/SettingsSection';
import { Field, Select, TextInput, Toggle } from '../components/common/FormFields';
import { useStore } from '../context/store';
import { useUI } from '../context/UIContext';
import { isEmail } from '../utils/validators';
import { MEETING_TYPES } from '../utils/constants';
import { recordingService } from '../services/recordingService';
import { authApi } from '../services/api/authApi';
import { phaseAApi } from '../services/api/phaseAApi';
import { API_MODE } from '../services/api/httpClient';
import { clearAudioBlobs } from '../utils/audioDb';
import { initials } from '../utils/format';

export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const recordings = useStore((s) => s.recordings);
  const set = useStore((s) => s.set);
  const { toast, confirm } = useUI();
  const [profile, setProfile] = useState(settings.profile);
  const [pErr, setPErr] = useState({});
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErr, setPwErr] = useState({});
  const [pwSaving, setPwSaving] = useState(false);
  const [mics, setMics] = useState([]);

  const patch = (group, p) => set((s) => {
    const next = { ...s.settings, [group]: { ...s.settings[group], ...p } };
    if (API_MODE) phaseAApi.saveSettings(next).catch(() => {});
    return { settings: next };
  });

  const saveProfile = (e) => {
    e.preventDefault(); const er = {};
    if (profile.name.trim().length < 3) er.name = 'Enter your name.';
    if (!isEmail(profile.email)) er.email = 'Enter a valid email.';
    setPErr(er); if (Object.keys(er).length) return;
    patch('profile', { ...profile, name: profile.name.trim() }); toast('Profile saved.');
  };
  const savePassword = async (e) => {
    e.preventDefault();
    const er = {};
    if (!pw.current) er.current = 'Enter your current password.';
    if (pw.next.length < 8) er.next = 'New password must be at least 8 characters.';
    if (pw.confirm !== pw.next) er.confirm = 'Passwords do not match.';
    setPwErr(er);
    if (Object.keys(er).length) return;
    setPwSaving(true);
    try {
      await authApi.changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      toast('Password updated.');
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to update password.', 'error');
    } finally {
      setPwSaving(false);
    }
  };
  const onAvatar = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith('image/')) return toast('Please choose an image file.', 'error');
    if (f.size > 500 * 1024) return toast('Image must be smaller than 500 KB.', 'error');
    const r = new FileReader(); r.onload = () => { setProfile((p) => ({ ...p, avatar: r.result })); patch('profile', { avatar: r.result }); toast('Profile picture updated.'); }; r.readAsDataURL(f);
  };
  const loadMics = async () => {
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach((t) => t.stop()); const d = await navigator.mediaDevices.enumerateDevices(); setMics(d.filter((x) => x.kind === 'audioinput')); toast('Microphones loaded.'); }
    catch (e) { toast(e.name === 'NotAllowedError' ? 'Microphone permission denied.' : 'No microphone available.', 'error'); }
  };
  useEffect(() => {
    if (!API_MODE) return;
    phaseAApi.getSettings().then((res) => {
      if (res?.data && Object.keys(res.data).length) set((s) => ({ settings: { ...s.settings, ...res.data } }));
    }).catch(() => {});
  }, [set]);
  useEffect(() => { navigator.mediaDevices?.enumerateDevices?.().then((d) => setMics(d.filter((x) => x.kind === 'audioinput' && x.label))).catch(() => {}); }, []);

  const deleteAudio = async () => {
    const n = recordings.filter((r) => r.hasAudio).length;
    if (!n) return toast('No browser-recorded audio to delete.', 'info');
    if (API_MODE) {
      if (await confirm({ title: 'Delete all recordings?', message: `${n} recording(s) and their audio will be permanently deleted from the server. Meetings stay. This is logged.`, confirmLabel: 'Delete recordings' })) {
        for (const r of recordings.filter((x) => x.hasAudio)) await recordingService.remove(r.id);
        toast('Recordings deleted.');
      }
      return;
    }
    if (await confirm({ title: 'Delete all recorded audio?', message: `Audio files for ${n} recording(s) stored in this browser will be removed. Meetings, transcripts and notes stay.`, confirmLabel: 'Delete audio' })) {
      await clearAudioBlobs(); set((s) => ({ recordings: s.recordings.map((r) => (r.hasAudio ? { ...r, hasAudio: false, size: 0 } : r)) })); toast('Recorded audio deleted.');
    }
  };
  const reset = async () => { if (await confirm({ title: 'Reset all demo data?', message: 'Restores the sample data and deletes everything you created in this browser.', confirmLabel: 'Reset' })) { await clearAudioBlobs().catch(() => {}); useStore.getState().resetDemo(); toast('Demo data reset.'); } };

  const { preferences: pf, recording: rc, ai, privacy, notifications: nt } = settings;
  return (
    <>
      <PageHeader icon={Settings} title="Settings" subtitle="Preferences are saved in this browser (localStorage)." />
      {!API_MODE && <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"><b>Note:</b> These settings only change this frontend demo. They do not enforce security, consent, retention or access control — those must be implemented and enforced by the backend.</div>}
      <div className="grid gap-5 lg:grid-cols-2">
        <SettingsSection id="profile" title="Profile" description="Your reviewer identity on approvals.">
          <form onSubmit={saveProfile} className="space-y-4" noValidate>
            <div className="flex items-center gap-4">
              {profile.avatar ? <img src={profile.avatar} alt="Profile" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-violet-600 text-lg font-semibold text-white">{initials(profile.name.replace('Adv. ', ''))}</span>}
              <div className="flex gap-2"><label className="btn-secondary cursor-pointer"><Upload size={15} />Upload<input type="file" accept="image/*" className="hidden" onChange={onAvatar} /></label>{profile.avatar && <button type="button" className="btn-ghost" onClick={() => { setProfile({ ...profile, avatar: '' }); patch('profile', { avatar: '' }); }}>Remove</button>}</div>
            </div>
            <Field label="Name" error={pErr.name} required><TextInput value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} error={pErr.name} /></Field>
            <Field label="Email" error={pErr.email} required><TextInput value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} error={pErr.email} /></Field>
            <Field label="Role"><Select value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} options={['Senior Advocate', 'Advocate', 'Junior Advocate', 'Paralegal', 'Clerk']} /></Field>
            <button className="btn-primary" type="submit">Save profile</button>
          </form>
        </SettingsSection>
        <SettingsSection id="preferences" title="Preferences">
          <Field label="Theme"><Select value={pf.theme} onChange={(e) => patch('preferences', { theme: e.target.value })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} /></Field>
          <Field label="Interface language"><Select value={pf.language} onChange={(e) => patch('preferences', { language: e.target.value })} options={['English', 'Tamil', 'Tamil + English']} hint="UI text is English only in this demo" /></Field>
          <Field label="Default meeting type"><Select value={pf.defaultMeetingType} onChange={(e) => patch('preferences', { defaultMeetingType: e.target.value })} options={MEETING_TYPES} /></Field>
          <Field label="Default note format"><Select value={pf.defaultNoteFormat} onChange={(e) => patch('preferences', { defaultNoteFormat: e.target.value })} options={['Structured (18 sections)', 'Brief (summary + actions)']} /></Field>
        </SettingsSection>
        <SettingsSection id="recording" title="Recording">
          <Field label="Microphone preference"><Select value={rc.micDeviceId} onChange={(e) => patch('recording', { micDeviceId: e.target.value })} options={[{ value: '', label: 'System default' }, ...mics.filter((m) => m.deviceId && m.deviceId !== 'default').map((m, i) => ({ value: m.deviceId, label: m.label || `Microphone ${i + 1}` }))]} /></Field>
          <button className="btn-secondary" type="button" onClick={loadMics}><Mic size={15} />Detect microphones</button>
          <Field label="Audio quality"><Select value={rc.audioQuality} onChange={(e) => patch('recording', { audioQuality: e.target.value })} options={['Low (64 kbps)', 'Standard (128 kbps)', 'High (192 kbps)']} /></Field>
          <Toggle label="Noise suppression" checked={rc.noiseSuppression} onChange={(v) => patch('recording', { noiseSuppression: v })} />
          <Toggle label="Echo cancellation" checked={rc.echoCancellation} onChange={(v) => patch('recording', { echoCancellation: v })} />
        </SettingsSection>
        <SettingsSection id="ai" title="AI preferences" description="Stored for future integration. Demo generation does not change with these.">
          <Field label="Summary format"><Select value={ai.summaryFormat} onChange={(e) => patch('ai', { summaryFormat: e.target.value })} options={['Concise paragraph', 'Bullet points', 'Detailed narrative']} /></Field>
          <Field label="Note sections"><Select value={ai.noteSections} onChange={(e) => patch('ai', { noteSections: e.target.value })} options={['All sections', 'Core sections only']} /></Field>
          <Field label="Language preference"><Select value={ai.language} onChange={(e) => patch('ai', { language: e.target.value })} options={['Tamil + English', 'Tamil', 'English', 'Tanglish']} /></Field>
        </SettingsSection>
        <SettingsSection id="privacy" title="Privacy" description="Informational and local only.">
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-navy-800 dark:text-slate-300">Recording consent: always obtain informed consent from every participant before recording. The Studio requires you to confirm consent before each recording. {API_MODE ? 'Audio is stored on the server; each upload, playback and deletion is written to the audit log.' : 'Recorded audio in demo mode is stored only in your browser (IndexedDB).'}</p>
          <Toggle label="Require consent confirmation before recording" checked={privacy.requireConsent} onChange={(v) => patch('privacy', { requireConsent: v })} />
          <Field label="Data retention preference"><Select value={privacy.retention} onChange={(e) => patch('privacy', { retention: e.target.value })} options={['30 days', '90 days', '1 year', '7 years', 'Until deleted manually']} hint="Preference only – not enforced in the demo" /></Field>
          <div className="flex flex-wrap gap-2"><button className="btn-danger" onClick={deleteAudio}><Trash2 size={15} />Delete all recorded audio</button>{!API_MODE && <button className="btn-secondary" onClick={reset}>Reset demo data</button>}</div>
        </SettingsSection>
        <SettingsSection id="notifications" title="Notifications">
          <Toggle label="Reminder preferences – meeting follow-up reminders" checked={nt.reminders} onChange={(v) => patch('notifications', { reminders: v })} />
          <Toggle label="Task notifications" checked={nt.taskNotifications} onChange={(v) => patch('notifications', { taskNotifications: v })} />
          <Toggle label="Approval notifications" checked={nt.approvalNotifications} onChange={(v) => patch('notifications', { approvalNotifications: v })} />
        </SettingsSection>
        {API_MODE && (
          <SettingsSection id="security" title="Change password" description="Update your account password.">
            <form onSubmit={savePassword} className="space-y-4" noValidate>
              <Field label="Current password" error={pwErr.current} required><TextInput type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={pwErr.current} /></Field>
              <Field label="New password" error={pwErr.next} required><TextInput type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErr.next} /></Field>
              <Field label="Confirm new password" error={pwErr.confirm} required><TextInput type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErr.confirm} /></Field>
              <button className="btn-primary" type="submit" disabled={pwSaving}>{pwSaving ? 'Updating...' : 'Update password'}</button>
            </form>
          </SettingsSection>
        )}
      </div>
    </>
  );
}
