import { useEffect, useState } from 'react';
import {
  Settings as SettingsIcon,
  Volume2,
  Music as MusicIcon,
  Timer as TimerIcon,
  Palette,
  Keyboard,
  Trophy,
  RotateCcw,
  Sun,
  Moon,
  Zap,
} from 'lucide-react';
import { useSettings, DEFAULT_SETTINGS } from '../context/SettingsContext';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useUI } from '../context/UIContext';
import SectionCard from '../components/SectionCard';
import VolumeControl from '../components/VolumeControl';
import ToggleSwitch from '../components/ToggleSwitch';
import ConfirmModal from '../components/ConfirmModal';
import { categoryLabel } from '../data/sounds';
import { clamp } from '../utils/format';

export default function SettingsPage() {
  const { settings, update, setVolume, toggleMute, setShortcut, resetShortcuts, setPointValues, resetSettings } =
    useSettings();
  const { sounds } = useAudioSystem();
  const { setEventMode } = useUI();
  const [confirmReset, setConfirmReset] = useState(false);
  const [capturingId, setCapturingId] = useState(null);

  // Draft input agar user bebas mengetik; commit saat blur / Enter
  const [pointDraft, setPointDraft] = useState(settings.pointValues.join(', '));
  const [timerDraft, setTimerDraft] = useState(String(settings.defaultTimer));

  useEffect(() => {
    setPointDraft(settings.pointValues.join(', '));
  }, [settings.pointValues]);
  useEffect(() => {
    setTimerDraft(String(settings.defaultTimer));
  }, [settings.defaultTimer]);

  const commitPoints = () => {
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
  };

  const commitTimerDraft = () => {
    const v = parseInt(timerDraft, 10);
    const clean = Number.isFinite(v) ? clamp(v, 1, 3600) : settings.defaultTimer;
    update({ defaultTimer: clean });
    setTimerDraft(String(clean));
  };

  // Key capture untuk assignment shortcut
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
      setCapturingId(null);
    };
    window.addEventListener('keydown', handler, { capture: true });
    return () => window.removeEventListener('keydown', handler, { capture: true });
  }, [capturingId, setShortcut]);

  const shortcutEntries = Object.entries(settings.shortcuts);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Volume */}
      <SectionCard title="Volume & Channel Audio" icon={Volume2} bodyClassName="space-y-4">
        <VolumeControl
          label="Master Volume"
          icon={Volume2}
          value={settings.volumes.master}
          muted={settings.mutes.master}
          onChange={(v) => setVolume('master', v)}
          onToggleMute={() => toggleMute('master')}
        />
        <VolumeControl
          label="Sound Effect"
          icon={Zap}
          value={settings.volumes.sfx}
          muted={settings.mutes.sfx}
          onChange={(v) => setVolume('sfx', v)}
          onToggleMute={() => toggleMute('sfx')}
        />
        <VolumeControl
          label="Background Music"
          icon={MusicIcon}
          value={settings.volumes.music}
          muted={settings.mutes.music}
          onChange={(v) => setVolume('music', v)}
          onToggleMute={() => toggleMute('music')}
        />
        <p className="text-xs text-muted">
          Volume berlaku real-time. Master mempengaruhi kedua channel; sound effect dan musik latar berjalan pada channel
          terpisah sehingga tidak saling mengganggu.
        </p>
      </SectionCard>

      {/* Timer */}
      <SectionCard title="Timer" icon={TimerIcon} bodyClassName="space-y-4">
        <ToggleSwitch
          label="Countdown sound"
          description="Beep pada 5 detik terakhir dan buzzer saat waktu habis"
          checked={settings.countdownSound}
          onChange={(v) => update({ countdownSound: v })}
        />
        <div>
          <span className="block text-sm font-semibold text-text">Default durasi timer</span>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={3600}
              value={timerDraft}
              onChange={(e) => setTimerDraft(e.target.value)}
              onBlur={commitTimerDraft}
              onKeyDown={(e) => e.key === 'Enter' && commitTimerDraft()}
              className="w-24 rounded-lg border border-border bg-surface-2 px-3 py-2 text-center text-sm font-bold text-text outline-none focus:border-accent/60"
            />
            <span className="text-xs text-muted">detik</span>
          </div>
        </div>
      </SectionCard>

      {/* Musik */}
      <SectionCard title="Background Music" icon={MusicIcon} bodyClassName="space-y-4">
        <ToggleSwitch
          label="Auto Play Next"
          description="Otomatis lanjut ke lagu berikutnya saat lagu selesai"
          checked={settings.autoPlayNext}
          onChange={(v) => update({ autoPlayNext: v })}
        />
        <ToggleSwitch
          label="Shuffle Playlist"
          description="Acak urutan pemutaran playlist"
          checked={settings.musicShuffle}
          onChange={(v) => update({ musicShuffle: v })}
        />
        <ToggleSwitch
          label="Loop Playlist"
          description="Kembali ke lagu pertama setelah playlist selesai"
          checked={settings.musicRepeat === 'all'}
          onChange={(v) => update({ musicRepeat: v ? 'all' : 'off' })}
        />
      </SectionCard>

      {/* Tampilan */}
      <SectionCard title="Tampilan" icon={Palette} bodyClassName="space-y-4">
        <div>
          <span className="block text-sm font-semibold text-text">Mode tema</span>
          <div className="mt-1.5 flex gap-2">
            {[
              { v: 'dark', label: 'Dark Mode', icon: Moon },
              { v: 'light', label: 'Light Mode', icon: Sun },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => update({ theme: o.v })}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition active:scale-95 ${
                  settings.theme === o.v
                    ? 'border-accent/50 bg-accent/15 text-accent-text'
                    : 'border-border bg-surface-2 text-muted hover:text-text'
                }`}
              >
                <o.icon size={16} /> {o.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 p-3">
          <div>
            <div className="text-sm font-semibold text-text">Event Mode</div>
            <div className="text-xs text-muted">Antarmuka fokus untuk operasional acara (kontrol besar + fullscreen)</div>
          </div>
          <button
            type="button"
            onClick={() => setEventMode(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2 text-xs font-bold text-white transition hover:opacity-90 active:scale-95"
          >
            <Zap size={14} /> Buka Event Mode
          </button>
        </div>
      </SectionCard>

      {/* Shortcuts */}
      <SectionCard
        title="Keyboard Shortcuts"
        icon={Keyboard}
        actions={
          <button
            type="button"
            onClick={resetShortcuts}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-bold text-muted transition hover:text-text active:scale-95"
          >
            <RotateCcw size={13} /> Reset Default
          </button>
        }
        bodyClassName="space-y-2"
      >
        <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
          <span className="kbd">Space</span>
          <span className="text-sm text-text">Start / Pause / Resume Timer</span>
          <span className="ml-auto text-[10px] font-bold uppercase text-muted">fixed</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
          <span className="kbd">Esc</span>
          <span className="text-sm text-text">Stop All Sounds + keluar Event Mode</span>
          <span className="ml-auto text-[10px] font-bold uppercase text-muted">fixed</span>
        </div>
        {shortcutEntries.map(([soundId, key]) => {
          const sound = sounds.find((s) => s.id === soundId);
          if (!sound) return null;
          const isCapturing = capturingId === soundId;
          return (
            <div key={soundId} className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
              <span className="text-sm">
                {sound.emoji} <span className="font-semibold text-text">{sound.name}</span>{' '}
                <span className="text-xs text-muted">· {categoryLabel(sound.category)}</span>
              </span>
              <span className="ml-auto flex items-center gap-2">
                {isCapturing ? (
                  <span className="text-xs font-bold text-accent-text animate-pulse">Tekan tombol…</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCapturingId(soundId)}
                    className="kbd hover:border-accent/60 hover:text-text"
                    title="Klik lalu tekan tombol keyboard"
                  >
                    {key}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShortcut(soundId, null)}
                  className="text-xs font-bold text-muted transition hover:text-danger"
                  title="Hapus shortcut"
                >
                  ✕
                </button>
              </span>
            </div>
          );
        })}
        <p className="pt-1 text-xs leading-relaxed text-muted">
          Shortcut otomatis nonaktif saat Anda sedang mengetik di input/textarea. Meng-assign tombol yang sudah dipakai
          sound lain akan melepas assignment sebelumnya. Shortcut untuk audio custom bisa diatur di Audio Library.
        </p>
      </SectionCard>

      {/* Skor */}
      <SectionCard title="Scoreboard" icon={Trophy} bodyClassName="space-y-4">
        <ToggleSwitch
          label="Sound saat ubah skor"
          description="Correct untuk poin plus, Wrong/Buzzer untuk poin minus"
          checked={settings.scoreSounds}
          onChange={(v) => update({ scoreSounds: v })}
        />
        <div>
          <span className="block text-sm font-semibold text-text">Nilai poin default</span>
          <input
            type="text"
            value={pointDraft}
            onChange={(e) => setPointDraft(e.target.value)}
            onBlur={commitPoints}
            onKeyDown={(e) => e.key === 'Enter' && commitPoints()}
            className="mt-1.5 w-full max-w-xs rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-bold text-text outline-none focus:border-accent/60"
          />
          <p className="mt-1 text-xs text-muted">
            Pisahkan dengan koma, mis. 10, 20, 50, 100 — maksimal 6 nilai positif. Tombol minus dibuat otomatis.
          </p>
        </div>
      </SectionCard>

      {/* Danger zone */}
      <SectionCard title="Reset" icon={SettingsIcon} bodyClassName="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4">
          <div>
            <div className="text-sm font-bold text-text">Reset Semua Settings</div>
            <div className="text-xs text-muted">
              Volume, timer, shortcut, tema, dan nilai poin kembali ke default: master {DEFAULT_SETTINGS.volumes.master * 100}%, timer{' '}
              {DEFAULT_SETTINGS.defaultTimer}s, dll. Playlist & audio custom tidak terhapus.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 rounded-xl bg-danger px-4 py-2.5 text-sm font-bold text-white transition hover:bg-danger/90 active:scale-95"
          >
            <RotateCcw size={15} /> Reset Settings
          </button>
        </div>
      </SectionCard>

      <ConfirmModal
        open={confirmReset}
        title="Reset Semua Settings?"
        message="Seluruh pengaturan akan kembali ke nilai default. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Reset"
        onConfirm={() => {
          resetSettings();
          window.location.reload();
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}
