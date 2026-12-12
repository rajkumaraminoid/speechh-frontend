import { FlaskConical, Sparkles } from 'lucide-react';
import { API_MODE } from '../../services/api/httpClient';
export default function DemoBanner({ kind = 'transcription', className = '', children }) {
  if (API_MODE) return null;
  const text = { transcription: 'DEMO MODE – AI TRANSCRIPTION NOT CONNECTED', ai: 'AI GENERATED – DEMO DATA – VERIFY BEFORE USE', diarization: 'DEMO MODE – AUTOMATIC SPEAKER DIARIZATION NOT CONNECTED' }[kind];
  const Icon = kind === 'ai' ? Sparkles : FlaskConical;
  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold tracking-wide text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200 ${className}`}>
      <Icon size={14} className="shrink-0" /><span>{text}</span>
      {children && <span className="font-normal normal-case tracking-normal text-amber-700 dark:text-amber-300">— {children}</span>}
    </div>
  );
}
