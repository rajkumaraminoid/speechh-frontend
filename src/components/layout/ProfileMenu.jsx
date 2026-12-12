import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, RotateCcw, Settings, User } from 'lucide-react';
import { useStore } from '../../context/store';
import { initials } from '../../utils/format';
import { useUI } from '../../context/UIContext';
import { clearAudioBlobs } from '../../utils/audioDb';
import { API_MODE } from '../../services/api/httpClient';
import { useAuth } from '../../context/authStore';

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const profile = useStore((s) => s.settings.profile);
  const resetDemo = useStore((s) => s.resetDemo);
  const { confirm, toast } = useUI();
  const nav = useNavigate();
  const logout = useAuth((s) => s.logout);
  const user = useAuth((s) => s.user);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  const reset = async () => {
    setOpen(false);
    if (await confirm({ title: 'Reset demo data?', message: 'This restores the original sample data and deletes all recordings you created in this browser.', confirmLabel: 'Reset demo data' })) {
      await clearAudioBlobs().catch(() => {}); resetDemo(); toast('Demo data has been reset.'); nav('/');
    }
  };
  return (
    <div ref={ref} className="relative">
      <button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-slate-100 dark:hover:bg-navy-800" onClick={() => setOpen(!open)} aria-label="User menu">
        {profile.avatar ? <img src={profile.avatar} alt="" className="h-8 w-8 rounded-full object-cover" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-violet-600 text-xs font-semibold text-white">{initials(profile.name.replace('Adv. ', ''))}</span>}
        <span className="hidden text-left sm:block"><span className="block text-sm font-medium leading-tight">{profile.name}</span><span className="block text-[11px] text-slate-500">{profile.role}</span></span>
      </button>
      {open && (
        <div className="card absolute right-0 top-full z-40 mt-2 w-56 p-1 shadow-pop">
          {[['Profile & settings', User, '/settings'], ['Preferences', Settings, '/settings']].map(([l, I, to]) => (
            <button key={l} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-800" onClick={() => { nav(to); setOpen(false); }}><I size={15} />{l}</button>
          ))}
          {!API_MODE && <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-800" onClick={reset}><RotateCcw size={15} />Reset demo data</button>}
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-800" onClick={() => { setOpen(false); if (API_MODE) { logout(); nav('/'); } else toast('Sign-out is not available in demo (mock) mode.', 'info'); }}><LogOut size={15} />{API_MODE ? `Sign out${user ? ` (${user.email})` : ''}` : 'Sign out (demo)'}</button>
        </div>
      )}
    </div>
  );
}
