import { NavLink } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { useStats } from '../../hooks/useApp';

export default function Sidebar({ open, onClose }) {
  const stats = useStats();
  const badges = { '/approval': stats.pending, '/tasks': stats.overdue };
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-gradient-to-b from-navy-900 to-navy-950 text-slate-300 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-lg"><Scale size={18} /></div>
            <div><div className="text-[15px] font-semibold leading-tight text-white">LexNote</div><div className="text-[10px] uppercase tracking-widest text-navy-300">Legal Meeting AI</div></div>
          </div>
          <button className="rounded p-1 hover:bg-navy-800 lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 pt-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) => `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-brand-600/20 font-medium text-white ring-1 ring-brand-500/40' : 'hover:bg-navy-800/70 hover:text-white'}`}>
              <Icon size={17} className="shrink-0 opacity-90" />
              <span className="flex-1 truncate">{label}</span>
              {badges[to] > 0 && <span className="rounded-full bg-violet-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">{badges[to]}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
