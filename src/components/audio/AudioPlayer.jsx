import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { fmtClock } from '../../utils/format';

/** Audio player with imperative seek(). Handles MediaRecorder blobs whose duration is initially Infinity. */
const AudioPlayer = forwardRef(function AudioPlayer({ src, durationHint = 0, onTime, compact = false, emptyText = 'No audio file for this sample record.' }, ref) {
  const a = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(durationHint);
  const [rate, setRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [err, setErr] = useState('');

  useImperativeHandle(ref, () => ({
    seek: (t) => { if (a.current) { a.current.currentTime = Math.max(0, t); a.current.play().catch(() => {}); } },
    play: () => a.current?.play(), pause: () => a.current?.pause(),
  }));

  useEffect(() => { setPlaying(false); setCur(0); setDur(durationHint); setErr(''); }, [src]); // eslint-disable-line

  const onMeta = () => {
    const el = a.current; if (!el) return;
    if (el.duration === Infinity || isNaN(el.duration)) {
      el.currentTime = 1e101;
      const fix = () => { el.removeEventListener('timeupdate', fix); if (isFinite(el.duration)) setDur(el.duration); el.currentTime = 0; };
      el.addEventListener('timeupdate', fix);
    } else setDur(el.duration);
  };

  if (!src) return <div className="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-xs text-slate-500 dark:border-navy-700">{emptyText}</div>;
  const total = dur || durationHint || 0;
  return (
    <div className={`flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-navy-700 dark:bg-navy-800/60 ${compact ? 'py-1.5' : 'py-2.5'}`}>
      <audio ref={a} src={src} preload="metadata" onLoadedMetadata={onMeta} onError={() => setErr('Audio could not be played.')}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => { setCur(e.currentTarget.currentTime); onTime?.(e.currentTarget.currentTime); }} />
      <button type="button" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white hover:bg-brand-700" onClick={() => (playing ? a.current.pause() : a.current.play().catch(() => setErr('Playback was blocked by the browser.')))} aria-label={playing ? 'Pause playback' : 'Play recording'}>
        {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
      </button>
      <span className="w-11 text-xs tabular-nums text-slate-600 dark:text-slate-300">{fmtClock(cur)}</span>
      <input type="range" min={0} max={total || 1} step={0.1} value={Math.min(cur, total || 1)} onChange={(e) => { a.current.currentTime = +e.target.value; }} className="h-1.5 flex-1 cursor-pointer accent-brand-600" aria-label="Seek" />
      <span className="w-11 text-xs tabular-nums text-slate-500">{fmtClock(total)}</span>
      {!compact && <select value={rate} onChange={(e) => { setRate(+e.target.value); a.current.playbackRate = +e.target.value; }} className="rounded border border-slate-300 bg-white px-1 py-0.5 text-xs dark:border-navy-700 dark:bg-navy-800" aria-label="Playback speed">{[0.75, 1, 1.25, 1.5, 2].map((r) => <option key={r} value={r}>{r}x</option>)}</select>}
      <button type="button" className="text-slate-500 hover:text-slate-800 dark:hover:text-white" onClick={() => { a.current.muted = !muted; setMuted(!muted); }} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
      {err && <span className="text-xs text-rose-600">{err}</span>}
    </div>
  );
});
export default AudioPlayer;
