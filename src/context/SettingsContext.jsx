import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';
import { DEFAULT_SHORTCUTS } from '../data/sounds';

const STORAGE_KEY = 'fgsb.settings';

export const DEFAULT_SETTINGS = {
  volumes: { master: 0.9, sfx: 0.9, music: 0.7 },
  mutes: { master: false, sfx: false, music: false },
  defaultTimer: 30,
  countdownSound: true,
  autoPlayNext: true,
  musicShuffle: false,
  musicRepeat: 'all', // off | all | one
  theme: 'dark', // dark | light
  shortcuts: { ...DEFAULT_SHORTCUTS }, // soundId -> key
  pointValues: [10, 20, 50, 100],
  scoreSounds: true,
};

function deepMerge(base, override) {
  const out = { ...base };
  if (!override || typeof override !== 'object') return out;
  for (const [k, v] of Object.entries(override)) {
    if (v == null) continue;
    // `shortcuts` adalah map soundId -> key. Penghapusan key harus ikut
    // tersimpan, jadi diganti seluruhnya (bukan digabung dengan default).
    if (k === 'shortcuts' && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = { ...v };
    } else if (
      typeof v === 'object' &&
      !Array.isArray(v) &&
      base[k] &&
      typeof base[k] === 'object' &&
      !Array.isArray(base[k])
    ) {
      out[k] = deepMerge(base[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => deepMerge(DEFAULT_SETTINGS, loadJSON(STORAGE_KEY, {})));

  useEffect(() => {
    saveJSON(STORAGE_KEY, settings);
  }, [settings]);

  // Terapkan tema ke <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [settings.theme]);

  const update = useCallback((partial) => {
    setSettings((prev) => deepMerge(prev, partial));
  }, []);

  const setVolume = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, volumes: { ...prev.volumes, [key]: value } }));
  }, []);

  const toggleMute = useCallback((key) => {
    setSettings((prev) => ({ ...prev, mutes: { ...prev.mutes, [key]: !prev.mutes[key] } }));
  }, []);

  /** Assign key ke sound; key yang sama di sound lain otomatis dilepas. */
  const setShortcut = useCallback((soundId, key) => {
    setSettings((prev) => {
      const next = { ...prev.shortcuts };
      for (const [sid, k] of Object.entries(next)) {
        if (key && k === key) delete next[sid];
      }
      if (key) next[soundId] = key;
      else delete next[soundId];
      return { ...prev, shortcuts: next };
    });
  }, []);

  const resetShortcuts = useCallback(() => {
    setSettings((prev) => ({ ...prev, shortcuts: { ...DEFAULT_SHORTCUTS } }));
  }, []);

  const setPointValues = useCallback((values) => {
    const clean = (Array.isArray(values) ? values : [])
      .map((v) => parseInt(v, 10))
      .filter((v) => Number.isFinite(v) && v > 0)
      .slice(0, 6);
    setSettings((prev) => ({ ...prev, pointValues: clean }));
  }, []);

  const resetSettings = useCallback(() => {
    const defaults = { ...DEFAULT_SETTINGS, shortcuts: { ...DEFAULT_SHORTCUTS } };
    // Simpan sinkron: Settings me-reload halaman segera setelah reset,
    // auto-save via effect bisa kalah race dengan window.location.reload().
    saveJSON(STORAGE_KEY, defaults);
    setSettings(defaults);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      update,
      setVolume,
      toggleMute,
      setShortcut,
      resetShortcuts,
      setPointValues,
      resetSettings,
    }),
    [settings, update, setVolume, toggleMute, setShortcut, resetShortcuts, setPointValues, resetSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings harus dipakai di dalam SettingsProvider');
  return ctx;
}
