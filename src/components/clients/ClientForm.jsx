import { useState } from 'react';
import { Field, TextInput, TextArea, Select } from '../common/FormFields';
import { isEmail, isPhone, required } from '../../utils/validators';

const empty = { name: '', email: '', phone: '', dob: '', gender: '', occupation: '', address: '', idProof: '', status: 'Active' };

export default function ClientForm({ initial, onSubmit, onCancel, formId = 'client-form' }) {
  const [v, setV] = useState({ ...empty, ...(initial || {}) });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!required(v.name) || v.name.trim().length < 3) er.name = 'Enter the client’s full name (min 3 characters).';
    if (!isEmail(v.email)) er.email = 'Enter a valid email address.';
    if (!isPhone(v.phone)) er.phone = 'Enter a valid phone number (at least 10 digits).';
    if (!required(v.address)) er.address = 'Address is required.';
    if (v.dob && new Date(v.dob) > new Date()) er.dob = 'Date of birth cannot be in the future.';
    setErr(er);
    if (!Object.keys(er).length) onSubmit({ ...v, name: v.name.trim(), email: v.email.trim() });
  };

  return (
    <form id={formId} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" required error={err.name} className="sm:col-span-2"><TextInput value={v.name} onChange={set('name')} error={err.name} autoFocus /></Field>
      <Field label="Email" required error={err.email}><TextInput type="email" value={v.email} onChange={set('email')} error={err.email} /></Field>
      <Field label="Phone" required error={err.phone}><TextInput value={v.phone} onChange={set('phone')} error={err.phone} placeholder="+91 98400 00000" /></Field>
      <Field label="Date of birth" error={err.dob}><TextInput type="date" value={v.dob} onChange={set('dob')} error={err.dob} /></Field>
      <Field label="Gender"><Select value={v.gender} onChange={set('gender')} placeholder="Select…" options={['Male', 'Female', 'Other']} /></Field>
      <Field label="Occupation"><TextInput value={v.occupation} onChange={set('occupation')} /></Field>
      <Field label="ID proof (masked reference)"><TextInput value={v.idProof} onChange={set('idProof')} placeholder="e.g. Aadhaar ending 1234" /></Field>
      <Field label="Address" required error={err.address} className="sm:col-span-2"><TextArea rows={2} value={v.address} onChange={set('address')} error={err.address} /></Field>
      <Field label="Status"><Select value={v.status} onChange={set('status')} options={['Active', 'Inactive']} /></Field>
      {onCancel && <button type="submit" className="hidden" />}
    </form>
  );
}
