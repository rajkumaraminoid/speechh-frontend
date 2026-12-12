import { useEffect, useState } from 'react';

/** Returns a 0..1 input level from a Web Audio AnalyserNode (~20fps). */
export const useLevel = (analyser, active = true) => {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!analyser || !active) { setLevel(0); return undefined; }
    const buf = new Uint8Array(analyser.fftSize);
    let raf; let last = 0;
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 50) return; last = t;
      analyser.getByteTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 3.2));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [analyser, active]);
  return level;
};
