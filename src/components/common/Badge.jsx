const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950 dark:text-rose-300',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950 dark:text-amber-300',
  blue: 'bg-brand-50 text-brand-700 ring-brand-600/20 dark:bg-brand-950 dark:text-brand-300',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950 dark:text-violet-300',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-navy-800 dark:text-slate-300',
};
const MAP = {
  Active: 'green', Inactive: 'slate', Open: 'blue', 'In Progress': 'violet', 'On Hold': 'amber', Closed: 'slate',
  Completed: 'green', Approved: 'green', Saved: 'green', Pending: 'amber', 'Pending Review': 'amber', Processing: 'violet', 'Not started': 'slate', 'No notes': 'slate',
  Rejected: 'red', Overdue: 'red', High: 'red', Medium: 'amber', Low: 'slate', 'AI Draft': 'violet', Draft: 'violet', Unassigned: 'amber',
};
export default function Badge({ children, tone, className = '' }) {
  const t = tone || MAP[children] || 'slate';
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[t]} ${className}`}>{children}</span>;
}
