export default function IconButton({ icon: Icon, label, onClick, tone = 'default', disabled, size = 16 }) {
  const t = { default: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-navy-800 dark:hover:text-white', danger: 'text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950', success: 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950' }[tone];
  return <button type="button" title={label} aria-label={label} disabled={disabled} onClick={(e) => { e.stopPropagation(); onClick?.(e); }} className={`rounded-lg p-1.5 transition disabled:opacity-40 ${t}`}><Icon size={size} /></button>;
}
