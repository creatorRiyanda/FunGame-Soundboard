import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Ban, Volume2, Headphones } from 'lucide-react';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useSettings } from '../context/SettingsContext';
import SoundButton from '../components/SoundButton';
import SectionCard from '../components/SectionCard';
import VolumeControl from '../components/VolumeControl';
import { CATEGORIES, CATEGORY_ORDER, colorClasses } from '../data/sounds';

export default function SoundboardPage() {
  const { sounds, play, playingIds, stopAll, ready, unlock } = useAudioSystem();
  const { settings, update } = useSettings();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all'); // all | favorites | <categoryId>

  const handlePlay = useCallback((id) => play(id), [play]);

  const usedCategories = useMemo(() => {
    const present = new Set(sounds.map((s) => s.category));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, [sounds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sounds.filter((s) => {
      if (category === 'favorites' && !s.favorite) return false;
      if (category !== 'all' && category !== 'favorites' && s.category !== category) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sounds, query, category]);

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      {!ready && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3">
          <p className="text-sm font-semibold text-warning">
            Sistem audio belum aktif — klik tombol di kanan agar sound bisa dimainkan (aturan autoplay browser).
          </p>
          <button
            type="button"
            onClick={() => unlock()}
            className="flex items-center gap-2 rounded-xl bg-warning px-4 py-2 text-sm font-bold text-black transition hover:brightness-110 active:scale-95"
          >
            <Headphones size={16} /> Enable Audio
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-3">
        <div className="relative min-w-[12rem] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari sound…"
            className="w-full rounded-xl border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-text outline-none transition placeholder:text-muted focus:border-accent/60"
          />
        </div>
        <div className="w-56">
          <VolumeControl
            label="SFX"
            icon={Volume2}
            value={settings.volumes.sfx}
            muted={settings.mutes.sfx}
            onChange={(v) => update({ volumes: { ...settings.volumes, sfx: v } })}
            onToggleMute={() => update({ mutes: { ...settings.mutes, sfx: !settings.mutes.sfx } })}
          />
        </div>
        <button
          type="button"
          onClick={stopAll}
          className="flex items-center gap-2 rounded-xl border border-danger/50 bg-danger/10 px-4 py-2 text-sm font-bold text-danger transition hover:bg-danger/20 active:scale-95"
        >
          <Ban size={16} /> Stop All <span className="kbd h-5! min-w-[1.35rem]! text-[10px]">Esc</span>
        </button>
      </div>

      {/* Kategori */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'Semua' },
          { id: 'favorites', label: '⭐ Favorit' },
          ...usedCategories.map((c) => ({ id: c, label: CATEGORIES[c]?.name || c })),
        ].map((c) => {
          const active = category === c.id;
          const cls = c.id !== 'all' && c.id !== 'favorites' ? colorClasses(CATEGORIES[c.id]?.color) : null;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                active
                  ? cls
                    ? `${cls.activeBg} ${cls.border} ${cls.text}`
                    : 'border-accent/50 bg-accent/15 text-accent-text'
                  : 'border-border bg-surface text-muted hover:text-text'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <SectionCard title={category === 'all' ? `Semua Sound (${filtered.length})` : `${filtered.length} sound`} icon={Volume2}>
        {filtered.length ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {filtered.map((s) => (
              <SoundButton
                key={s.id}
                id={s.id}
                name={s.name}
                emoji={s.emoji}
                category={s.category}
                color={s.color}
                shortcut={settings.shortcuts[s.id]}
                isPlaying={playingIds.includes(s.id)}
                size="md"
                onPlay={handlePlay}
              />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-muted">
            Tidak ada sound yang cocok. Coba kata kunci lain atau tambahkan audio di{' '}
            <Link to="/library" className="font-bold text-accent-text hover:underline">
              Audio Library
            </Link>
            .
          </p>
        )}
      </SectionCard>
    </div>
  );
}
