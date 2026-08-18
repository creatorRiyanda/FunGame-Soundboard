export default function SectionCard({ title, icon: Icon, actions, children, className = '', bodyClassName = '' }) {
  return (
    <section className={`rounded-2xl border border-border bg-surface shadow-lg shadow-black/10 ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted">
            {Icon && <Icon size={16} className="text-accent-text" />}
            {title}
          </h2>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={`p-4 sm:p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function StatCard({ icon: Icon, label, value, accent = 'text-accent-text' }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 ${accent}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-xl font-bold text-text">{value}</div>
        <div className="truncate text-xs font-medium text-muted">{label}</div>
      </div>
    </div>
  );
}
