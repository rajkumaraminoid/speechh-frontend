import { Loader2 } from 'lucide-react';
export default function ProcessingBar({ processing }) {
  if (!processing) return null;
  return (
    <div className="card flex items-center gap-3 border-violet-200 bg-violet-50 p-3 dark:border-violet-900 dark:bg-violet-950/40">
      <Loader2 size={18} className="animate-spin text-violet-600" />
      <div className="flex-1">
        <div className="text-sm font-medium text-violet-800 dark:text-violet-200">{processing.stage}…</div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-violet-200 dark:bg-violet-900"><div className="h-full bg-violet-600 transition-all duration-500" style={{ width: `${processing.progress}%` }} /></div>
      </div>
    </div>
  );
}
