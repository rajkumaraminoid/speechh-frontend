import { Link } from 'react-router-dom';
import { Play, FileText, NotebookPen, CalendarDays, Mic } from 'lucide-react';
import Badge from './Badge';
import EmptyState from './EmptyState';
import { fmtDate, fmtDuration, isOverdue } from '../../utils/format';
import { useStore } from '../../context/store';

const Wrap = ({ children, empty }) => (children.length ? <div className="card divide-y divide-slate-100 dark:divide-navy-800">{children}</div> : <div className="card">{empty}</div>);

export function MeetingList({ meetings }) {
  const notes = useStore((s) => s.notes);
  return (
    <Wrap empty={<EmptyState icon={CalendarDays} title="No meetings yet" message="Record a meeting in the Recording Studio." action={<Link className="btn-primary" to="/studio">Open Recording Studio</Link>} />}>
      {meetings.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).map((m) => (
        <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div><Link to={`/history?meeting=${m.id}`} className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">{m.title}</Link><div className="text-xs text-slate-500">{m.id} · {fmtDate(m.date)} · {fmtDuration(m.durationSec)} · {m.type}</div></div>
          <div className="flex gap-1.5"><Badge>{m.transcriptStatus}</Badge><Badge>{notes[m.id]?.status || 'No notes'}</Badge></div>
        </div>
      ))}
    </Wrap>
  );
}

export function RecordingList({ recordings }) {
  return (
    <Wrap empty={<EmptyState icon={Mic} title="No recordings" />}>
      {recordings.map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-2 px-4 py-3">
          <div><div className="text-sm font-medium">{r.title}</div><div className="text-xs text-slate-500">{fmtDate(r.createdAt)} · {fmtDuration(r.durationSec)} · {r.source === 'browser' ? 'Recorded in browser' : 'Sample record (no audio file)'}</div></div>
          <Link to={`/recordings?open=${r.id}`} className="btn-secondary !py-1"><Play size={14} />Open</Link>
        </div>
      ))}
    </Wrap>
  );
}

export function NotesList({ notes, meetings }) {
  return (
    <Wrap empty={<EmptyState icon={NotebookPen} title="No AI notes yet" message="Notes are generated from a meeting’s analysis." />}>
      {notes.map((n) => (
        <div key={n.meetingId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div><Link to={`/notes?meeting=${n.meetingId}`} className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">{meetings.find((m) => m.id === n.meetingId)?.title}</Link><div className="text-xs text-slate-500">Generated {fmtDate(n.generatedAt)}</div></div>
          <div className="flex gap-1.5">{n.isAiDraft && <Badge tone="violet">AI Draft</Badge>}<Badge>{n.status}</Badge></div>
        </div>
      ))}
    </Wrap>
  );
}

export function TranscriptList({ meetings }) {
  return (
    <Wrap empty={<EmptyState icon={FileText} title="No transcripts yet" />}>
      {meetings.filter((m) => m.transcriptStatus === 'Completed').map((m) => (
        <div key={m.id} className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="text-sm font-medium">{m.title}<div className="text-xs font-normal text-slate-500">{fmtDate(m.date)}</div></div>
          <Link to={`/transcriptions?meeting=${m.id}`} className="btn-secondary !py-1">View transcript</Link>
        </div>
      ))}
    </Wrap>
  );
}

export function TaskList({ tasks }) {
  return (
    <Wrap empty={<EmptyState title="No action items" />}>
      {tasks.map((t) => (
        <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div><Link to={`/tasks?task=${t.id}`} className="text-sm font-medium hover:underline">{t.title}</Link><div className="text-xs text-slate-500">{t.assignee} · due {fmtDate(t.dueDate)}</div></div>
          <div className="flex gap-1.5"><Badge>{t.priority}</Badge><Badge>{isOverdue(t) ? 'Overdue' : t.status}</Badge></div>
        </div>
      ))}
    </Wrap>
  );
}
