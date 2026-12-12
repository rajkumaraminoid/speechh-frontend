import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiError } from '../utils/apiError';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';
import ConfirmDialog from '../components/common/ConfirmDialog';

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

const ICONS = { success: CheckCircle2, error: XCircle, warn: AlertTriangle, info: Info };
const TONES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  error: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200',
  warn: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200',
  info: 'border-brand-200 bg-brand-50 text-brand-800 dark:border-brand-900 dark:bg-navy-800 dark:text-brand-200',
};

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const resolver = useRef(null);

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const confirm = useCallback((opts) => new Promise((resolve) => { resolver.current = resolve; setConfirmState(opts); }), []);
  const close = (v) => { resolver.current?.(v); resolver.current = null; setConfirmState(null); };

  // Any rejected API call that a component did not handle itself becomes an error toast.
  useEffect(() => {
    const h = (ev) => { if (ev.reason?.isAxiosError) { ev.preventDefault(); if (ev.reason.response?.status !== 401) toast(apiError(ev.reason), 'error'); } };
    window.addEventListener('unhandledrejection', h);
    return () => window.removeEventListener('unhandledrejection', h);
  }, [toast]);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);
  return (
    <UICtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2">
        {toasts.map((t) => {
          const I = ICONS[t.type] || Info;
          return (
            <div key={t.id} className={`pointer-events-auto flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm shadow-pop ${TONES[t.type]}`} role="status">
              <I size={18} className="mt-0.5 shrink-0" /><span className="flex-1">{t.message}</span>
              <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss"><X size={14} /></button>
            </div>
          );
        })}
      </div>
      {confirmState && <ConfirmDialog {...confirmState} onCancel={() => close(false)} onConfirm={(v) => close(v ?? true)} />}
    </UICtx.Provider>
  );
}
