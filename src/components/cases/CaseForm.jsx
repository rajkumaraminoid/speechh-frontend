import { useState } from 'react';
import { Field, TextInput, TextArea, Select } from '../common/FormFields';
import Combobox from '../common/Combobox';
import { clientService } from '../../services/clientService';
import { useClients } from '../../hooks/useApp';
import { ADVOCATES, CASE_STATUSES, CASE_TYPES, COURTS } from '../../utils/constants';
import { required } from '../../utils/validators';

export default function CaseForm({ initial, onSubmit, formId = 'case-form' }) {
  const clients = useClients();
  const [v, setV] = useState({ title: '', clientId: '', advocate: ADVOCATES[0], type: CASE_TYPES[0], court: COURTS[0], status: 'Open', description: '', ...(initial || {}) });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!required(v.title) || v.title.trim().length < 5) er.title = 'Enter a case title (min 5 characters).';
    if (!v.clientId) er.clientId = 'Select the client for this case.';
    if (!required(v.description)) er.description = 'Add a short description of the matter.';
    setErr(er);
    if (!Object.keys(er).length) onSubmit({ ...v, title: v.title.trim() });
  };
  return (
    <form id={formId} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Case title" required error={err.title} className="sm:col-span-2"><TextInput value={v.title} onChange={set('title')} error={err.title} autoFocus /></Field>
      <Field label="Client" required error={err.clientId}>
        <Combobox
          value={v.clientId}
          onChange={(val) => setV((x) => ({ ...x, clientId: val }))}
          error={err.clientId}
          placeholder="Select or add client…"
          options={clients.map((c) => ({ value: c.id, label: `${c.name} (${c.id})` }))}
          onCreate={async (name) => {
            const c = await clientService.create({ name, email: '', phone: '', status: 'Active' });
            return { value: c.id, label: `${c.name} (${c.id})` };
          }}
        />
      </Field>
      <Field label="Assigned advocate"><Combobox value={v.advocate} onChange={(val) => setV((x) => ({ ...x, advocate: val }))} options={ADVOCATES} /></Field>
      <Field label="Case type"><Combobox value={v.type} onChange={(val) => setV((x) => ({ ...x, type: val }))} options={CASE_TYPES} /></Field>
      <Field label="Court"><Combobox value={v.court} onChange={(val) => setV((x) => ({ ...x, court: val }))} options={COURTS} /></Field>
      <Field label="Status"><Select value={v.status} onChange={set('status')} options={CASE_STATUSES} /></Field>
      <Field label="Description" required error={err.description} className="sm:col-span-2"><TextArea rows={3} value={v.description} onChange={set('description')} error={err.description} /></Field>
    </form>
  );
}
