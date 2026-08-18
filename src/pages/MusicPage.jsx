import { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Upload,
  Trash2,
  Music as MusicIcon,
  ListMusic,
  Volume2,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { useSettings } from '../context/SettingsContext';
import SectionCard from '../components/SectionCard';
import VolumeControl from '../components/VolumeControl';
import ToggleSwitch from '../components/ToggleSwitch';
import ConfirmModal from '../components/ConfirmModal';
import { formatDuration } from '../utils/format';

export default function MusicPage() {
  const music = useMusic();
  const { settings, update } = useSettings();
  const fileRef = useRef(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // track object

  const handleFiles = async (e) => {
    const files = e.target.files;
    if (files?.length) await music.addFiles(files);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Now playing */}
      <SectionCard title="Background Music Channel" icon={MusicIcon} bodyClassName="space-y-4">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-fuchsia-500/25 text-violet-300">
            <MusicIcon size={40} className={music.playing ? 'animate-pulse' : ''} />
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="truncate text-lg font-black text-text">{music.currentTrack?.name || 'Tidak ada lagu diputar'}</div>
            <div className="mt-0.5 text-xs font-medium text-muted">
              {music.playing
                ? `▶ Sedang diputar · track ${music.index + 1} dari ${music.tracks.length}`
                : `${music.tracks.length} lagu di playlist`}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="w-10 text-right text-xs font-semibold tabular-nums text-muted">{formatDuration(music.time)}</span>
              <input
                type="range"
                min={0}
                max={music.duration || 0}
                step={0.5}
                value={music.time}
                disabled={!music.currentTrack}
                onChange={(e) => music.seek(parseFloat(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer"
              />
              <span className="w-10 text-xs font-semibold tabular-nums text-muted">{formatDuration(music.duration)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={music.prev}
            disabled={!music.tracks.length}
            className="ctrl-btn disabled:cursor-not-allowed disabled:opacity-40"
            title="Previous"
          >
            <SkipBack size={19} />
          </button>
          <button
            type="button"
            onClick={music.playing ? music.pause : music.resume}
            disabled={!music.tracks.length}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500 text-white shadow-lg shadow-violet-500/30 transition hover:bg-violet-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            title={music.playing ? 'Pause' : 'Play'}
          >
            {music.playing ? <Pause size={22} /> : <Play size={22} />}
          </button>
          <button
            type="button"
            onClick={music.next}
            disabled={!music.tracks.length}
            className="ctrl-btn disabled:cursor-not-allowed disabled:opacity-40"
            title="Next"
          >
            <SkipForward size={19} />
          </button>
          <button
            type="button"
            onClick={music.stop}
            disabled={!music.tracks.length}
            className="ctrl-btn disabled:cursor-not-allowed disabled:opacity-40"
            title="Stop"
          >
            <Square size={17} />
          </button>
          <span className="mx-1 h-7 w-px bg-border" />
          <button
            type="button"
            onClick={music.toggleShuffle}
            className={`ctrl-btn ${music.shuffle ? 'text-accent-text border-accent/50! bg-accent/10!' : ''}`}
            title={`Shuffle ${music.shuffle ? 'aktif' : 'nonaktif'}`}
          >
            <Shuffle size={18} />
          </button>
          <button
            type="button"
            onClick={music.cycleRepeat}
            className={`ctrl-btn ${music.repeat !== 'off' ? 'text-accent-text border-accent/50! bg-accent/10!' : ''}`}
            title={`Repeat: ${music.repeat === 'one' ? 'satu lagu' : music.repeat === 'all' ? 'semua lagu' : 'nonaktif'}`}
          >
            {music.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>

        <VolumeControl
          label="Volume Musik"
          icon={Volume2}
          value={settings.volumes.music}
          muted={settings.mutes.music}
          onChange={(v) => update({ volumes: { ...settings.volumes, music: v } })}
          onToggleMute={() => update({ mutes: { ...settings.mutes, music: !settings.mutes.music } })}
        />
      </SectionCard>

      {/* Opsi pemutaran */}
      <SectionCard title="Opsi Pemutaran" icon={ListMusic} bodyClassName="grid gap-4 sm:grid-cols-3">
        <ToggleSwitch
          label="Auto Play Next"
          description="Lanjut otomatis ke lagu berikutnya"
          checked={settings.autoPlayNext}
          onChange={music.setAutoPlayNext}
        />
        <ToggleSwitch
          label="Shuffle"
          description="Urutan acak saat lanjut lagu"
          checked={settings.musicShuffle}
          onChange={(v) => update({ musicShuffle: v })}
        />
        <div>
          <span className="block text-sm font-semibold text-text">Repeat</span>
          <div className="mt-1.5 flex gap-1.5">
            {[
              { v: 'off', label: 'Off' },
              { v: 'all', label: 'All' },
              { v: 'one', label: 'One' },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => update({ musicRepeat: o.v })}
                className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition active:scale-95 ${
                  settings.musicRepeat === o.v
                    ? 'border-accent/50 bg-accent/15 text-accent-text'
                    : 'border-border bg-surface-2 text-muted hover:text-text'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Playlist */}
      <SectionCard
        title={`Playlist (${music.tracks.length})`}
        icon={ListMusic}
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white transition hover:bg-accent/90 active:scale-95"
            >
              <Upload size={13} /> Tambah Lagu
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={!music.tracks.length}
              className="flex items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs font-bold text-danger transition hover:bg-danger/20 active:scale-95 disabled:opacity-40"
            >
              <Trash2 size={13} /> Kosongkan
            </button>
          </div>
        }
        bodyClassName="p-0"
      >
        <input ref={fileRef} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" multiple hidden onChange={handleFiles} />

        {!music.tracks.length ? (
          <div
            className="m-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-strong p-10 text-center transition hover:border-accent/50"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={28} className="text-muted" />
            <p className="text-sm font-semibold text-text">Playlist kosong</p>
            <p className="text-xs text-muted">
              Klik untuk memilih file musik (MP3/WAV/OGG). File disimpan di IndexedDB browser dan tetap ada setelah
              halaman ditutup.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {music.tracks.map((t, i) => {
              const current = i === music.index;
              return (
                <li
                  key={t.id}
                  className={`flex items-center gap-3 px-4 py-2.5 transition ${current ? 'bg-accent/10' : 'hover:bg-surface-2'}`}
                >
                  <button
                    type="button"
                    onClick={() => music.playTrack(i)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition active:scale-90 ${
                      current ? 'border-accent/50 bg-accent/20 text-accent-text' : 'border-border bg-surface-2 text-muted hover:text-text'
                    }`}
                    title="Putar"
                  >
                    {current && music.playing ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                  <span className="w-6 text-xs font-bold tabular-nums text-muted">{i + 1}.</span>
                  <span className={`min-w-0 flex-1 truncate text-sm ${current ? 'font-bold text-accent-text' : 'text-text'}`}>
                    {t.name}
                  </span>
                  {current && music.playing && (
                    <span className="flex items-end gap-[2px] text-accent-text">
                      <span className="eq-bar h-2.5" />
                      <span className="eq-bar h-3.5" />
                      <span className="eq-bar h-2" />
                    </span>
                  )}
                  {t.builtin && <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-muted">bawaan</span>}
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(t)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-danger/15 hover:text-danger active:scale-90"
                    title="Hapus dari playlist"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <ConfirmModal
        open={!!confirmDelete}
        title="Hapus Lagu?"
        message={`Lagu "${confirmDelete?.name}" akan dihapus dari playlist dan penyimpanan IndexedDB.`}
        confirmLabel="Hapus"
        onConfirm={() => confirmDelete && music.removeTrack(confirmDelete.id)}
        onClose={() => setConfirmDelete(null)}
      />
      <ConfirmModal
        open={confirmClear}
        title="Kosongkan Playlist?"
        message="Seluruh lagu (termasuk file di IndexedDB) akan dihapus. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Kosongkan"
        onConfirm={() => music.clearPlaylist()}
        onClose={() => setConfirmClear(false)}
      />

      <p className="pb-2 text-center text-xs text-muted">
        Tips: background music berjalan di channel terpisah — sound effect seperti applause atau buzzer tidak akan
        menghentikan musik.
      </p>
    </div>
  );
}
