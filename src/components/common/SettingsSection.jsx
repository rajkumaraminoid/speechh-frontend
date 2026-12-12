export default function SettingsSection({ id, title, description, children }) {
  return (
    <section id={id} className="card p-5">
      <h2 className="text-base font-semibold">{title}</h2>{description && <p className="mb-4 mt-0.5 text-xs text-slate-500">{description}</p>}
      <div className="space-y-4">{children}</div>
    </section>
  );
}
