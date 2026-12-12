import { Mic, MicOff } from 'lucide-react';
import { useLevel } from '../../hooks/useLevel';

export default function LevelMeter({ analyser, active, label = true }) {
  const level = useLevel(analyser, active);
  const bars = 16;
  return (
    <div className="flex items-center gap-2">
      {analyser ? <Mic size={15} className={active ? 'text-emerald-500' : 'text-slate-400'} /> : <MicOff size={15} className="text-slate-400" />}
      <div className="flex h-4 flex-1 items-end gap-0.5" role="meter" aria-valuenow={Math.round(level * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Microphone level">
        {Array.from({ length: bars }, (_, i) => {
          const on = level * bars > i;
          const c = i > bars * 0.8 ? 'bg-rose-500' : i > bars * 0.6 ? 'bg-amber-400' : 'bg-emerald-500';
          return <span key={i} className={`w-full rounded-sm ${on ? c : 'bg-slate-200 dark:bg-navy-700'}`} style={{ height: `${40 + (i / bars) * 60}%` }} />;
        })}
      </div>
      {label && <span className="w-9 text-right text-[11px] tabular-nums text-slate-500">{Math.round(level * 100)}%</span>}
    </div>
  );
}
