import { useState } from 'react';
import { Check, Clock, Pencil, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fmtClock } from '../../utils/format';

export default function EditableItem({ item, meetingId, onSave, onDelete, multiline }) {
  const [edit, setEdit] = useState(false);
  const [val, setVal] = useState(item.text);
  const commit = () => { if (val.trim()) { onSave(val.trim()); setEdit(false); } };
  return (
    <div className="group rounded-lg border border-slate-200 bg-white p-3 dark:border-navy-700 dark:bg-navy-800/50">
      {edit ? (
        <div className="space-y-2">
          <textarea className="input" rows={multiline ? 5 : 2} value={val} onChange={(e) => setVal(e.target.value)} autoFocus aria-label="Edit text" />
          <div className="flex gap-2"><button className="btn-primary !py-1" onClick={commit} disabled={!val.trim()}><Check size={14} />Save</button><button className="btn-secondary !py-1" onClick={() => { setVal(item.text); setEdit(false); }}><X size={14} />Cancel</button></div>
        </div>
      ) : (
        <div className="flex items-start gap-2">
          <p className="flex-1 text-sm leading-relaxed">{item.text}</p>
          <div className="flex shrink-0 items-center gap-1">
            {item.ts != null && <Link to={`/transcriptions?meeting=${meetingId}&t=${item.ts}`} title="Open source in transcript" className="inline-flex items-center gap-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[11px] text-brand-700 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-300"><Clock size={11} />{fmtClock(item.ts)}</Link>}
            <button className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-navy-700" aria-label="Edit" onClick={() => { setVal(item.text); setEdit(true); }}><Pencil size={14} /></button>
            {onDelete && <button className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete" onClick={onDelete}><Trash2 size={14} /></button>}
          </div>
        </div>
      )}
    </div>
  );
}
