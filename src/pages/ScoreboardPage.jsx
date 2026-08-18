import { useState } from 'react';
import { Plus, Minus, Trash2, Undo2, RotateCcw, Trophy, Pencil, Settings2, Check } from 'lucide-react';
import { useScoreboard } from '../context/ScoreboardContext';
import { useSettings } from '../context/SettingsContext';
import SectionCard from '../components/SectionCard';
import ConfirmModal from '../components/ConfirmModal';
import ToggleSwitch from '../components/ToggleSwitch';
import { colorClasses } from '../data/sounds';
import { formatSigned, ordinal } from '../utils/format';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function ScoreboardPage() {
  const { teams, ranking, canUndo, addPoints, undo, resetScores, renameTeam, addTeam, removeTeam } = useScoreboard();
  const { settings, setPointValues, update } = useSettings();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [editing, setEditing] = useState(null); // teamId
  const [editName, setEditName] = useState('');
  const [showPointEditor, setShowPointEditor] = useState(false);
  const [pointDraft, setPointDraft] = useState(settings.pointValues.join(', '));

  const values = settings.pointValues;

  const commitPointValues = () => {
    const parsed = pointDraft
      .split(/[,\s]+/)
      .map((v) => parseInt(v, 10))
      .filter((v) => Number.isFinite(v) && v > 0)
      .slice(0, 6);
    if (!parsed.length) {
      setPointDraft(settings.pointValues.join(', '));
      return;
    }
    setPointValues(parsed);
    setPointDraft(parsed.join(', '));
    setShowPointEditor(false);
  };

  const startEdit = (team) => {
    setEditing(team.id);
    setEditName(team.name);
  };

  const commitEdit = () => {
    if (editing) renameTeam(editing, editName);
    setEditing(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        {/* Team cards */}
        <div className="space-y-4">
          <SectionCard
            title="Tim & Kontrol Skor"
            icon={Trophy}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPointEditor((s) => !s)}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs font-bold text-muted transition hover:text-text"
                  title="Kustomisasi nilai poin"
                >
                  <Settings2 size={13} /> Nilai: {values.map((v) => formatSigned(v)).join(' / ')}
                </button>
                <button
                  type="button"
                  onClick={undo}
                  disabled={!canUndo}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-bold text-muted transition hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Undo2 size={13} /> Undo
                </button>
                <button
                  type="button"
                  onClick={addTeam}
                  className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white transition hover:bg-accent/90 active:scale-95"
                >
                  <Plus size={13} /> Tim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs font-bold text-danger transition hover:bg-danger/20 active:scale-95"
                >
                  <RotateCcw size={13} /> Reset Skor
                </button>
              </div>
            }
            bodyClassName="space-y-3"
          >
            {showPointEditor && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-2 p-3">
                <span className="text-xs font-bold text-muted">Nilai poin (pisahkan dengan koma):</span>
                <input
                  type="text"
                  value={pointDraft}
                  onChange={(e) => setPointDraft(e.target.value)}
                  className="min-w-[10rem] flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text outline-none focus:border-accent/60"
                  placeholder="10, 20, 50, 100"
                />
                <button
                  type="button"
                  onClick={commitPointValues}
                  className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white active:scale-95"
                >
                  <Check size={13} /> Simpan
                </button>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {teams.map((team) => {
                const cls = colorClasses(team.color);
                const rank = ranking.find((r) => r.id === team.id)?.rank ?? 0;
                return (
                  <div key={team.id} className={`rounded-2xl border p-4 ${cls.border} ${cls.bg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{MEDALS[rank] ?? `${rank + 1}.`}</span>
                      {editing === team.id ? (
                        <input
                          autoFocus
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit();
                            if (e.key === 'Escape') setEditing(null);
                          }}
                          onBlur={commitEdit}
                          className="min-w-0 flex-1 rounded-lg border border-border-strong bg-surface px-2 py-1 text-sm font-bold text-text outline-none focus:border-accent"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(team)}
                          className="group flex min-w-0 flex-1 items-center gap-1.5 text-left"
                          title="Klik untuk ganti nama tim"
                        >
                          <span className={`truncate text-base font-bold ${cls.text}`}>{team.name}</span>
                          <Pencil size={12} className="shrink-0 opacity-0 transition group-hover:opacity-60" />
                        </button>
                      )}
                      <span className="text-[10px] font-bold uppercase text-muted">{ordinal(rank)}</span>
                      <button
                        type="button"
                        onClick={() => setConfirmRemove(team)}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-danger/15 hover:text-danger active:scale-90"
                        title="Hapus tim"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="mt-2 text-4xl font-black tabular-nums tracking-tight text-text">{team.score}</div>

                    <div className="mt-3 grid grid-cols-4 gap-1.5">
                      {values.filter((v) => v > 0).map((v) => (
                        <button
                          key={`p${v}`}
                          type="button"
                          onClick={() => addPoints(team.id, v)}
                          className="flex items-center justify-center gap-0.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-1.5 text-xs font-black text-emerald-400 transition hover:bg-emerald-500/25 active:scale-90"
                        >
                          <Plus size={12} />
                          {v}
                        </button>
                      ))}
                      {values.filter((v) => v > 0).map((v) => (
                        <button
                          key={`m${v}`}
                          type="button"
                          onClick={() => addPoints(team.id, -v)}
                          className="flex items-center justify-center gap-0.5 rounded-lg border border-rose-500/30 bg-rose-500/10 py-1.5 text-xs font-black text-rose-400 transition hover:bg-rose-500/25 active:scale-90"
                        >
                          <Minus size={12} />
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-muted">
              Poin <span className="font-bold text-emerald-400">positif</span> otomatis memainkan sound Correct, poin{' '}
              <span className="font-bold text-rose-400">negatif</span> memainkan sound Wrong. Ubah di Settings.
            </p>
          </SectionCard>
        </div>

        {/* Ranking */}
        <div className="space-y-4">
          <SectionCard title="Ranking Real-time" icon={Trophy} bodyClassName="space-y-2">
            {ranking.map((t) => {
              const cls = colorClasses(t.color);
              return (
                <div key={t.id} className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 ${cls.border} ${cls.bg}`}>
                  <span className="w-7 text-center text-lg">{MEDALS[t.rank] ?? `${t.rank + 1}.`}</span>
                  <span className={`min-w-0 flex-1 truncate text-sm font-bold ${cls.text}`}>{t.name}</span>
                  <span className="text-xl font-black tabular-nums text-text">{t.score}</span>
                </div>
              );
            })}
          </SectionCard>

          <SectionCard title="Opsi Skor" icon={Settings2} bodyClassName="space-y-4">
            <ToggleSwitch
              label="Sound saat ubah skor"
              description="Correct untuk poin plus, Wrong untuk poin minus"
              checked={settings.scoreSounds}
              onChange={(v) => update({ scoreSounds: v })}
            />
          </SectionCard>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Semua Skor?"
        message={`Seluruh skor ${teams.length} tim akan dijadikan 0. Nama tim tetap. Anda masih bisa Undo setelah ini.`}
        confirmLabel="Reset Skor"
        onConfirm={resetScores}
        onClose={() => setConfirmReset(false)}
      />
      <ConfirmModal
        open={!!confirmRemove}
        title="Hapus Tim?"
        message={`Tim "${confirmRemove?.name}" beserta skornya akan dihapus. Bisa di-undo setelahnya.`}
        confirmLabel="Hapus Tim"
        onConfirm={() => confirmRemove && removeTeam(confirmRemove.id)}
        onClose={() => setConfirmRemove(null)}
      />
    </div>
  );
}
