import { useState } from 'react';
import { Loader2, Scale } from 'lucide-react';
import { useAuth } from '../context/authStore';
import { apiError } from '../utils/apiError';

export default function LoginPage() {
  const login = useAuth((s) => s.login);
  const notice = useAuth((s) => s.error);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!email.trim() || !password) return setErr('Enter your email and password.');
    setBusy(true);
    try { await login(email.trim(), password); } catch (x) { setErr(x.response?.status === 401 ? 'Incorrect email or password.' : apiError(x)); } finally { setBusy(false); }
  };
  return (
    <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 via-navy-800 to-violet-900 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-7 shadow-pop" noValidate>
        <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white"><Scale size={22} /></div>
          <div><h1 className="text-lg font-semibold">LexNote</h1><p className="text-xs text-slate-500">Sign in to your account</p></div></div>
        {(err || notice) && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{err || notice}</div>}
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus /></div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}Sign in</button>
        <p className="text-center text-[11px] text-slate-400">Authorised users only. Access and audio playback are logged.</p>
      </form>
    </div>
  );
}
