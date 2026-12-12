import { useState } from 'react';
import { Plus } from 'lucide-react';
import EditableItem from './EditableItem';
import { aiService } from '../../services/aiService';

export default function AnalysisSection({ meetingId, section, items }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const add = () => { if (!text.trim()) return; aiService.addItem(meetingId, section.key, text.trim()); setText(''); setAdding(false); };
  return (
    <section className="card p-4" aria-label={section.label}>
      <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">{section.label} <span className="font-normal text-slate-400">({items.length})</span></h3><button className="btn-ghost !px-2 !py-1 text-brand-600" onClick={() => setAdding(true)}><Plus size={14} />Add</button></div>
      <div className="space-y-2">
        {items.length === 0 && !adding && <p className="text-xs italic text-slate-400">Nothing identified.</p>}
        {items.map((it) => <EditableItem key={it.id} item={it} meetingId={meetingId} onSave={(t) => aiService.updateItem(meetingId, section.key, it.id, { text: t })} onDelete={() => aiService.removeItem(meetingId, section.key, it.id)} />)}
        {adding && (
          <div className="space-y-2"><textarea className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Add item (manual entry has no source timestamp)" autoFocus /><div className="flex gap-2"><button className="btn-primary !py-1" onClick={add} disabled={!text.trim()}>Add</button><button className="btn-secondary !py-1" onClick={() => { setAdding(false); setText(''); }}>Cancel</button></div></div>
        )}
      </div>
    </section>
  );
}
