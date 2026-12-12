import { NOTE_SECTIONS } from '../../utils/constants';

export default function NotesEditor({ sections, onChange }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {NOTE_SECTIONS.map((s) => {
        const isList = s.type === 'list';
        const raw = sections?.[s.key];
        const val = isList ? (Array.isArray(raw) ? raw : []) : (raw ?? '');
        const wide = ['detailedSummary', 'verificationNotes', 'meetingInfo', 'clientInfo', 'caseInfo'].includes(s.key);
        return (
          <div key={s.key} className={`card p-4 ${wide ? 'lg:col-span-2' : ''}`}>
            <label htmlFor={`n-${s.key}`} className="mb-1.5 flex items-center justify-between text-sm font-semibold">{s.label}{isList && <span className="text-[11px] font-normal text-slate-400">one item per line</span>}</label>
            <textarea id={`n-${s.key}`} className="input" rows={isList ? Math.max(3, val.length + 1) : wide ? 4 : 3}
              value={isList ? val.join('\n') : val}
              onChange={(e) => onChange(s.key, isList ? e.target.value.split('\n') : e.target.value)} />
          </div>
        );
      })}
    </div>
  );
}
