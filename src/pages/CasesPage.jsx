import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import SearchInput from '../components/common/SearchInput';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import IconButton from '../components/common/IconButton';
import { Select } from '../components/common/FormFields';
import CaseForm from '../components/cases/CaseForm';
import { useCases, useLookups } from '../hooks/useApp';
import { caseService } from '../services/caseService';
import { useUI } from '../context/UIContext';
import { fmtDate } from '../utils/format';
import { ADVOCATES, CASE_STATUSES, CASE_TYPES } from '../utils/constants';

export default function CasesPage() {
  const cases = useCases(); const { clientName } = useLookups();
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [type, setType] = useState(''); const [adv, setAdv] = useState('');
  const [editing, setEditing] = useState(null);
  const nav = useNavigate(); const loc = useLocation(); const [sp, setSp] = useSearchParams();
  const { confirm, toast } = useUI();

  useEffect(() => { if (sp.get('new')) { setEditing({ clientId: loc.state?.clientId || '' }); setSp({}, { replace: true }); } }, []); // eslint-disable-line

  const rows = useMemo(() => cases.map((c) => ({ ...c, clientName: clientName(c.clientId) })).filter((c) =>
    (!status || c.status === status) && (!type || c.type === type) && (!adv || c.advocate === adv) &&
    (!q || [c.number, c.title, c.clientName, c.court].some((v) => v.toLowerCase().includes(q.toLowerCase())))), [cases, q, status, type, adv, clientName]);

  const save = async (d) => {
    if (editing?.id) { await caseService.update(editing.id, d); toast('Case updated.'); }
    else { const c = await caseService.create(d); toast(`Case ${c.number} created. Open the Recording Studio to record a meeting.`); }
    setEditing(null);
  };
  const del = async (c) => { if (await confirm({ title: `Delete ${c.number}?`, message: 'Meetings, recordings, transcripts, notes and tasks linked to this case will also be deleted.', confirmLabel: 'Delete case' })) { await caseService.remove(c.id); toast('Case deleted.'); } };

  const columns = [
    { key: 'number', label: 'Case No.', render: (r) => <span className="font-mono text-xs">{r.number}</span> },
    { key: 'title', label: 'Case Title', render: (r) => <span className="font-medium text-navy-900 dark:text-white">{r.title}</span> },
    { key: 'clientName', label: 'Client' },
    { key: 'advocate', label: 'Advocate' },
    { key: 'type', label: 'Type' },
    { key: 'court', label: 'Court' },
    { key: 'createdAt', label: 'Created', render: (r) => fmtDate(r.createdAt) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: 'Actions', sortable: false, render: (r) => (<div className="flex gap-0.5"><IconButton icon={Eye} label="View case" onClick={() => nav(`/cases/${r.id}`)} /><IconButton icon={Pencil} label="Edit case" onClick={() => setEditing(r)} /><IconButton icon={Trash2} tone="danger" label="Delete case" onClick={() => del(r)} /></div>) },
  ];

  return (
    <>
      <PageHeader icon={Briefcase} title="Cases" subtitle="Track matters and link them to clients and meetings." actions={<button className="btn-primary" onClick={() => setEditing({})}><Plus size={16} />Create case</button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search number, title, client, court" className="w-full sm:w-80" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All statuses" options={CASE_STATUSES} className="!w-40" aria-label="Filter by status" />
        <Select value={type} onChange={(e) => setType(e.target.value)} placeholder="All case types" options={CASE_TYPES} className="!w-52" aria-label="Filter by type" />
        <Select value={adv} onChange={(e) => setAdv(e.target.value)} placeholder="All advocates" options={ADVOCATES} className="!w-52" aria-label="Filter by advocate" />
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(r) => nav(`/cases/${r.id}`)} initialSort={{ key: 'createdAt', dir: 'desc' }} />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${editing.number}` : 'Create case'} size="lg" footer={<><button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" type="submit" form="case-form">{editing?.id ? 'Save changes' : 'Create case'}</button></>}>
        {editing && <CaseForm initial={editing} onSubmit={save} />}
      </Modal>
    </>
  );
}
