import { useEffect } from 'react';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useTimer } from '../context/TimerContext';
import { useSettings } from '../context/SettingsContext';
import { useUI } from '../context/UIContext';

/**
 * Global keyboard shortcut system.
 * - Space  : Start/Pause/Resume timer
 * - Escape : Stop All sound (+ keluar Event Mode)
 * - 0-9/dll: putar sound sesuai mapping di Settings
 * Shortcut tidak aktif saat user sedang mengetik di input/textarea/select.
 */
export function useKeyboardShortcuts() {
  const { play, stopAll } = useAudioSystem();
  const { toggle: toggleTimer } = useTimer();
  const { settings } = useSettings();
  const { eventMode, setEventMode } = useUI();

  useEffect(() => {
    const keyToSound = {};
    Object.entries(settings.shortcuts || {}).forEach(([soundId, key]) => {
      if (key) keyToSound[String(key).toLowerCase()] = soundId;
    });

    const handler = (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
        return;
      }
      if (e.key === 'Escape') {
        stopAll();
        if (eventMode) setEventMode(false);
        return;
      }
      const soundId = keyToSound[e.key.toLowerCase()];
      if (soundId) {
        e.preventDefault();
        play(soundId);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [play, stopAll, toggleTimer, settings.shortcuts, eventMode, setEventMode]);
}

export default useKeyboardShortcuts;
