import { NOTE_SECTIONS } from '../../utils/constants';
import { fmtDateTime } from '../../utils/format';

/** Read-only formatted case notes (used for Preview and Print). */
export default function NotesDocument({ meeting, client, caseObj, note, sections }) {
  const sec = sections || note.sections;
  const approved = note.status === 'Approved';
  return (
    <article className="text-sm leading-relaxed">
      <header className="mb-4 border-b border-slate-200 pb-3 dark:border-navy-700">
        <h2 className="text-xl font-semibold">Smart Case Notes</h2>
        <p className="text-slate-500">{caseObj?.number} · {client?.name} · {meeting.title}</p>
        <p className="mt-1 text-xs text-slate-500">Status: <b>{note.status}</b>{note.isAiDraft && ' · AI draft'} · Generated {fmtDateTime(note.generatedAt)} · Reviewer: {note.reviewer || '—'}</p>
        {!approved && <p className="mt-2 inline-block rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">AI GENERATED DRAFT – NOT APPROVED – DEMO DATA – VERIFY BEFORE USE</p>}
      </header>
      {NOTE_SECTIONS.map((s) => (
        <section key={s.key} className="mb-4 break-inside-avoid">
          <h3 className="mb-1 font-semibold text-brand-700">{s.label}</h3>
          {s.type === 'list' ? ((sec[s.key] || []).length ? <ul className="list-disc space-y-0.5 pl-5">{sec[s.key].map((l, i) => <li key={i}>{l}</li>)}</ul> : <p className="text-slate-400">—</p>) : <p className="whitespace-pre-wrap">{sec[s.key] || '—'}</p>}
        </section>
      ))}
    </article>
  );
}
