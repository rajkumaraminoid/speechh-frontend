import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import ChartCard, { CHART_COLORS, STATUS_COLORS } from './ChartCard';

const axis = { tick: { fontSize: 11, fill: '#94a3b8' }, axisLine: false, tickLine: false };
const tip = { contentStyle: { borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 } };

export const MonthlyMeetingsChart = ({ data, title = 'Monthly meeting activity' }) => (
  <ChartCard title={title} subtitle="Last 6 months" empty={!data.some((d) => d.meetings)}>
    <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="month" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tip} /><Bar isAnimationActive={false} dataKey="meetings" fill="#3366ff" radius={[6, 6, 0, 0]} /></BarChart>
  </ChartCard>
);
export const RecordingDurationChart = ({ data, title = 'Recording duration' }) => (
  <ChartCard title={title} subtitle="Minutes recorded per month" empty={!data.some((d) => d.minutes)}>
    <AreaChart data={data}><defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} /><stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="month" {...axis} /><YAxis {...axis} /><Tooltip {...tip} /><Area isAnimationActive={false} type="monotone" dataKey="minutes" stroke="#8b5cf6" strokeWidth={2} fill="url(#gv)" /></AreaChart>
  </ChartCard>
);
export const DonutChart = ({ title, subtitle, data, colors }) => (
  <ChartCard title={title} subtitle={subtitle} empty={!data.length}>
    <PieChart><Pie isAnimationActive={false} data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>{data.map((d, i) => <Cell key={d.name} fill={(colors || STATUS_COLORS)[d.name] || CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie><Tooltip {...tip} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} /></PieChart>
  </ChartCard>
);
export const TrendChart = ({ data }) => (
  <ChartCard title="Meeting trends" subtitle="Cumulative meetings vs notes generated" empty={!data.some((d) => d.total)}>
    <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="month" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} /><Line isAnimationActive={false} type="monotone" dataKey="total" name="Total meetings" stroke="#3366ff" strokeWidth={2} dot={{ r: 3 }} /><Line isAnimationActive={false} type="monotone" dataKey="notes" name="Notes generated" stroke="#0d9488" strokeWidth={2} dot={{ r: 3 }} /></LineChart>
  </ChartCard>
);
