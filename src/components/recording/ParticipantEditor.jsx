import { Plus, X } from 'lucide-react';
import { PARTICIPANT_ROLES } from '../../utils/constants';

export default function ParticipantEditor({ participants, onChange, disabled }) {
  const upd = (i, patch) => onChange(participants.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  return (
    <div className="space-y-2">
      {participants.map((p, i) => (
        <div key={i} className="flex gap-2">
          <input className="input" value={p.name} placeholder="Participant name" disabled={disabled} onChange={(e) => upd(i, { name: e.target.value })} aria-label={`Participant ${i + 1} name`} />
          <select className="input !w-44" value={p.role} disabled={disabled} onChange={(e) => upd(i, { role: e.target.value })} aria-label={`Participant ${i + 1} role`}>{PARTICIPANT_ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          <button type="button" className="btn-ghost !p-2" disabled={disabled || participants.length <= 1} onClick={() => onChange(participants.filter((_, j) => j !== i))} aria-label="Remove participant"><X size={16} /></button>
        </div>
      ))}
      <button type="button" className="btn-ghost !px-2 !py-1 text-brand-600" disabled={disabled} onClick={() => onChange([...participants, { name: '', role: 'Other participant' }])}><Plus size={14} />Add participant</button>
    </div>
  );
}
