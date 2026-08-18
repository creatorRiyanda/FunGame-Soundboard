import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Play,
  Trash2,
  Pencil,
  Star,
  Search,
  Library as LibraryIcon,
  Info,
  Keyboard,
  Check,
  X,
  Volume2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useSettings } from '../context/SettingsContext';
import SectionCard from '../components/SectionCard';
import ConfirmModal from '../components/ConfirmModal';
import { CATEGORIES, CATEGORY_ORDER, colorClasses, categoryLabel } from '../data/sounds';

const EMOJI_CHOICES = ['🎵', '🎶', '🔔', '⏰', '💥', '🎺', '🥳', '😂', '👏', '🎉', '⚡', '🔥', '❓', '💡', '🚨', '🏆'];
const COLOR_CHOICES = ['emerald', 'rose', 'amber', 'sky', 'violet', 'orange', 'teal', 'fuchsia', 'pink', 'cyan', 'lime', 'slate'];

const emptyForm = { name: '', emoji: '🎵', category: 'custom', color: '' };

export default function AudioLibraryPage() {
  const { sounds, playingIds, play, toggleFavorite, favorites, addCustomSound, updateCustomSound, deleteCustomSound } =
    useAudioSystem();
  const { settings, setShortcut } = useSettings();

  const fileRef = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [editTarget, setEditTarget] = useState(null); // sound + draft
  const [capturingId, setCapturingId] = useState(null);

  // Tangkap tombol untuk shortcut
  useEffect(() => {
    if (!capturingId) return undefined;
    const handler = (e) => {
      e.preventDefault();
      // Cegah handler shortcut global ikut memutar sound saat assignment
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        setCapturingId(null);
        return;
      }
      // Space fixed untuk timer; modifier saja tidak bisa dijadikan shortcut
      if (e.key === ' ' || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      setShortcut(capturingId, key);
      toast.success(`Shortcut "${key}" disimpan`);
      setCapturingId(null);
    };
    window.addEventListener('keydown', handler, { capture: true });
    return () => window.removeEventListener('keydown', handler, { capture: true });
  }, [capturingId, setShortcut]);

  const customSounds = useMemo(() => sounds.filter((s) => !s.builtin), [sounds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sounds.filter((s) => {
      if (categoryFilter === 'favorites' && !favorites.has(s.id)) return false;
      if (categoryFilter !== 'all' && categoryFilter !== 'favorites' && s.category !== categoryFilter) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sounds, query, categoryFilter, favorites]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Pilih file audio terlebih dahulu');
      return;
    }
    setSaving(true);
    try {
      await addCustomSound({
        name: form.name || file.name.replace(/\.[^.]+$/, ''),
        emoji: form.emoji || '🎵',
        category: form.category,
        color: form.color || null,
        file,
      });
      toast.success(`Audio "${form.name || file.name}" berhasil ditambahkan`);
      setForm(emptyForm);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      toast.error(err.message || 'Gagal menambahkan audio');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sound) => {
    try {
      await deleteCustomSound(sound.id);
      if (settings.shortcuts[sound.id]) setShortcut(sound.id, null);
      toast.success(`Audio "${sound.name}" dihapus`);
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus audio');
    }
  };

  const handleEditSave = async () => {
    if (!editTarget) return;
    try {
      await updateCustomSound(editTarget.id, {
        name: editTarget.draft.name,
        emoji: editTarget.draft.emoji,
        category: editTarget.draft.category,
        color: editTarget.draft.color,
      });
      toast.success('Audio diperbarui');
      setEditTarget(null);
    } catch (err) {
      toast.error(err.message || 'Gagal memperbarui audio');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      {/* Tambah audio */}
      <SectionCard title="Tambah Audio Custom" icon={Upload} bodyClassName="space-y-4">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <div>
              <label className="mb-1 block text-xs font-bold text-muted">File audio (MP3/WAV/OGG/dll)</label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-3 text-sm font-semibold transition ${
                  file ? 'border-success/50 bg-success/10 text-success' : 'border-border-strong text-muted hover:border-accent/50 hover:text-text'
                }`}
              >
                <Upload size={16} />
                {file ? file.name : 'Pilih file dari komputer…'}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a"
                hidden
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-muted">Nama</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="mis. Whistle Panjang"
                className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-muted">Kategori</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/60"
              >
                {CATEGORY_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[auto_1fr_auto]">
            <div>
              <label className="mb-1 block text-xs font-bold text-muted">Icon</label>
              <div className="flex max-w-md flex-wrap gap-1">
                {EMOJI_CHOICES.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setForm({ ...form, emoji: em })}
                    className={`h-9 w-9 rounded-lg border text-lg transition active:scale-90 ${
                      form.emoji === em ? 'border-accent/60 bg-accent/15' : 'border-border bg-surface-2 hover:bg-surface-3'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-muted">Warna tombol</label>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_CHOICES.map((c) => {
                  const cls = colorClasses(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={`h-9 w-9 rounded-lg border transition active:scale-90 ${cls.border} ${
                        form.color === c ? cls.activeBg : 'bg-surface-2'
                      }`}
                      title={c}
                    >
                      <span className={`mx-auto block h-4 w-4 rounded-full ${cls.dot}`} />
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-bold text-white transition hover:bg-accent/90 active:scale-95 disabled:opacity-50"
              >
                <Check size={16} /> {saving ? 'Menyimpan…' : 'Simpan ke Library'}
              </button>
            </div>
          </div>
        </form>
        <p className="text-xs leading-relaxed text-muted">
          File disimpan sebagai Blob di <span className="font-bold">IndexedDB</span> browser sehingga tetap tersedia
          setelah browser ditutup. Sound custom langsung muncul di Soundboard.
        </p>
      </SectionCard>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-3">
        <div className="relative min-w-[12rem] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari audio…"
            className="w-full rounded-xl border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'favorites', label: '⭐ Favorit' },
            ...CATEGORY_ORDER.map((c) => ({ id: c, label: categoryLabel(c) })),
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                categoryFilter === c.id
                  ? 'border-accent/50 bg-accent/15 text-accent-text'
                  : 'border-border bg-surface text-muted hover:text-text'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar audio */}
      <SectionCard title={`Audio Library (${filtered.length})`} icon={LibraryIcon} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-2.5 font-bold">Audio</th>
                <th className="px-4 py-2.5 font-bold">Kategori</th>
                <th className="px-4 py-2.5 font-bold">Favorit</th>
                <th className="px-4 py-2.5 font-bold">Shortcut</th>
                <th className="px-4 py-2.5 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s) => {
                const cls = colorClasses(s.color || CATEGORIES[s.category]?.color);
                const isPlaying = playingIds.includes(s.id);
                return (
                  <tr key={s.id} className="transition hover:bg-surface-2/60">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => play(s.id)}
                          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg transition active:scale-90 ${cls.border} ${
                            isPlaying ? `${cls.activeBg} ${cls.glow}` : 'bg-surface-2'
                          }`}
                          title={isPlaying ? 'Sedang diputar (klik untuk restart)' : 'Preview'}
                        >
                          {s.emoji}
                          {isPlaying && (
                            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[8px] text-white">
                              <Volume2 size={10} />
                            </span>
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-bold text-text">{s.name}</span>
                            {!s.builtin && (
                              <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-black uppercase text-accent-text">
                                custom
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted">
                            {s.builtin ? 'Sound bawaan (public/audio)' : 'IndexedDB'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${cls.border} ${cls.bg} ${cls.text}`}>
                        {categoryLabel(s.category)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(s.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition active:scale-90 ${
                          s.favorite ? 'text-amber-400' : 'text-muted hover:text-amber-400'
                        }`}
                        title={s.favorite ? 'Hapus dari favorit' : 'Jadikan favorit'}
                      >
                        <Star size={17} fill={s.favorite ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-4 py-2.5">
                      {capturingId === s.id ? (
                        <span className="flex items-center gap-1.5 rounded-lg border border-accent/50 bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent-text">
                          <Keyboard size={13} className="animate-pulse" /> Tekan tombol…
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setCapturingId(s.id)}
                          className="kbd hover:border-accent/60 hover:text-text"
                          title="Klik lalu tekan tombol keyboard"
                        >
                          {settings.shortcuts[s.id] || '—'}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        {!s.builtin && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditTarget({
                                id: s.id,
                                name: s.name,
                                draft: { name: s.name, emoji: s.emoji, category: s.category, color: s.color || '' },
                              })
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-accent/15 hover:text-accent-text active:scale-90"
                            title="Edit"
                          >
                            <Pencil size={15} />
                          </button>
                        )}
                        {!s.builtin && (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(s)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger/15 hover:text-danger active:scale-90"
                            title="Hapus"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filtered.length && <p className="py-10 text-center text-sm text-muted">Tidak ada audio yang cocok.</p>}
      </SectionCard>

      {/* Info penggantian file bawaan */}
      <SectionCard title="Mengganti Sound Bawaan" icon={Info} bodyClassName="space-y-2">
        <p className="text-sm leading-relaxed text-muted">
          Sound bawaan dimuat dari folder <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">public/audio/</code>{' '}
          (contoh: <span className="font-mono text-xs">applause.wav</span>, <span className="font-mono text-xs">buzzer.wav</span>).
          Letakkan file audio milik Anda sendiri dengan nama yang sama untuk menggantinya — pastikan format MP3/WAV/OGG
          yang didukung browser. Jika file tidak ada, aplikasi otomatis memakai versi sintesis bawaan (bebas lisensi).
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Custom sounds ({customSounds.length} saat ini) disimpan di IndexedDB dan tidak terpengaruh penggantian file
          di folder public/audio.
        </p>
      </SectionCard>

      {/* Modal edit */}
      {editTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditTarget(null)} />
          <div className="anim-pop relative w-full max-w-md rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">Edit Audio</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-text"
              >
                <X size={17} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-muted">Nama</label>
                <input
                  type="text"
                  value={editTarget.draft.name}
                  onChange={(e) => setEditTarget({ ...editTarget, draft: { ...editTarget.draft, name: e.target.value } })}
                  className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/60"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-muted">Icon</label>
                  <input
                    type="text"
                    value={editTarget.draft.emoji}
                    maxLength={4}
                    onChange={(e) => setEditTarget({ ...editTarget, draft: { ...editTarget.draft, emoji: e.target.value || '🎵' } })}
                    className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-center text-lg text-text outline-none focus:border-accent/60"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-muted">Kategori</label>
                  <select
                    value={editTarget.draft.category}
                    onChange={(e) => setEditTarget({ ...editTarget, draft: { ...editTarget.draft, category: e.target.value } })}
                    className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/60"
                  >
                    {CATEGORY_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {categoryLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-muted">Warna</label>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_CHOICES.map((c) => {
                    const cls = colorClasses(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setEditTarget({ ...editTarget, draft: { ...editTarget.draft, color: c } })}
                        className={`h-8 w-8 rounded-lg border transition active:scale-90 ${cls.border} ${
                          editTarget.draft.color === c ? cls.activeBg : 'bg-surface-2'
                        }`}
                      >
                        <span className={`mx-auto block h-3.5 w-3.5 rounded-full ${cls.dot}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm font-semibold text-text transition hover:bg-surface-3"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleEditSave}
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent/90"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!confirmDelete}
        title="Hapus Audio?"
        message={`Audio "${confirmDelete?.name}" akan dihapus permanen dari IndexedDB.`}
        confirmLabel="Hapus"
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  );
}
