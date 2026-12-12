import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../../context/store';
import { searchService } from '../../services/searchService';

export default function GlobalSearchBox() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ref = useRef(null);
  const state = useStore();
  const results = useMemo(() => searchService.search(state, q), [state.clients, state.cases, state.meetings, state.recordings, state.transcripts, state.analyses, state.tasks, q]); // eslint-disable-line

  useEffect(() => {
    const h = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ref.current?.querySelector('input')?.focus(); } };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, []);

  const submit = (e) => { e.preventDefault(); if (q.trim()) { nav(`/search?q=${encodeURIComponent(q.trim())}`); setOpen(false); } };
  const flat = results ? Object.entries(results).flatMap(([cat, items]) => items.slice(0, 2).map((i) => ({ ...i, cat }))).slice(0, 7) : [];

  return (
    <form ref={ref} onSubmit={submit} className="relative w-full max-w-md">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search clients, cases, transcripts…  (Ctrl+K)" aria-label="Global search" className="input !rounded-full !bg-slate-100 !pl-9 dark:!bg-navy-800" />
      {open && q.trim().length >= 2 && (
        <div className="card absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto p-1 shadow-pop">
          {flat.length === 0 && <div className="px-3 py-4 text-center text-sm text-slate-500">No results for “{q}”</div>}
          {flat.map((r) => (
            <button type="button" key={`${r.cat}-${r.id}`} onClick={() => { nav(r.to); setOpen(false); setQ(''); }} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-navy-800">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-brand-600">{r.cat}</span>
              <span className="truncate text-sm">{r.title}</span><span className="truncate text-xs text-slate-500">{r.sub}</span>
            </button>
          ))}
          <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-brand-600 hover:bg-brand-50 dark:hover:bg-navy-800">See all results →</button>
        </div>
      )}
    </form>
  );
}
