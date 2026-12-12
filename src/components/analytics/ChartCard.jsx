import { ResponsiveContainer } from 'recharts';

export const CHART_COLORS = ['#3366ff', '#8b5cf6', '#0d9488', '#f59e0b', '#e11d48', '#0ea5e9'];
export const STATUS_COLORS = { Completed: '#0d9488', Approved: '#0d9488', Processing: '#8b5cf6', 'Not started': '#94a3b8', 'Pending Review': '#f59e0b', Pending: '#f59e0b', Rejected: '#e11d48', Overdue: '#e11d48', 'In Progress': '#3366ff' };

export default function ChartCard({ title, subtitle, children, height = 240, empty }) {
  return (
    <div className="card p-4">
      <div className="mb-3"><h3 className="text-sm font-semibold">{title}</h3>{subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}</div>
      {empty ? <div className="flex items-center justify-center text-sm text-slate-400" style={{ height }}>No data yet</div> : <div style={{ height }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>}
    </div>
  );
}
