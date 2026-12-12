// WebSocket interface for FUTURE live audio streaming + transcript events.
// Not connected in this frontend-only demo. Event contract (proposed):
//   -> client sends binary audio chunks (MediaRecorder timeslice) after { type: 'start', meetingId }
//   <- server emits { type: 'transcript.partial'|'transcript.final', segment }, { type: 'speaker', ... }, { type: 'summary.update', ... }
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

export class LiveMeetingSocket {
  constructor(meetingId, { url = WS_URL } = {}) {
    this.meetingId = meetingId; this.url = url; this.ws = null; this.listeners = new Map();
  }
  on(type, fn) { (this.listeners.get(type) || this.listeners.set(type, new Set()).get(type)).add(fn); return () => this.listeners.get(type)?.delete(fn); }
  emit(type, payload) { this.listeners.get(type)?.forEach((fn) => fn(payload)); }
  connect() {
    this.ws = new WebSocket(`${this.url}/meetings/${this.meetingId}`);
    this.ws.binaryType = 'arraybuffer';
    this.ws.onopen = () => { this.ws.send(JSON.stringify({ type: 'start', meetingId: this.meetingId })); this.emit('open'); };
    this.ws.onmessage = (e) => { try { const m = JSON.parse(e.data); this.emit(m.type, m); } catch { /* ignore binary */ } };
    this.ws.onclose = () => this.emit('close');
    this.ws.onerror = (e) => this.emit('error', e);
  }
  sendAudioChunk(blob) { if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(blob); }
  close() { this.ws?.close(); }
}
