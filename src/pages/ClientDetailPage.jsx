import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Briefcase, Mail, MapPin, Pencil, Phone, Plus, Trash2, User } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import ClientForm from '../components/clients/ClientForm';
import { MeetingList, NotesList, RecordingList, TaskList } from '../components/common/RelatedLists';
import { useStore } from '../context/store';
import { clientService } from '../services/clientService';
import { useUI } from '../context/UIContext';
import { fmtDate } from '../utils/format';

const Info = ({ label, value }) => <div><div className="text-xs text-slate-500">{label}</div><div className="mt-0.5 text-sm font-medium">{value || '—'}</div></div>;

export default function ClientDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { confirm, toast } = useUI();
  const s = useStore();
  const client = s.clients.find((c) => c.id === id);
  const [tab, setTab] = useState('overview');
  const [edit, setEdit] = useState(false);
  if (!client) return <EmptyState title="Client not found" message="It may have been deleted." action={<Link to="/clients" className="btn-primary">Back to clients</Link>} />;

  const cases = s.cases.filter((c) => c.clientId === id);
  const meetings = s.meetings.filter((m) => m.clientId === id);
  const recs = s.recordings.filter((r) => meetings.some((m) => m.id === r.meetingId));
  const notes = Object.values(s.notes).filter((n) => meetings.some((m) => m.id === n.meetingId));
  const tasks = s.tasks.filter((t) => t.clientId === id);

  const del = async () => {
    if (await confirm({ title: `Delete ${client.name}?`, message: 'All related cases, meetings, recordings and notes will be deleted permanently.', confirmLabel: 'Delete client' })) { await clientService.remove(id); toast('Client deleted.'); nav('/clients'); }
  };

  return (
    <>
      <PageHeader icon={User} title={client.name} subtitle={`${client.id} · client since ${fmtDate(client.createdAt)}`}
        actions={<><Badge>{client.status}</Badge><Link to="/cases?new=1" state={{ clientId: id }} className="btn-secondary"><Plus size={15} />Add case</Link><button className="btn-secondary" onClick={() => setEdit(true)}><Pencil size={15} />Edit</button><button className="btn-danger" onClick={del}><Trash2 size={15} />Delete</button></>} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'overview', label: 'Overview' }, { value: 'cases', label: 'Cases', count: cases.length }, { value: 'meetings', label: 'Meetings', count: meetings.length },
        { value: 'recordings', label: 'Recordings', count: recs.length }, { value: 'notes', label: 'AI Notes', count: notes.length }, { value: 'tasks', label: 'Action Items', count: tasks.length }]} />
      <div className="mt-5">
        {tab === 'overview' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card p-5"><h3 className="mb-4 font-semibold">Personal information</h3>
              <div className="grid grid-cols-2 gap-4"><Info label="Full name" value={client.name} /><Info label="Date of birth" value={client.dob && fmtDate(client.dob)} /><Info label="Gender" value={client.gender} /><Info label="Occupation" value={client.occupation} /><Info label="ID proof" value={client.idProof} /><Info label="Status" value={client.status} /></div></div>
            <div className="card p-5"><h3 className="mb-4 font-semibold">Contact information</h3>
              <div className="space-y-3 text-sm"><div className="flex gap-2"><Mail size={16} className="mt-0.5 text-slate-400" />{client.email}</div><div className="flex gap-2"><Phone size={16} className="mt-0.5 text-slate-400" />{client.phone}</div><div className="flex gap-2"><MapPin size={16} className="mt-0.5 text-slate-400" />{client.address}</div></div></div>
          </div>
        )}
        {tab === 'cases' && (cases.length ? <div className="grid gap-3 md:grid-cols-2">{cases.map((c) => (
          <Link key={c.id} to={`/cases/${c.id}`} className="card p-4 hover:shadow-pop"><div className="flex items-center justify-between"><span className="font-mono text-xs text-slate-500">{c.number}</span><Badge>{c.status}</Badge></div><div className="mt-1 font-medium">{c.title}</div><div className="mt-1 text-xs text-slate-500">{c.type} · {c.court}</div></Link>))}</div>
          : <div className="card"><EmptyState icon={Briefcase} title="No cases yet" action={<Link to="/cases?new=1" state={{ clientId: id }} className="btn-primary">Create a case</Link>} /></div>)}
        {tab === 'meetings' && <MeetingList meetings={meetings} />}
        {tab === 'recordings' && <RecordingList recordings={recs} />}
        {tab === 'notes' && <NotesList notes={notes} meetings={meetings} />}
        {tab === 'tasks' && <TaskList tasks={tasks} />}
      </div>
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit client" size="lg" footer={<><button className="btn-secondary" onClick={() => setEdit(false)}>Cancel</button><button className="btn-primary" form="client-form" type="submit">Save changes</button></>}>
        <ClientForm initial={client} onSubmit={async (d) => { await clientService.update(id, d); setEdit(false); toast('Client updated.'); }} />
      </Modal>
    </>
  );
}
