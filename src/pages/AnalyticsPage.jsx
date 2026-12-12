import { BarChart3, Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import ChartCard from '../components/analytics/ChartCard';
import { DonutChart, MonthlyMeetingsChart, RecordingDurationChart, TrendChart } from '../components/analytics/Charts';
import { useStore } from '../context/store';
import { useStats } from '../hooks/useApp';
import { analyticsService as A } from '../services/analyticsService';
import { buildAnalyticsPdf } from '../utils/pdf';
import { download } from '../utils/format';
import { useUI } from '../context/UIContext';
import { Briefcase, CheckCircle2, ClipboardCheck, Clock, FileText, LayoutDashboard, NotebookPen, Users } from 'lucide-react';

export default function AnalyticsPage() {
  const s = useStore(); const stats = useStats(); const { toast } = useUI();
  const monthly = A.monthly(s), processing = A.processing(s), approval = A.approval(s), language = A.language(s), tasks = A.tasks(s);
  const exportPdf = () => { download(buildAnalyticsPdf({ stats, monthly, processing, approval, language, tasks }).output('blob'), 'lexnote-analytics-report.pdf'); toast('PDF report downloaded.'); };
  return (
    <>
      <PageHeader icon={BarChart3} title="Analytics & Reports" subtitle="Live metrics computed from the shared application state." actions={<button className="btn-primary" onClick={exportPdf}><Download size={16} />Export PDF report</button>} />
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total meetings" value={stats.meetings} icon={LayoutDashboard} />
        <StatCard label="Total recording hours" value={stats.recordingHours.toFixed(1)} icon={Clock} tone="violet" />
        <StatCard label="Total clients" value={stats.clients} icon={Users} tone="slate" />
        <StatCard label="Total cases" value={stats.cases} icon={Briefcase} tone="blue" />
        <StatCard label="Completed transcriptions" value={stats.transcriptions} icon={FileText} tone="green" />
        <StatCard label="Generated notes" value={stats.notesGenerated} icon={NotebookPen} tone="violet" />
        <StatCard label="Approved notes" value={stats.approved} icon={CheckCircle2} tone="green" />
        <StatCard label="Pending reviews" value={stats.pending} icon={ClipboardCheck} tone="amber" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyMeetingsChart data={monthly} title="Monthly meetings" />
        <RecordingDurationChart data={monthly} title="Recording duration" />
        <DonutChart title="Transcription status" subtitle="Meetings by transcript state" data={processing} />
        <DonutChart title="Notes approval status" subtitle="Approved / pending / rejected" data={approval} />
        <DonutChart title="Language distribution" subtitle="Transcript segments (sample data)" data={language} colors={{}} />
        <ChartCard title="Task completion" subtitle="Tasks by status" empty={!tasks.length}>
          <BarChart data={tasks} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" /><XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Bar isAnimationActive={false} dataKey="value" fill="#0d9488" radius={[0, 6, 6, 0]} /></BarChart>
        </ChartCard>
        <div className="lg:col-span-2"><TrendChart data={A.trends(s)} /></div>
      </div>
    </>
  );
}
