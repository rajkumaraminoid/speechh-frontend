import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMeetings } from './useApp';

/** Keeps the selected meeting in the URL (?meeting=) and falls back to the first match of `prefer`. */
export const useMeetingParam = (prefer = () => true) => {
  const meetings = useMeetings();
  const [sp, setSp] = useSearchParams();
  const fromUrl = sp.get('meeting');
  const valid = meetings.some((m) => m.id === fromUrl);
  const sorted = meetings.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  const fallback = (sorted.find(prefer) || sorted[0])?.id || '';
  const mid = valid ? fromUrl : fallback;
  const setMid = useCallback((id) => { const n = new URLSearchParams(sp); if (id) n.set('meeting', id); else n.delete('meeting'); n.delete('t'); setSp(n, { replace: true }); }, [sp, setSp]);
  useEffect(() => { if (!valid && fallback && fromUrl) setMid(fallback); }, [valid, fallback, fromUrl]); // eslint-disable-line
  return [mid, setMid, sp];
};
