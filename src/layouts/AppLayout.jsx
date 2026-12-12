import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import { useStore } from '../context/store';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const theme = useStore((s) => s.settings.preferences.theme);
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-[1500px] flex-1 p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
