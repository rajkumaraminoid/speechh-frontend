import { isOverdue } from '../utils/format';

const monthKey = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const monthLabel = (k) => new Date(`${k}-01`).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
const last6 = () => Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i)); return monthKey(d.toISOString()); });
const count = (arr, fn) => { const o = {}; arr.forEach((x) => { const k = fn(x); o[k] = (o[k] || 0) + 1; }); return o; };
const toArr = (o) => Object.entries(o).map(([name, value]) => ({ name, value }));

export const analyticsService = {
  stats(s) {
    const notes = Object.values(s.notes);
    return {
      clients: s.clients.length, cases: s.cases.length, meetings: s.meetings.length, recordings: s.recordings.length,
      transcriptions: s.meetings.filter((m) => m.transcriptStatus === 'Completed').length,
      notesGenerated: notes.length,
      pending: notes.filter((n) => n.status === 'Pending Review').length,
      approved: notes.filter((n) => n.status === 'Approved').length,
      rejected: notes.filter((n) => n.status === 'Rejected').length,
      recordingHours: s.recordings.reduce((a, r) => a + (r.durationSec || 0), 0) / 3600,
      openTasks: s.tasks.filter((t) => t.status !== 'Completed').length,
      overdue: s.tasks.filter(isOverdue).length,
    };
  },
  monthly(s) {
    const keys = last6();
    return keys.map((k) => ({
      month: monthLabel(k),
      meetings: s.meetings.filter((m) => monthKey(m.date) === k).length,
      hours: +(s.recordings.filter((r) => monthKey(r.createdAt) === k).reduce((a, r) => a + r.durationSec, 0) / 3600).toFixed(2),
      minutes: Math.round(s.recordings.filter((r) => monthKey(r.createdAt) === k).reduce((a, r) => a + r.durationSec, 0) / 60),
    }));
  },
  processing(s) { return toArr(count(s.meetings, (m) => m.transcriptStatus)); },
  approval(s) { return toArr(count(Object.values(s.notes), (n) => n.status)); },
  language(s) {
    const L = { ta: 'Tamil', 'ta-en': 'Tanglish', en: 'English', mixed: 'Tamil + English' };
    const all = Object.values(s.transcripts).flat();
    return toArr(count(all, (g) => L[g.lang] || g.lang));
  },
  tasks(s) { return toArr(count(s.tasks, (t) => (isOverdue(t) ? 'Overdue' : t.status))); },
  trends(s) {
    const keys = last6(); let cum = 0;
    return keys.map((k) => { cum += s.meetings.filter((m) => monthKey(m.date) === k).length; return { month: monthLabel(k), total: cum, notes: Object.values(s.notes).filter((n) => monthKey(n.generatedAt) === k).length }; });
  },
};
