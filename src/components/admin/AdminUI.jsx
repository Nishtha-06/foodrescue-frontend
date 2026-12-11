export function PageHeading({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#008378]">{eyebrow}</p>}
        <h1 className="mt-1 font-headline text-2xl font-bold text-[#131b2e]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#3d4947]">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Panel({ title, description, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-[#dae2fd] bg-white p-5 shadow-xs ${className}`}>
      {(title || description) && (
        <header className="mb-4 border-b border-[#eaedff] pb-3">
          {title && <h2 className="font-headline text-base font-bold text-[#131b2e]">{title}</h2>}
          {description && <p className="mt-1 text-xs text-[#6d7a77]">{description}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatusPill({ status }) {
  const positive = ["ACTIVE", "AVAILABLE", "COLLECTED"].includes(status);
  const negative = ["BLOCKED", "CANCELLED", "EXPIRED", "DEACTIVATED"].includes(status);
  const colors = positive
    ? "bg-[#89f5e7]/35 text-[#005049]"
    : negative
      ? "bg-[#ffdad6]/70 text-[#ba1a1a]"
      : "bg-[#eaedff] text-[#3d4947]";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${colors}`}>{status || "UNKNOWN"}</span>;
}

export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-[#eaedff] pt-4 text-xs text-[#3d4947]">
      <span>Page {pagination.page} of {pagination.pages} · {pagination.total} records</span>
      <div className="flex gap-2">
        <button type="button" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)} className="rounded-full border border-[#dae2fd] px-3 py-1.5 font-bold disabled:opacity-40">Previous</button>
        <button type="button" disabled={pagination.page >= pagination.pages} onClick={() => onPageChange(pagination.page + 1)} className="rounded-full border border-[#dae2fd] px-3 py-1.5 font-bold disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#131b2e]/45 p-4" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dae2fd] bg-[#faf8ff] p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="admin-dialog-title" className="font-headline text-xl font-bold text-[#131b2e]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaedff] text-[#3d4947] hover:bg-[#dae2fd]">×</button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Message({ error, children }) {
  if (!children) return null;
  return <p role={error ? "alert" : "status"} className={`rounded-xl p-3 text-sm font-semibold ${error ? "bg-red-50 text-red-700" : "bg-[#e5f6f2] text-[#00685f]"}`}>{children}</p>;
}

export const inputClass = "w-full rounded-xl border border-[#dae2fd] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#008378] focus:ring-2 focus:ring-[#008378]/15";
export const primaryButton = "rounded-full bg-[#00685f] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#008378] disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButton = "rounded-full border border-[#dae2fd] bg-[#eaedff] px-4 py-2.5 text-xs font-bold text-[#131b2e] transition-colors hover:bg-[#dae2fd] disabled:cursor-not-allowed disabled:opacity-50";
