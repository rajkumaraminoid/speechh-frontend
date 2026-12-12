import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchInput from '../components/common/SearchInput';
import EmptyState from '../components/common/EmptyState';
import { useStore } from '../context/store';
import { searchService } from '../services/searchService';

const Hit = ({ text, q }) => {
  const s = text || ''; const i = s.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return s;
  return <>{s.slice(0, i)}<mark className="rounded bg-yellow-200 px-0.5 dark:bg-yellow-600/50 dark:text-white">{s.slice(i, i + q.length)}</mark>{s.slice(i + q.length)}</>;
};

export default function GlobalSearchPage() {
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');
  const s = useStore();
  useEffect(() => { const t = setTimeout(() => setSp(q ? { q } : {}, { replace: true }), 250); return () => clearTimeout(t); }, [q]); // eslint-disable-line
  useEffect(() => { setQ(sp.get('q') || ''); }, [sp.get('q')]); // eslint-disable-line
  const results = useMemo(() => searchService.search(s, q), [s.clients, s.cases, s.meetings, s.recordings, s.transcripts, s.analyses, s.tasks, q]); // eslint-disable-line
  const total = results ? Object.values(results).reduce((a, b) => a + b.length, 0) : 0;
  return (
    <>
      <PageHeader icon={Search} title="Global Search" subtitle="Search clients, cases, meetings, recordings, transcript text, AI summaries, key facts and action items." />
      <SearchInput value={q} onChange={setQ} placeholder="Try “settlement deed”, “cheque”, “Anwar”, “சரி”…" className="mb-5 max-w-2xl" />
      {!results ? <div className="card"><EmptyState icon={Search} title="Start typing to search" message="Enter at least 2 characters. Results are grouped by category and open the related page." /></div>
        : total === 0 ? <div className="card"><EmptyState icon={Search} title={`No results for “${q}”`} message="Check the spelling or try a broader term." /></div>
        : (<>
          <p className="mb-3 text-sm text-slate-500">{total} result{total === 1 ? '' : 's'} in {Object.keys(results).length} categories</p>
          <div className="space-y-5">
            {Object.entries(results).map(([cat, items]) => (
              <section key={cat}><h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{cat} <span className="font-normal">({items.length})</span></h2>
                <div className="card divide-y divide-slate-100 dark:divide-navy-800">
                  {items.slice(0, 8).map((r) => <Link key={`${cat}-${r.id}`} to={r.to} className="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="text-sm font-medium"><Hit text={r.title} q={q.trim()} /></div><div className="text-xs text-slate-500">{r.sub}</div></Link>)}
                  {items.length > 8 && <div className="px-4 py-2 text-xs text-slate-400">+ {items.length - 8} more — refine your search</div>}
                </div></section>
            ))}
          </div></>)}
    </>
  );
}
