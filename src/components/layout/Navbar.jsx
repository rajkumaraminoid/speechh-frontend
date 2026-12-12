import { Menu, Moon, Sun } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import GlobalSearchBox from './GlobalSearchBox';
import NotificationPanel from './NotificationPanel';
import ProfileMenu from './ProfileMenu';
import { useStore } from '../../context/store';

export default function Navbar({ onMenu }) {
  const theme = useStore((s) => s.settings.preferences.theme);
  const set = useStore((s) => s.set);
  const toggle = () => set((s) => ({ settings: { ...s.settings, preferences: { ...s.settings.preferences, theme: theme === 'dark' ? 'light' : 'dark' } } }));
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-navy-800 dark:bg-navy-900/90">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <button className="btn-ghost !p-2 lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
        <div className="hidden min-w-0 shrink-0 md:block"><Breadcrumbs /></div>
        <div className="flex flex-1 justify-center px-2"><GlobalSearchBox /></div>
        <div className="flex items-center gap-1">
          <button className="btn-ghost !p-2" onClick={toggle} aria-label="Toggle theme" title="Toggle light/dark theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <NotificationPanel />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
