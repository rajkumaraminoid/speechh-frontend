import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { sortBy } from '../../utils/format';
import EmptyState from './EmptyState';

/** Sortable + paginated table. columns: [{key,label,sortable,render,sortValue,className}] */
export default function DataTable({ columns, rows, rowKey = 'id', pageSize = 8, onRowClick, empty, initialSort }) {
  const [sort, setSort] = useState(initialSort || { key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [rows.length]);

  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    const col = columns.find((c) => c.key === sort.key);
    return sortBy(rows, sort.key, sort.dir, col?.sortValue ? (r) => col.sortValue(r) : undefined);
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const cur = Math.min(page, pages);
  const slice = sorted.slice((cur - 1) * pageSize, cur * pageSize);
  const toggle = (k) => setSort((s) => (s.key === k ? { key: k, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: 'asc' }));

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse">
          <thead className="bg-slate-50 dark:bg-navy-800/60">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`th ${c.className || ''}`} aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  {c.sortable === false ? c.label : (
                    <button className="inline-flex items-center gap-1 uppercase hover:text-slate-800 dark:hover:text-white" onClick={() => toggle(c.key)}>
                      {c.label}
                      {sort.key === c.key ? (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
            {slice.map((r) => (
              <tr key={r[rowKey]} className={`transition hover:bg-slate-50/80 dark:hover:bg-navy-800/50 ${onRowClick ? 'cursor-pointer' : ''}`} onClick={() => onRowClick?.(r)}>
                {columns.map((c) => <td key={c.key} className={`td ${c.className || ''}`}>{c.render ? c.render(r) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!slice.length && (empty || <EmptyState icon={Inbox} title="No records found" message="Try adjusting your search or filters." />)}
      {sorted.length > pageSize && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500 dark:border-navy-800">
          <span>Showing {(cur - 1) * pageSize + 1}–{Math.min(cur * pageSize, sorted.length)} of {sorted.length}</span>
          <div className="flex items-center gap-1">
            <button className="btn-ghost !p-1.5" disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
            <span className="px-2">Page {cur} / {pages}</span>
            <button className="btn-ghost !p-1.5" disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
