import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';
import { uid } from '../utils/format';

const STORAGE_KEY = 'fgsb.history';
const MAX_ENTRIES = 300;

const HistoryContext = createContext(null);

export const HISTORY_TYPES = {
  sound: 'Sound Effect',
  music: 'Musik',
  score: 'Skor',
  timer: 'Timer',
  system: 'Sistem',
  library: 'Audio Library',
  settings: 'Settings',
};

export function HistoryProvider({ children }) {
  const [entries, setEntries] = useState(() => {
    const stored = loadJSON(STORAGE_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  useEffect(() => {
    saveJSON(STORAGE_KEY, entries);
  }, [entries]);

  const log = useCallback((type, message) => {
    if (!type || !message) return;
    setEntries((prev) => [{ id: uid('h'), ts: Date.now(), type, message }, ...prev].slice(0, MAX_ENTRIES));
  }, []);

  const clearHistory = useCallback(() => {
    setEntries([]);
  }, []);

  const value = useMemo(() => ({ entries, log, clearHistory }), [entries, log, clearHistory]);

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory harus dipakai di dalam HistoryProvider');
  return ctx;
}
