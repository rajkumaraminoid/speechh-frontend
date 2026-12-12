import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import IconButton from '../components/common/IconButton';
import { Select } from '../components/common/FormFields';
import ClientForm from '../components/clients/ClientForm';
import { useCases, useClients, useMeetings } from '../hooks/useApp';
import { clientService } from '../services/clientService';
import { useUI } from '../context/UIContext';
import { fmtDate } from '../utils/format';

export default function ClientsPage() {
  const clients = useClients(); const cases = useCases(); const meetings = useMeetings();
  const [q, setQ] = useState(''); const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (new) | client
  const nav = useNavigate();
  const { confirm, toast } = useUI();

  const rows = useMemo(() => clients.map((c) => ({
    ...c,
    caseCount: cases.filter((x) => x.clientId === c.id).length,
    lastMeeting: meetings.filter((m) => m.clientId === c.id).map((m) => m.date).sort().pop() || null,
  })).filter((c) => (!status || c.status === status) && (!q || [c.name, c.email, c.phone, c.id].some((v) => v.toLowerCase().includes(q.toLowerCase())))), [clients, cases, meetings, q, status]);

  const save = async (data) => {
    if (editing?.id) { await clientService.update(editing.id, data); toast('Client updated.'); }
    else { const c = await clientService.create(data); toast(`Client ${c.id} created. You can now add a case for them.`); }
    setEditing(null);
  };
  const del = async (c) => {
    const n = cases.filter((x) => x.clientId === c.id).length;
    if (await confirm({ title: `Delete ${c.name}?`, message: `This permanently removes the client${n ? ` and their ${n} case(s), meetings, recordings, transcripts, notes and tasks` : ''}. This cannot be undone.`, confirmLabel: 'Delete client' })) { await clientService.remove(c.id); toast('Client deleted.'); }
  };

  const columns = [
    { key: 'id', label: 'Client ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'name', label: 'Client Name', render: (r) => <span className="font-medium text-navy-900 dark:text-white">{r.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'caseCount', label: 'Cases' },
    { key: 'lastMeeting', label: 'Last Meeting', render: (r) => fmtDate(r.lastMeeting) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, render: (r) => (
      <div className="flex gap-0.5"><IconButton icon={Eye} label="View client" onClick={() => nav(`/clients/${r.id}`)} /><IconButton icon={Pencil} label="Edit client" onClick={() => setEditing(r)} /><IconButton icon={Trash2} tone="danger" label="Delete client" onClick={() => del(r)} /></div>) },
  ];

  return (
    <>
      <PageHeader icon={Users} title="Clients" subtitle="Manage client profiles and their associated matters." actions={<button className="btn-primary" onClick={() => setEditing({})}><Plus size={16} />Add client</button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, email, phone or ID" className="w-full sm:w-80" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All statuses" options={['Active', 'Inactive']} className="!w-40" aria-label="Filter by status" />
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(r) => nav(`/clients/${r.id}`)} initialSort={{ key: 'id', dir: 'desc' }} />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${editing.name}` : 'Add client'} size="lg"
        footer={<><button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" form="client-form" type="submit">{editing?.id ? 'Save changes' : 'Create client'}</button></>}>
        {editing && <ClientForm initial={editing.id ? editing : undefined} onSubmit={save} />}
      </Modal>
    </>
  );
}
