import { Link } from 'react-router-dom';
import EmptyState from '../common/EmptyState';

export default function Panel({ title, to, linkLabel = 'View all', children, empty, isEmpty }) {
  return (
    <div className="card flex flex-col">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-navy-800"><h3 className="text-sm font-semibold">{title}</h3>{to && <Link to={to} className="text-xs font-medium text-brand-600 hover:underline">{linkLabel}</Link>}</div>
      {isEmpty ? <EmptyState title={empty || 'Nothing here yet'} /> : <div className="divide-y divide-slate-100 dark:divide-navy-800">{children}</div>}
    </div>
  );
}
