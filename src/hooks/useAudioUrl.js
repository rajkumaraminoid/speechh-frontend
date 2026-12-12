import { useEffect, useState } from 'react';
import { recordingService } from '../services/recordingService';

/** Resolves a saved recording id to an object URL from IndexedDB. */
export const useAudioUrl = (recordingId, hasAudio) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let revoke;
    let alive = true;
    setUrl(null);
    if (!recordingId || !hasAudio) return undefined;
    recordingService.getBlob(recordingId).then((b) => {
      if (!alive || !b) return;
      revoke = URL.createObjectURL(b); setUrl(revoke);
    }).catch(() => {});
    return () => { alive = false; if (revoke) URL.revokeObjectURL(revoke); };
  }, [recordingId, hasAudio]);
  return url;
};
