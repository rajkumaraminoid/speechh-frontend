import { useEffect, useRef } from 'react';

/** Live microphone visualisation using the Web Audio AnalyserNode (real input, not simulated). */
export default function Waveform({ analyser, running = false, height = 120 }) {
  const ref = useRef(null);
  const hist = useRef([]);

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const resize = () => { const r = canvas.getBoundingClientRect(); canvas.width = r.width * dpr; canvas.height = r.height * dpr; };
    resize(); window.addEventListener('resize', resize);
    const buf = analyser ? new Uint8Array(analyser.fftSize) : null;
    let raf; let last = 0;
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 45) return; last = t;
      const W = canvas.width, H = canvas.height;
      if (analyser && running) {
        analyser.getByteTimeDomainData(buf);
        let peak = 0; for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128) / 128);
        hist.current.push(peak); const max = Math.floor(W / (5 * dpr));
        if (hist.current.length > max) hist.current.splice(0, hist.current.length - max);
      }
      ctx.clearRect(0, 0, W, H);
      const bw = 3 * dpr, gap = 2 * dpr, n = Math.floor(W / (bw + gap));
      const data = hist.current.slice(-n);
      const grad = ctx.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, '#3366ff'); grad.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = grad;
      for (let i = 0; i < n; i++) {
        const v = data[i - (n - data.length)];
        const h = Math.max(2 * dpr, (v ?? 0) * H * 0.95);
        const x = i * (bw + gap);
        ctx.globalAlpha = v == null ? 0.18 : 1;
        ctx.beginPath(); ctx.roundRect(x, (H - h) / 2, bw, h, bw / 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [analyser, running]);

  useEffect(() => { if (!analyser) hist.current = []; }, [analyser]);

  return <canvas ref={ref} style={{ height }} className="w-full rounded-lg bg-slate-50 dark:bg-navy-950" aria-label="Microphone waveform" />;
}
