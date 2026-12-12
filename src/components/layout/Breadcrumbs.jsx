import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { useStore } from '../../context/store';

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const clients = useStore((s) => s.clients);
  const cases = useStore((s) => s.cases);
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return <div className="text-sm font-medium text-slate-500">Dashboard</div>;
  const base = NAV_ITEMS.find((n) => n.to === `/${parts[0]}`);
  const crumbs = [{ label: base?.label || parts[0], to: `/${parts[0]}` }];
  if (parts[1]) {
    const label = parts[0] === 'clients' ? clients.find((c) => c.id === parts[1])?.name : parts[0] === 'cases' ? cases.find((c) => c.id === parts[1])?.number : parts[1];
    crumbs.push({ label: label || parts[1], to: pathname });
  }
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-slate-500">
      <Link to="/" className="hover:text-brand-600" aria-label="Home"><Home size={14} /></Link>
      {crumbs.map((c, i) => (
        <span key={c.to} className="flex items-center gap-1">
          <ChevronRight size={13} className="opacity-50" />
          {i === crumbs.length - 1 ? <span className="font-medium text-slate-800 dark:text-slate-100">{c.label}</span> : <Link to={c.to} className="hover:text-brand-600">{c.label}</Link>}
        </span>
      ))}
    </nav>
  );
}
