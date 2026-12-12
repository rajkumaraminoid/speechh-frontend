import { useMeetings, useLookups } from '../../hooks/useApp';

export default function MeetingSelect({ value, onChange, filter, label = 'Meeting', className = '' }) {
  const meetings = useMeetings();
  const { clientName } = useLookups();
  const list = (filter ? meetings.filter(filter) : meetings).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      <select className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        <option value="">Select a meeting…</option>
        {list.map((m) => <option key={m.id} value={m.id}>{m.id} · {m.title} · {clientName(m.clientId)}</option>)}
      </select>
    </div>
  );
}
