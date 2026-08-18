import { Link } from 'react-router-dom';
import {
  Headphones,
  Zap,
  Ban,
  Play,
  Pause,
  RotateCcw,
  Music as MusicIcon,
  Trophy,
  Timer as TimerIcon,
  Activity,
  Keyboard,
  Sparkles,
  Volume2,
  ChevronRight,
} from 'lucide-react';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useScoreboard } from '../context/ScoreboardContext';
import { useMusic } from '../context/MusicContext';
import { useTimer } from '../context/TimerContext';
import { useHistory } from '../context/HistoryContext';
import { useSettings } from '../context/SettingsContext';
import { useUI } from '../context/UIContext';
import QuickSounds from '../components/QuickSounds';
import SectionCard, { StatCard } from '../components/SectionCard';
import HistoryList from '../components/HistoryList';
import TimerDisplay from '../components/TimerDisplay';
import { formatDuration, ordinal } from '../utils/format';
import { colorClasses } from '../data/sounds';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Dashboard() {
  const { ready, unlock, sounds, stopAll } = useAudioSystem();
  const { ranking } = useScoreboard();
  const music = useMusic();
  const timer = useTimer();
  const { entries } = useHistory();
  const { settings } = useSettings();
  const { setEventMode } = useUI();

  const customCount = sounds.filter((s) => !s.builtin).length;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Hero / status audio */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-indigo-500/10 via-surface to-fuchsia-500/10 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-black tracking-tight text-text sm:text-2xl">
              Selamat datang, Operator! 🎪
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              Control panel untuk fun game, cerdas cermat, quiz, dan acara hiburan. Mainkan sound effect, musik latar,
              skor, dan timer — semuanya real-time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!ready ? (
              <button
                type="button"
                onClick={() => unlock()}
                className="flex items-center gap-2 rounded-xl bg-warning px-4 py-2.5 text-sm font-bold text-black transition hover:brightness-110 active:scale-95"
              >
                <Headphones size={17} />
                Enable Audio System
              </button>
            ) : (
              <span className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-sm font-bold text-success">
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
                Sistem Audio Aktif
              </span>
            )}
            <button
              type="button"
              onClick={() => setEventMode(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-90 active:scale-95"
            >
              <Zap size={17} />
              Start Event Mode
            </button>
            <button
              type="button"
              onClick={stopAll}
              className="flex items-center gap-2 rounded-xl border border-danger/50 bg-danger/10 px-4 py-2.5 text-sm font-bold text-danger transition hover:bg-danger/20 active:scale-95"
            >
              <Ban size={16} />
              Stop All
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard icon={Volume2} label="Total Sound" value={sounds.length} />
          <StatCard icon={Sparkles} label="Audio Custom" value={customCount} accent="text-fuchsia-400" />
          <StatCard icon={Trophy} label="Tim Aktif" value={ranking.length} accent="text-amber-400" />
          <StatCard icon={Activity} label="Aktivitas Tercatat" value={entries.length} accent="text-sky-400" />
        </div>
      </section>

      {/* Quick sounds */}
      <SectionCard
        title="Quick Sounds — satu klik langsung bunyi"
        icon={Zap}
        actions={
          <Link to="/soundboard" className="flex items-center gap-1 text-xs font-bold text-accent-text hover:underline">
            Semua Sound <ChevronRight size={13} />
          </Link>
        }
      >
        <QuickSounds size="lg" />
        <p className="mt-3 text-center text-xs text-muted">
          Tips: gunakan keyboard <span className="kbd">1</span>–<span className="kbd">0</span> untuk memutar quick sounds
          &nbsp;·&nbsp; <span className="kbd">Space</span> timer &nbsp;·&nbsp; <span className="kbd">Esc</span> stop all
        </p>
      </SectionCard>

      {/* Mini panels */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Timer */}
        <SectionCard
          title="Timer"
          icon={TimerIcon}
          actions={
            <Link to="/timer" className="flex items-center gap-1 text-xs font-bold text-accent-text hover:underline">
              Buka <ChevronRight size={13} />
            </Link>
          }
          bodyClassName="flex flex-col items-center gap-3"
        >
          <TimerDisplay remaining={timer.remaining} status={timer.status} size="md" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={timer.toggle}
              className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white transition hover:bg-accent/90 active:scale-95"
            >
              {timer.status === 'running' ? <Pause size={15} /> : <Play size={15} />}
              {timer.status === 'running' ? 'Pause' : timer.status === 'paused' ? 'Resume' : 'Start'}
            </button>
            <button
              type="button"
              onClick={timer.reset}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text active:scale-95"
              title="Reset timer"
            >
              <RotateCcw size={15} />
            </button>
            <span className="kbd">Space</span>
          </div>
        </SectionCard>

        {/* Scoreboard */}
        <SectionCard
          title="Scoreboard"
          icon={Trophy}
          actions={
            <Link to="/scoreboard" className="flex items-center gap-1 text-xs font-bold text-accent-text hover:underline">
              Kelola <ChevronRight size={13} />
            </Link>
          }
        >
          <div className="space-y-2">
            {ranking.slice(0, 4).map((t) => {
              const cls = colorClasses(t.color);
              return (
                <div key={t.id} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${cls.border} ${cls.bg}`}>
                  <span className="w-6 text-center text-base">{MEDALS[t.rank] ?? `${t.rank + 1}.`}</span>
                  <span className={`flex-1 truncate text-sm font-bold ${cls.text}`}>{t.name}</span>
                  <span className="text-[10px] text-muted">{ordinal(t.rank)}</span>
                  <span className="text-lg font-black tabular-nums text-text">{t.score}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Music */}
        <SectionCard
          title="Background Music"
          icon={MusicIcon}
          actions={
            <Link to="/music" className="flex items-center gap-1 text-xs font-bold text-accent-text hover:underline">
              Playlist <ChevronRight size={13} />
            </Link>
          }
          bodyClassName="flex flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <MusicIcon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-text">
                {music.currentTrack?.name || 'Belum ada lagu diputar'}
              </div>
              <div className="text-xs text-muted">
                {music.currentTrack
                  ? `${formatDuration(music.time)} / ${formatDuration(music.duration)} · ${music.tracks.length} lagu`
                  : `${music.tracks.length} lagu di playlist`}
              </div>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={music.duration || 0}
            step={0.5}
            value={music.time}
            onChange={(e) => music.seek(parseFloat(e.target.value))}
            disabled={!music.currentTrack}
            className="h-1.5 w-full cursor-pointer"
          />
          <div className="flex items-center justify-center gap-2">
            <button type="button" onClick={music.prev} className="ctrl-btn h-9! w-9!" title="Previous">
              ⏮
            </button>
            <button
              type="button"
              onClick={music.playing ? music.pause : music.resume}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500 text-white transition hover:bg-violet-400 active:scale-95"
              title={music.playing ? 'Pause' : 'Play'}
            >
              {music.playing ? <Pause size={19} /> : <Play size={19} />}
            </button>
            <button type="button" onClick={music.next} className="ctrl-btn h-9! w-9!" title="Next">
              ⏭
            </button>
          </div>
        </SectionCard>
      </div>

      {/* Activity + shortcuts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="Aktivitas Terakhir"
          icon={Activity}
          actions={
            <Link to="/history" className="flex items-center gap-1 text-xs font-bold text-accent-text hover:underline">
              Semua <ChevronRight size={13} />
            </Link>
          }
          bodyClassName="max-h-80 overflow-y-auto"
        >
          <HistoryList entries={entries.slice(0, 8)} />
        </SectionCard>

        <SectionCard title="Keyboard Shortcuts" icon={Keyboard}>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {Object.entries(settings.shortcuts).map(([soundId, key]) => {
              const sound = sounds.find((s) => s.id === soundId);
              if (!sound) return null;
              return (
                <div key={soundId} className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-1.5">
                  <span className="kbd">{key}</span>
                  <span className="truncate text-sm text-text">
                    {sound.emoji} {sound.name}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="kbd">Space</span>
              <span className="text-sm text-text">⏱ Pause/Resume Timer</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="kbd">Esc</span>
              <span className="text-sm text-text">🛑 Stop All Sounds</span>
            </div>
          </div>
          <Link
            to="/settings"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-accent-text hover:underline"
          >
            Ubah shortcut di Settings <ChevronRight size={13} />
          </Link>
        </SectionCard>
      </div>
    </div>
  );
}
