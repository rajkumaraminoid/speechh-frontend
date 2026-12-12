import { Circle, Mic, Pause, Play, Square } from 'lucide-react';
import Waveform from '../audio/Waveform';
import LevelMeter from '../audio/LevelMeter';
import { fmtClock } from '../../utils/format';

export const STATUS_LABEL = { idle: 'Not recording', requesting: 'Requesting microphone…', ready: 'Ready to record', recording: 'Recording', paused: 'Paused', stopped: 'Stopped' };

export function RecordingIndicator({ status }) {
  const on = status === 'recording', paused = status === 'paused';
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-rose-50 text-rose-600 dark:bg-rose-950' : paused ? 'bg-amber-50 text-amber-700 dark:bg-amber-950' : 'bg-slate-100 text-slate-500 dark:bg-navy-800'}`}>
      <span className={`h-2.5 w-2.5 rounded-full ${on ? 'rec-pulse bg-rose-500' : paused ? 'bg-amber-500' : 'bg-slate-400'}`} />{on ? 'REC' : STATUS_LABEL[status]}
    </span>
  );
}

export function RecorderControls({ recorder, onStart, size = 'lg' }) {
  const { status } = recorder;
  const rec = status === 'recording', paused = status === 'paused';
  const big = size === 'lg' ? 'px-5 py-3 text-base' : '';
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {!rec && !paused && <button className={`btn-primary ${big} !bg-rose-600 hover:!bg-rose-700`} disabled={status === 'requesting' || status === 'stopped'} onClick={onStart}><Circle size={16} fill="currentColor" />Start recording</button>}
      {rec && <button className={`btn-secondary ${big}`} onClick={recorder.pause}><Pause size={16} />Pause</button>}
      {paused && <button className={`btn-primary ${big}`} onClick={recorder.resume}><Play size={16} />Resume</button>}
      <button className={`btn-secondary ${big}`} disabled={!rec && !paused} onClick={recorder.stop}><Square size={15} fill="currentColor" />Stop</button>
    </div>
  );
}

export default function RecorderPanel({ recorder, onStart, meta, clientName, caseNumber }) {
  const { status, elapsed, analyser } = recorder;
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-navy-800">
        <h2 className="text-base font-semibold">2 · Recording</h2><RecordingIndicator status={status} />
      </div>
      <div className="p-5">
        <div className="text-center">
          <div className={`font-mono text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl ${status === 'recording' ? 'text-rose-600' : 'text-navy-900 dark:text-white'}`} aria-live="off">{fmtClock(elapsed)}</div>
          <div className="mt-1 text-xs uppercase tracking-widest text-slate-400">Audio duration</div>
        </div>
        <div className="mt-5"><Waveform analyser={analyser} running={status === 'recording'} height={110} /></div>
        <div className="mt-3"><LevelMeter analyser={analyser} active={status === 'recording'} /></div>
        <div className="mt-5"><RecorderControls recorder={recorder} onStart={onStart} /></div>
        <p className="mt-3 text-center text-xs text-slate-500">{status === 'idle' || status === 'ready' ? 'Audio stays in this browser until saved. Saving uploads it to the server; transcription sends it to the speech-to-text provider.' : STATUS_LABEL[status]}</p>
      </div>
      <div className="grid gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs sm:grid-cols-3 dark:border-navy-800 dark:bg-navy-800/30">
        <div><div className="text-slate-500">Client</div><div className="truncate font-medium">{clientName || '—'}</div></div>
        <div><div className="text-slate-500">Case</div><div className="truncate font-medium">{caseNumber || '—'}</div></div>
        <div><div className="text-slate-500">Participants</div><div className="truncate font-medium">{meta.participants.filter((p) => p.name).map((p) => `${p.name} (${p.role})`).join(', ') || '—'}</div></div>
      </div>
    </div>
  );
}

export const MicStatus = ({ permission, status }) => (
  <span className="inline-flex items-center gap-1.5 text-xs"><Mic size={13} className={permission === 'granted' ? 'text-emerald-500' : 'text-slate-400'} />{permission === 'granted' ? (status === 'recording' ? 'Mic live' : 'Mic ready') : permission === 'denied' ? 'Permission denied' : permission === 'unavailable' ? 'Unavailable' : 'Not requested'}</span>
);
