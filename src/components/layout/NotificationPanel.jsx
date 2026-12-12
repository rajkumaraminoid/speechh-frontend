import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useStore } from '../../context/store';
import { activityService } from '../../services/activityService';
import { fmtDateTime } from '../../utils/format';

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const items = useStore((s) => s.notifications);
  const nav = useNavigate();
  const ref = useRef(null);
  const unread = items.filter((n) => !n.read).length;
  useEffect(() => {
    const h = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button className="btn-ghost relative !p-2" onClick={() => setOpen(!open)} aria-label="Notifications"><Bell size={18} />{unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unread}</span>}</button>
      {open && (
        <div className="card absolute right-0 top-full z-40 mt-2 w-80 shadow-pop">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-navy-800">
            <span className="text-sm font-semibold">Notifications</span>
            <div className="flex gap-1">
              <button className="btn-ghost !p-1.5" title="Mark all read" onClick={activityService.markAllRead}><CheckCheck size={15} /></button>
              <button className="btn-ghost !p-1.5" title="Clear all" onClick={activityService.clearNotifications}><Trash2 size={15} /></button>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <div className="p-6 text-center text-sm text-slate-500">You’re all caught up.</div>}
            {items.map((n) => (
              <button key={n.id} onClick={() => { activityService.markRead(n.id); nav(n.link || '/'); setOpen(false); }} className={`flex w-full gap-2 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50 dark:border-navy-800 dark:hover:bg-navy-800 ${n.read ? 'opacity-60' : ''}`}>
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                <span><span className="block text-sm">{n.text}</span><span className="text-[11px] text-slate-400">{fmtDateTime(n.at)}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
