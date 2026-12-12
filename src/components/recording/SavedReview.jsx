import { Save, Trash2, RotateCcw } from 'lucide-react';
import AudioPlayer from '../audio/AudioPlayer';
import { fmtBytes, fmtClock } from '../../utils/format';

export default function SavedReview({ result, saving, onSave, onDiscard }) {
  return (
    <div className="card border-emerald-200 p-5 dark:border-emerald-900">
      <h2 className="text-base font-semibold">3 · Review recording</h2>
      <p className="mb-3 text-xs text-slate-500">Play back the captured audio, then save it to the Recording Library or discard it.</p>
      <AudioPlayer src={result.url} durationHint={result.durationSec} />
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500"><span>Duration: <b className="text-slate-700 dark:text-slate-200">{fmtClock(result.durationSec)}</b></span><span>Size: <b className="text-slate-700 dark:text-slate-200">{fmtBytes(result.blob.size)}</b></span><span>Format: <b className="text-slate-700 dark:text-slate-200">{result.mimeType}</b></span></div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={onSave} disabled={saving}><Save size={16} />{saving ? 'Saving…' : 'Save recording'}</button>
        <button className="btn-secondary" onClick={() => onDiscard(true)} disabled={saving}><RotateCcw size={15} />Discard & re-record</button>
        <button className="btn-ghost text-rose-600" onClick={() => onDiscard(false)} disabled={saving}><Trash2 size={15} />Discard</button>
      </div>
    </div>
  );
}
