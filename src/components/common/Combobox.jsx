import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

export default function Combobox({
  value,
  onChange,
  options = [],
  placeholder = 'Select or type…',
  error,
  disabled = false,
  onCreate,
  className = '',
}) {
  const norm = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selected = norm.find((o) => o.value === value);
  const [query, setQuery] = useState(selected?.label ?? value ?? '');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const match = norm.find((o) => o.value === value);
    setQuery(match ? match.label : (value || ''));
  }, [value, options.length]);

  useEffect(() => {
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = q ? norm.filter((o) => o.label.toLowerCase().includes(q)) : norm;
  const exact = norm.some((o) => o.label.toLowerCase() === q);

  const pick = (val, label) => {
    setQuery(label);
    setOpen(false);
    onChange(val);
  };

  const handleCreate = async () => {
    const text = query.trim();
    if (!text || busy) return;
    if (!onCreate) {
      pick(text, text);
      return;
    }
    setBusy(true);
    try {
      const created = await onCreate(text);
      if (created && typeof created === 'object') {
        pick(created.value ?? created.id, created.label ?? created.name ?? created.title ?? text);
      } else if (created) {
        pick(created, text);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          type="text"
          className={`input pr-8 ${error ? '!border-rose-400' : ''}`}
          value={query}
          disabled={disabled || busy}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const v = e.target.value;
            setQuery(v);
            setOpen(true);
            if (!onCreate) onChange(v);
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled || busy}
          onClick={() => setOpen((o) => !o)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          <ChevronDown size={15} />
        </button>
      </div>
      {open && !disabled && (
        <div className="absolute z-30 mt-1 max-h-52 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-navy-700 dark:bg-navy-900">
          {filtered.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => pick(o.value, o.label)}
              className={`block w-full px-3 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-navy-800 ${o.value === value ? 'bg-brand-50 font-medium text-brand-700 dark:bg-navy-800 dark:text-brand-300' : ''}`}
            >
              {o.label}
            </button>
          ))}
          {q && !exact && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={busy}
              className="flex w-full items-center gap-1.5 border-t border-slate-100 px-3 py-1.5 text-left text-sm font-medium text-brand-600 hover:bg-brand-50 dark:border-navy-800 dark:text-brand-400 dark:hover:bg-navy-800"
            >
              <Plus size={14} />
              {busy ? 'Adding…' : `Add "${query.trim()}"`}
            </button>
          )}
          {!filtered.length && !q && (
            <div className="px-3 py-1.5 text-xs text-slate-400">Type to search or add…</div>
          )}
        </div>
      )}
    </div>
  );
}
