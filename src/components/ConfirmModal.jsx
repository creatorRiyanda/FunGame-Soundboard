import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

/** Modal konfirmasi untuk aksi berisiko (hapus, reset, clear). */
export default function ConfirmModal({ open, title, message, confirmLabel = 'Hapus', danger = true, onConfirm, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="anim-pop relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-danger/15 text-danger' : 'bg-accent/15 text-accent-text'}`}>
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-text">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm font-semibold text-text transition hover:bg-surface-3"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold text-white transition active:scale-95 ${
              danger ? 'bg-danger hover:bg-danger/90' : 'bg-accent hover:bg-accent/90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
