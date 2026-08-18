import { useState } from 'react';
import { Play, Pause, RotateCcw, Square, Timer as TimerIcon, Keyboard, Volume2 } from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import { useSettings } from '../context/SettingsContext';
import SectionCard from '../components/SectionCard';
import TimerDisplay from '../components/TimerDisplay';
import ToggleSwitch from '../components/ToggleSwitch';
import { formatClock } from '../utils/format';

const PRESETS = [5, 10, 15, 30, 60];

export default function TimerPage() {
  const timer = useTimer();
  const { settings, update } = useSettings();
  const [custom, setCustom] = useState('');

  const applyCustom = () => {
    const v = parseInt(custom, 10);
    if (Number.isFinite(v) && v > 0) {
      timer.setDuration(v);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <SectionCard title="Countdown Timer" icon={TimerIcon} bodyClassName="space-y-6">
        {/* Preset */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => timer.setDuration(d)}
              className={`h-11 rounded-xl border px-4 text-sm font-black transition active:scale-95 ${
                timer.duration === d
                  ? 'border-accent/50 bg-accent/15 text-accent-text'
                  : 'border-border bg-surface-2 text-muted hover:text-text'
              }`}
            >
              {d}s
            </button>
          ))}
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={3600}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyCustom()}
              placeholder="Custom"
              className="w-24 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-center text-sm font-bold text-text outline-none [appearance:textfield] focus:border-accent/60 [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={applyCustom}
              className="h-11 rounded-xl border border-border bg-surface-2 px-4 text-sm font-bold text-muted transition hover:text-text active:scale-95"
            >
              Set
            </button>
          </div>
        </div>

        {/* Display */}
        <TimerDisplay remaining={timer.remaining} status={timer.status} size="xl" />

        {/* Status */}
        <div className="text-center">
          <span
            className={`inline-block rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest ${
              timer.status === 'running'
                ? 'bg-success/15 text-success'
                : timer.status === 'paused'
                  ? 'bg-warning/15 text-warning'
                  : timer.status === 'finished'
                    ? 'bg-danger/15 text-danger'
                    : 'bg-surface-2 text-muted'
            }`}
          >
            {timer.status === 'running'
              ? 'Berjalan'
              : timer.status === 'paused'
                ? 'Dijeda'
                : timer.status === 'finished'
                  ? 'Selesai'
                  : 'Siap'}
            {' · '}
            {formatClock(timer.duration)}
          </span>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={timer.toggle}
            className="flex h-14 w-36 items-center justify-center gap-2 rounded-xl bg-accent text-base font-bold text-white shadow-lg shadow-accent/25 transition hover:bg-accent/90 active:scale-95"
          >
            {timer.status === 'running' ? <Pause size={20} /> : <Play size={20} />}
            {timer.status === 'running' ? 'Pause' : timer.status === 'paused' ? 'Resume' : timer.status === 'finished' ? 'Ulangi' : 'Start'}
          </button>
          <button
            type="button"
            onClick={timer.reset}
            className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text active:scale-95"
            title="Reset ke durasi awal"
          >
            <RotateCcw size={20} />
          </button>
          <button
            type="button"
            onClick={timer.stopTimer}
            className="flex h-14 w-14 items-center justify-center rounded-xl border border-danger/40 bg-danger/10 text-danger transition hover:bg-danger/20 active:scale-95"
            title="Stop timer"
          >
            <Square size={18} />
          </button>
        </div>
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <SectionCard title="Opsi Timer" icon={Volume2} bodyClassName="space-y-4">
          <ToggleSwitch
            label="Countdown sound"
            description="Beep pada 5 detik terakhir + buzzer saat waktu habis"
            checked={settings.countdownSound}
            onChange={(v) => update({ countdownSound: v })}
          />
          <div>
            <span className="block text-sm font-semibold text-text">Default durasi</span>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={3600}
                value={settings.defaultTimer}
                onChange={(e) => update({ defaultTimer: Math.max(1, Math.min(3600, parseInt(e.target.value, 10) || 1)) })}
                className="w-24 rounded-lg border border-border bg-surface-2 px-3 py-2 text-center text-sm font-bold text-text outline-none focus:border-accent/60"
              />
              <span className="text-xs text-muted">detik — dipakai saat aplikasi dibuka</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Shortcut" icon={Keyboard} bodyClassName="space-y-2">
          <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
            <span className="kbd">Space</span>
            <span className="text-sm text-text">Start / Pause / Resume / Ulangi timer</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
            <span className="kbd">Esc</span>
            <span className="text-sm text-text">Stop semua sound effect</span>
          </div>
          <p className="pt-1 text-xs leading-relaxed text-muted">
            Timer berbasis timestamp sehingga tetap akurat meskipun komponen React di-render ulang. Buzzer otomatis
            berbunyi saat mencapai 00:00.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
