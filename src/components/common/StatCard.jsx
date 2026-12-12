import { Link } from 'react-router-dom';
export default function StatCard({ label, value, icon: Icon, tone = 'blue', to, hint }) {
  const tones = { blue: 'bg-brand-50 text-brand-600 dark:bg-brand-950', violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950', green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950', amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950', rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950', slate: 'bg-slate-100 text-slate-600 dark:bg-navy-800' };
  const body = (
    <div className="card flex items-center gap-4 p-4 transition hover:shadow-pop">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>{Icon && <Icon size={20} />}</div>
      <div className="min-w-0">
        <div className="text-2xl font-semibold leading-none text-navy-900 dark:text-white">{value}</div>
        <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{label}</div>
        {hint && <div className="text-[11px] text-slate-400">{hint}</div>}
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{body}</Link> : body;
}
