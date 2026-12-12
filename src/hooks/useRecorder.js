import { useCallback, useEffect, useRef, useState } from 'react';
import { clearRecordingDraft, saveRecordingDraft } from '../utils/audioDb';

const pickMime = () => {
  const c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return c.find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || '';
};
const BITRATES = { 'Standard (128 kbps)': 128000, 'High (192 kbps)': 192000, 'Low (64 kbps)': 64000 };

/** Real browser recording: getUserMedia + MediaRecorder + Web Audio analyser. */
export const useRecorder = ({ deviceId = '', quality = 'Standard (128 kbps)', noiseSuppression = true, echoCancellation = true } = {}) => {
  const [status, setStatus] = useState('idle'); // idle | requesting | ready | recording | paused | stopped
  const [error, setError] = useState(null);
  const [permission, setPermission] = useState('unknown'); // unknown | granted | denied | unavailable
  const [devices, setDevices] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null); // { blob, url, durationSec, mimeType }
  const [analyser, setAnalyser] = useState(null);

  const stream = useRef(null), mr = useRef(null), chunks = useRef([]), ctx = useRef(null), timer = useRef(null);
  const acc = useRef(0), startedAt = useRef(0);

  const stopTimer = () => { clearInterval(timer.current); timer.current = null; };
  const tick = () => { stopTimer(); timer.current = setInterval(() => setElapsed(acc.current + (Date.now() - startedAt.current) / 1000), 200); };

  const refreshDevices = useCallback(async () => {
    try { const all = await navigator.mediaDevices.enumerateDevices(); setDevices(all.filter((d) => d.kind === 'audioinput')); } catch { /* ignore */ }
  }, []);

  const release = useCallback(() => {
    stopTimer();
    stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null;
    ctx.current?.close?.().catch(() => {}); ctx.current = null; setAnalyser(null);
  }, []);

  useEffect(() => () => release(), [release]);

  const requestPermission = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setPermission('unavailable');
      setError('This browser or context does not support audio recording. Use a recent Chrome/Edge/Firefox/Safari over HTTPS or localhost.');
      return false;
    }
    setStatus('requesting');
    try {
      release();
      const s = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: deviceId ? { exact: deviceId } : undefined, noiseSuppression, echoCancellation } });
      stream.current = s;
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx.current = new AC();
      const src = ctx.current.createMediaStreamSource(s);
      const an = ctx.current.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.8;
      src.connect(an); setAnalyser(an);
      setPermission('granted'); setStatus('ready');
      await refreshDevices();
      return true;
    } catch (e) {
      setStatus('idle');
      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') { setPermission('denied'); setError('Microphone permission was denied. Allow microphone access in your browser’s site settings and try again.'); }
      else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') { setPermission('unavailable'); setError('No microphone was found (or the selected device is unavailable). Connect a microphone and try again.'); }
      else if (e.name === 'NotReadableError') { setPermission('unavailable'); setError('The microphone is in use by another application or cannot be read.'); }
      else setError(`Could not access the microphone: ${e.message || e.name}`);
      return false;
    }
  }, [deviceId, noiseSuppression, echoCancellation, release, refreshDevices]);

  const start = useCallback(async () => {
    setError(null); setResult(null);
    if (!stream.current || !stream.current.active) { const ok = await requestPermission(); if (!ok) return; }
    try {
      const mimeType = pickMime();
      const rec = new MediaRecorder(stream.current, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: BITRATES[quality] || 128000 });
      chunks.current = [];
      rec.ondataavailable = (e) => {
        if (e.data?.size) {
          chunks.current.push(e.data);
          if (chunks.current.length % 3 === 0) {
            const type = rec.mimeType || mimeType || 'audio/webm';
            const blob = new Blob(chunks.current, { type });
            const durationSec = Math.max(1, Math.round(acc.current + (Date.now() - startedAt.current) / 1000));
            saveRecordingDraft({ blob, durationSec, mimeType: type, savedAt: Date.now() }).catch(() => {});
          }
        }
      };
      rec.onerror = (e) => { setError(`Recording error: ${e.error?.message || 'unknown error'}`); stopTimer(); setStatus('idle'); };
      rec.onstop = () => {
        const type = rec.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunks.current, { type });
        const durationSec = Math.max(1, Math.round(acc.current));
        if (!blob.size) { setError('Recording produced no audio data. Please try again.'); setStatus('ready'); return; }
        setResult({ blob, url: URL.createObjectURL(blob), durationSec, mimeType: type });
        setStatus('stopped');
      };
      mr.current = rec; acc.current = 0; startedAt.current = Date.now(); setElapsed(0);
      rec.start(1000); setStatus('recording'); tick();
    } catch (e) { setError(`Could not start recording: ${e.message}`); setStatus('ready'); }
  }, [quality, requestPermission]);

  const pause = useCallback(() => {
    if (mr.current?.state === 'recording') { mr.current.pause(); acc.current += (Date.now() - startedAt.current) / 1000; stopTimer(); setElapsed(acc.current); setStatus('paused'); }
  }, []);
  const resume = useCallback(() => {
    if (mr.current?.state === 'paused') { mr.current.resume(); startedAt.current = Date.now(); tick(); setStatus('recording'); }
  }, []);
  const stop = useCallback(() => {
    if (!mr.current || mr.current.state === 'inactive') return;
    if (mr.current.state === 'recording') acc.current += (Date.now() - startedAt.current) / 1000;
    stopTimer(); setElapsed(acc.current);
    mr.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop()); // release mic indicator
    ctx.current?.close?.().catch(() => {}); ctx.current = null; setAnalyser(null);
  }, []);

  const reset = useCallback(() => {
    if (result?.url) URL.revokeObjectURL(result.url);
    clearRecordingDraft().catch(() => {});
    release(); setResult(null); setElapsed(0); acc.current = 0; setStatus('idle'); setError(null);
  }, [result, release]);

  const restoreDraft = useCallback((draft) => {
    if (!draft?.blob) return;
    setResult({ blob: draft.blob, url: URL.createObjectURL(draft.blob), durationSec: draft.durationSec || 1, mimeType: draft.mimeType || 'audio/webm' });
    setElapsed(draft.durationSec || 1);
    setStatus('stopped');
  }, []);

  return { status, error, permission, devices, elapsed, result, analyser, requestPermission, refreshDevices, start, pause, resume, stop, reset, restoreDraft };
};
