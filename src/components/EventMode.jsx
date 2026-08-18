import {
  Zap,
  X,
  Maximize2,
  Minimize2,
  Ban,
  Play,
  Pause,
  RotateCcw,
  Square,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Undo2,
  Headphones,
  Music as MusicIcon,
  Trophy,
  Timer as TimerIcon,
} from 'lucide-react';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useTimer } from '../context/TimerContext';
import { useScoreboard } from '../context/ScoreboardContext';
import { useMusic } from '../context/MusicContext';
import { useUI } from '../context/UIContext';
import QuickSounds from './QuickSounds';
import TimerDisplay from './TimerDisplay';
import { colorClasses } from '../data/sounds';
import { ordinal } from '../utils/format';

const MEDALS = ['🥇', '🥈', '🥉'];

/**
 * Presentation / Event Mode — antarmuka fokus dengan kontrol besar:
 * Quick Sounds, Timer, Scoreboard, Music, dan Stop All.
 */
export default function EventMode() {
  const { ready, unlock, stopAll } = useAudioSystem();
  const timer = useTimer();
  const { ranking, undo, canUndo } = useScoreboard();
  const music = useMusic();
  const { setEventMode, isFullscreen, toggleFullscreen } = useUI();

  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-bg">
      {/* Header */}
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-bg-soft px-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30">
          <Zap size={18} />
        </span>
        <div>
          <div className="text-sm font-black tracking-tight text-text">EVENT MODE</div>
          <div className="text-[10px] font-medium uppercase tracking-widest text-muted">Presentation Control</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {!ready && (
            <button
              type="button"
              onClick={() => unlock()}
              className="flex items-center gap-1.5 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-xs font-bold text-warning"
            >
              <Headphones size={14} /> Enable Audio
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
          <button
            type="button"
            onClick={() => setEventMode(false)}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs font-bold text-muted transition hover:text-text"
          >
            <X size={15} /> Keluar
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-4 p-4 sm:p-6">
        {/* Quick Sounds */}
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">⚡ Quick Sounds</h2>
          <QuickSounds size="lg" />
        </section>

        <div className="grid gap-4 xl:grid-cols-2">
          {/* Timer */}
          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted">
              <TimerIcon size={16} className="text-accent-text" /> Timer
              <span className="kbd ml-auto">Space</span>
            </h2>
            <TimerDisplay remaining={timer.remaining} status={timer.status} />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={timer.toggle}
                className="flex h-12 w-32 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-bold text-white transition hover:bg-accent/90 active:scale-95"
              >
                {timer.status === 'running' ? <Pause size={18} /> : <Play size={18} />}
                {timer.status === 'running' ? 'Pause' : timer.status === 'paused' ? 'Resume' : 'Start'}
              </button>
              <button
                type="button"
                onClick={timer.reset}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text active:scale-95"
                title="Reset"
              >
                <RotateCcw size={18} />
              </button>
              <div className="flex gap-1.5">
                {[15, 30, 60].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => timer.setDuration(d)}
                    className={`h-12 rounded-xl border px-3 text-sm font-bold transition active:scale-95 ${
                      timer.duration === d
                        ? 'border-accent/50 bg-accent/15 text-accent-text'
                        : 'border-border bg-surface-2 text-muted hover:text-text'
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Scoreboard */}
          <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted">
              <Trophy size={16} className="text-accent-text" /> Scoreboard
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                className="ml-auto flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs font-bold text-muted transition hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Undo2 size={14} /> Undo
              </button>
            </h2>
            <div className="space-y-2">
              {ranking.map((t, i) => {
                const cls = colorClasses(t.color);
                return (
                  <div
                    key={t.id}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${cls.border} ${cls.bg}`}
                  >
                    <span className="w-8 text-center text-xl">{MEDALS[t.rank] ?? `${t.rank + 1}.`}</span>
                    <span className={`flex-1 truncate text-base font-bold ${cls.text}`}>{t.name}</span>
                    <span className="text-xs font-semibold text-muted">{ordinal(t.rank)}</span>
                    <span className="min-w-[4.5rem] text-right text-2xl font-black tabular-nums text-text">{t.score}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Music + Stop All */}
        <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
          <section className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <MusicIcon size={22} />
              </span>
              <div className="min-w-0 sm:max-w-xs">
                <div className="truncate text-sm font-bold text-text">{music.currentTrack?.name || 'Tidak ada lagu'}</div>
                <div className="text-xs text-muted">
                  {music.playing ? 'Sedang diputar' : music.tracks.length ? `${music.tracks.length} lagu di playlist` : 'Playlist kosong'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={music.prev} className="ctrl-btn" title="Previous">
                <SkipBack size={20} />
              </button>
              <button
                type="button"
                onClick={music.playing ? music.pause : music.resume}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500 text-white shadow-lg shadow-violet-500/30 transition hover:bg-violet-400 active:scale-95"
                title={music.playing ? 'Pause' : 'Play'}
              >
                {music.playing ? <Pause size={22} /> : <Play size={22} />}
              </button>
              <button type="button" onClick={music.next} className="ctrl-btn" title="Next">
                <SkipForward size={20} />
              </button>
              <button type="button" onClick={music.stop} className="ctrl-btn" title="Stop">
                <Square size={18} />
              </button>
              <span className="mx-1 h-6 w-px bg-border" />
              <button
                type="button"
                onClick={music.toggleShuffle}
                className={`ctrl-btn ${music.shuffle ? 'text-accent-text ring-1 ring-accent/40' : ''}`}
                title="Shuffle"
              >
                <Shuffle size={18} />
              </button>
              <button
                type="button"
                onClick={music.cycleRepeat}
                className={`ctrl-btn ${music.repeat !== 'off' ? 'text-accent-text ring-1 ring-accent/40' : ''}`}
                title={`Repeat: ${music.repeat}`}
              >
                {music.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={stopAll}
            className="flex min-h-[5rem] items-center justify-center gap-3 rounded-2xl border-2 border-danger/50 bg-danger/15 px-6 text-lg font-black uppercase tracking-wide text-danger shadow-[0_0_30px_-8px_rgba(244,63,94,0.5)] transition hover:bg-danger/25 active:scale-95"
          >
            <Ban size={26} />
            Stop All
            <span className="kbd">Esc</span>
          </button>
        </div>
      </div>
    </div>
  );
}
