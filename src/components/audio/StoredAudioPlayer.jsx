import { forwardRef } from 'react';
import AudioPlayer from './AudioPlayer';
import { useAudioUrl } from '../../hooks/useAudioUrl';

/** Player for a recording saved in IndexedDB. */
const StoredAudioPlayer = forwardRef(function StoredAudioPlayer({ recording, ...rest }, ref) {
  const url = useAudioUrl(recording?.id, recording?.hasAudio);
  return <AudioPlayer ref={ref} src={url} durationHint={recording?.durationSec} emptyText={recording?.hasAudio ? 'Loading audio…' : 'Sample record – no audio file (only recordings made in this browser have playable audio).'} {...rest} />;
});
export default StoredAudioPlayer;
