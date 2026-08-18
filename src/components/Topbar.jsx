import { useLocation } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen, Zap, Maximize2, Minimize2, Sun, Moon, Headphones } from 'lucide-react';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useSettings } from '../context/SettingsContext';
import { useUI } from '../context/UIContext';
import VolumeControl from './VolumeControl';

const TITLES = {
  '/': 'Dashboard',
  '/soundboard': 'Soundboard',
  '/music': 'Background Music',
  '/scoreboard': 'Quiz / Scoreboard',
  '/timer': 'Countdown Timer',
  '/library': 'Audio Library',
  '/history': 'Activity History',
  '/settings': 'Settings',
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { ready, unlock } = useAudioSystem();
  const { settings, update } = useSettings();
  const { sidebarCollapsed, setSidebarCollapsed, setSidebarOpenMobile, setEventMode, isFullscreen, toggleFullscreen } = useUI();

  const title = TITLES[pathname] || 'Fun Game Soundboard';

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-bg-soft px-3 sm:px-4">
      <button
        type="button"
        onClick={() => setSidebarOpenMobile(true)}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text md:hidden"
        title="Buka menu"
      >
        <Menu size={18} />
      </button>
      <button
        type="button"
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text md:flex"
        title={sidebarCollapsed ? 'Buka sidebar' : 'Ciutkan sidebar'}
      >
        {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      <h1 className="ml-1 truncate text-base font-bold text-text sm:text-lg">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        {/* Status audio */}
        {ready ? (
          <span className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1.5 text-xs font-bold text-success sm:flex">
            <span className="h-2 w-2 rounded-full bg-success" />
            Audio Aktif
          </span>
        ) : (
          <button
            type="button"
            onClick={() => unlock()}
            className="flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-3 py-1.5 text-xs font-bold text-warning transition hover:bg-warning/20 active:scale-95"
            title="Aktifkan Web Audio API (wajib setelah gesture user)"
          >
            <Headphones size={14} />
            Enable Audio
          </button>
        )}

        {/* Master volume (desktop) */}
        <div className="hidden w-48 lg:block">
          <VolumeControl
            value={settings.volumes.master}
            muted={settings.mutes.master}
            onChange={(v) => update({ volumes: { ...settings.volumes, master: v } })}
            onToggleMute={() => update({ mutes: { ...settings.mutes, master: !settings.mutes.master } })}
            compact
          />
        </div>

        <button
          type="button"
          onClick={() => update({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text"
          title={settings.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
        >
          {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted transition hover:text-text sm:flex"
          title={isFullscreen ? 'Keluar fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>

        <button
          type="button"
          onClick={() => setEventMode(true)}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-90 active:scale-95"
          title="Mode presentasi acara (kontrol besar + fullscreen)"
        >
          <Zap size={15} />
          <span className="hidden sm:inline">Event Mode</span>
        </button>
      </div>
    </header>
  );
}
