import { useMemo, useState } from 'react';
import { Trash2, Activity } from 'lucide-react';
import { useHistory, HISTORY_TYPES } from '../context/HistoryContext';
import SectionCard from '../components/SectionCard';
import HistoryList from '../components/HistoryList';
import ConfirmModal from '../components/ConfirmModal';

export default function HistoryPage() {
  const { entries, clearHistory } = useHistory();
  const [filter, setFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );

  const availableTypes = useMemo(() => {
    const present = new Set(entries.map((e) => e.type));
    return ['all', ...Object.keys(HISTORY_TYPES).filter((t) => present.has(t))];
  }, [entries]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <SectionCard
        title={`Activity History (${filtered.length})`}
        icon={Activity}
        actions={
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={!entries.length}
            className="flex items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs font-bold text-danger transition hover:bg-danger/20 active:scale-95 disabled:opacity-40"
          >
            <Trash2 size={13} /> Clear History
          </button>
        }
        bodyClassName="p-0"
      >
        <div className="flex flex-wrap gap-1.5 border-b border-border px-4 py-3">
          {availableTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                filter === t
                  ? 'border-accent/50 bg-accent/15 text-accent-text'
                  : 'border-border bg-surface text-muted hover:text-text'
              }`}
            >
              {t === 'all' ? 'Semua' : HISTORY_TYPES[t]}
            </button>
          ))}
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-4">
          <HistoryList entries={filtered} />
        </div>
      </SectionCard>

      <p className="pb-2 text-center text-xs text-muted">
        History disimpan di LocalStorage (maksimal 300 entri terakhir) dan tetap tersedia setelah browser ditutup.
      </p>

      <ConfirmModal
        open={confirmClear}
        title="Clear History?"
        message="Seluruh riwayat aktivitas akan dihapus. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Hapus Semua"
        onConfirm={clearHistory}
        onClose={() => setConfirmClear(false)}
      />
    </div>
  );
}
