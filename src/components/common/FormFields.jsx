export function Field({ label, error, required, children, hint, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="label">{label}{required && <span className="text-rose-500"> *</span>}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600" role="alert">{error}</p>}
    </div>
  );
}
export const TextInput = ({ error, ...p }) => <input {...p} className={`input ${error ? '!border-rose-400' : ''} ${p.className || ''}`} />;
export const TextArea = ({ error, ...p }) => <textarea {...p} className={`input ${error ? '!border-rose-400' : ''} ${p.className || ''}`} />;
export const Select = ({ options = [], placeholder, error, ...p }) => (
  <select {...p} className={`input ${error ? '!border-rose-400' : ''} ${p.className || ''}`}>
    {placeholder !== undefined && <option value="">{placeholder}</option>}
    {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
  </select>
);
export const Toggle = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm">
    <span>{label}</span>
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-navy-700'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  </label>
);
