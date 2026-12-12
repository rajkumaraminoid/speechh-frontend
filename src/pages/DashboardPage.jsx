import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, ClipboardCheck, FileText, LayoutDashboard, Library, Mic, NotebookPen, Sparkles, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import Panel from '../components/dashboard/Panel';
import { DonutChart, MonthlyMeetingsChart, RecordingDurationChart } from '../components/analytics/Charts';
import { useStore } from '../context/store';
import { analyticsService } from '../services/analyticsService';
import { useStats } from '../hooks/useApp';
import { fmtDate, fmtDateTime, fmtDuration, isOverdue } from '../utils/format';

export default function DashboardPage() {
  const s = useStore();
  const stats = useStats();
  const cn = (id) => s.clients.find((c) => c.id === id)?.name || '—';
  const meetings = [...s.meetings].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recs = [...s.recordings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const notes = Object.values(s.notes).sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt));
  const pending = notes.filter((n) => n.status === 'Pending Review');
  const tasks = s.tasks.filter((t) => t.status !== 'Completed').sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);
  const mt = (id) => s.meetings.find((m) => m.id === id);

  return (
    <>
      <PageHeader icon={LayoutDashboard} title={`Welcome back, ${s.settings.profile.name.replace('Adv. ', '').split(' ')[0]}`} subtitle="Overview of your client meetings, recordings and AI-assisted case notes."
        actions={<Link to="/studio" className="btn-primary"><Mic size={16} />New recording</Link>} />
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total clients" value={stats.clients} icon={Users} to="/clients" />
        <StatCard label="Total cases" value={stats.cases} icon={Briefcase} tone="violet" to="/cases" />
        <StatCard label="Total meetings" value={stats.meetings} icon={LayoutDashboard} tone="slate" to="/history" />
        <StatCard label="Total recordings" value={stats.recordings} icon={Library} tone="rose" to="/recordings" />
        <StatCard label="Completed transcriptions" value={stats.transcriptions} icon={FileText} tone="green" to="/transcriptions" />
        <StatCard label="AI notes generated" value={stats.notesGenerated} icon={Sparkles} tone="violet" to="/notes" />
        <StatCard label="Pending reviews" value={stats.pending} icon={ClipboardCheck} tone="amber" to="/approval" />
        <StatCard label="Approved notes" value={stats.approved} icon={CheckCircle2} tone="green" to="/approval" />
      </div>
      <div className="mb-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        <MonthlyMeetingsChart data={analyticsService.monthly(s)} title="Monthly meeting activity" />
        <RecordingDurationChart data={analyticsService.monthly(s)} title="Recording statistics" />
        <DonutChart title="Processing status" subtitle="Transcription by meeting" data={analyticsService.processing(s)} />
        <DonutChart title="Language distribution" subtitle="Transcript segments (sample data)" data={analyticsService.language(s)} colors={{}} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Recent meetings" to="/history" isEmpty={!meetings.length}>
          {meetings.slice(0, 5).map((m) => <Link key={m.id} to={`/history?meeting=${m.id}`} className="block px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="truncate text-sm font-medium">{m.title}</div><div className="text-xs text-slate-500">{cn(m.clientId)} · {fmtDate(m.date)} · {fmtDuration(m.durationSec)}</div></Link>)}
        </Panel>
        <Panel title="Recent recordings" to="/recordings" isEmpty={!recs.length}>
          {recs.slice(0, 5).map((r) => <Link key={r.id} to={`/recordings?open=${r.id}`} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="min-w-0"><div className="truncate text-sm font-medium">{r.title}</div><div className="text-xs text-slate-500">{fmtDateTime(r.createdAt)} · {fmtDuration(r.durationSec)}</div></div><Badge tone={r.hasAudio ? 'green' : 'slate'}>{r.hasAudio ? 'Audio' : 'Sample'}</Badge></Link>)}
        </Panel>
        <Panel title="Recent AI notes" to="/notes" isEmpty={!notes.length} empty="No notes generated yet">
          {notes.slice(0, 5).map((n) => <Link key={n.meetingId} to={`/notes?meeting=${n.meetingId}`} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="min-w-0"><div className="truncate text-sm font-medium">{mt(n.meetingId)?.title}</div><div className="text-xs text-slate-500">{fmtDate(n.generatedAt)}</div></div><Badge>{n.status}</Badge></Link>)}
        </Panel>
        <Panel title="Pending approvals" to="/approval" isEmpty={!pending.length} empty="No notes awaiting review">
          {pending.slice(0, 5).map((n) => <Link key={n.meetingId} to={`/notes?meeting=${n.meetingId}`} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="min-w-0"><div className="truncate text-sm font-medium">{mt(n.meetingId)?.title}</div><div className="text-xs text-slate-500">{cn(mt(n.meetingId)?.clientId)}</div></div><span className="text-xs font-medium text-brand-600">Review →</span></Link>)}
        </Panel>
        <Panel title="Upcoming follow-up tasks" to="/tasks" isEmpty={!tasks.length} empty="No open tasks">
          {tasks.map((t) => <Link key={t.id} to={`/tasks?task=${t.id}`} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-navy-800/50"><div className="min-w-0"><div className="truncate text-sm font-medium">{t.title}</div><div className="text-xs text-slate-500">{cn(t.clientId)} · due {fmtDate(t.dueDate)}</div></div><Badge>{isOverdue(t) ? 'Overdue' : t.priority}</Badge></Link>)}
        </Panel>
        <Panel title="Recent activity" isEmpty={!s.activities.length}>
          <ol className="relative ml-6 space-y-3 border-l-2 border-slate-200 py-3 pr-4 dark:border-navy-700">
            {s.activities.slice(0, 6).map((a) => <li key={a.id} className="relative pl-4"><span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-violet-500 dark:border-navy-900" /><div className="text-sm">{a.text}</div><div className="text-xs text-slate-400">{fmtDateTime(a.at)}</div></li>)}
          </ol>
        </Panel>
      </div>
    </>
  );
}
