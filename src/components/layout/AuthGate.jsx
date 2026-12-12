import { useEffect } from 'react';
import { API_MODE } from '../../services/api/httpClient';
import { useAuth } from '../../context/authStore';
import LoginPage from '../../pages/LoginPage';

/** In API mode nothing renders until the user is signed in. In mock mode it is a pass-through. */
export default function AuthGate({ children }) {
  const { status, error, init, logout } = useAuth();
  useEffect(() => {
    if (!API_MODE) return undefined;
    init();
    const h = () => logout('Your session has expired. Please sign in again.');
    window.addEventListener('lexnote:unauthorized', h);
    return () => window.removeEventListener('lexnote:unauthorized', h);
  }, []); // eslint-disable-line
  if (!API_MODE || status === 'authed') return children;
  if (status === 'checking') return <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading…</div>;
  if (status === 'error') return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-medium">{error}</p><p className="text-sm text-slate-500">Make sure the LexNote API is running and VITE_API_BASE_URL is correct.</p>
      <button className="btn-primary" onClick={init}>Retry</button>
    </div>
  );
  return <LoginPage />;
}
