import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { loadJSON, saveJSON } from '../utils/storage';
import { uid, formatSigned } from '../utils/format';
import { useSettings } from './SettingsContext';
import { useAudioSystem } from './AudioSystemContext';
import { useHistory } from './HistoryContext';

const LS_TEAMS = 'fgsb.teams';
const LS_UNDO = 'fgsb.scoreUndo';
const MAX_UNDO = 40;
const MAX_TEAMS = 10;

const TEAM_COLORS = ['indigo', 'rose', 'amber', 'emerald', 'sky', 'fuchsia', 'orange', 'teal', 'violet', 'lime'];

function defaultTeams() {
  return [
    { id: 'team-a', name: 'Team A', score: 0, color: 'indigo' },
    { id: 'team-b', name: 'Team B', score: 0, color: 'rose' },
    { id: 'team-c', name: 'Team C', score: 0, color: 'amber' },
    { id: 'team-d', name: 'Team D', score: 0, color: 'emerald' },
  ];
}

const ScoreboardContext = createContext(null);

export function ScoreboardProvider({ children }) {
  const { settings } = useSettings();
  const { play } = useAudioSystem();
  const { log } = useHistory();

  const [teams, setTeamsState] = useState(() => {
    const stored = loadJSON(LS_TEAMS, null);
    return Array.isArray(stored) && stored.length ? stored : defaultTeams();
  });
  const [undoStack, setUndoStackState] = useState(() => {
    const stored = loadJSON(LS_UNDO, []);
    return Array.isArray(stored) ? stored.slice(-MAX_UNDO) : [];
  });
  const undoStackRef = useRef(undoStack);

  /** Update undo stack secara murni (tanpa side-effect di dalam updater). */
  const setUndoStack = useCallback((next) => {
    undoStackRef.current = next;
    setUndoStackState(next);
    saveJSON(LS_UNDO, next);
  }, []);

  const teamsRef = useRef(teams);
  const settingsRef = useRef(settings);
  const playRef = useRef(play);
  const logRef = useRef(log);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    playRef.current = play;
  }, [play]);
  useEffect(() => {
    logRef.current = log;
  }, [log]);

  /** Pembaruan sinkron: ref diperbarui langsung agar operasi beruntun aman. */
  const commitTeams = useCallback((next) => {
    teamsRef.current = next;
    setTeamsState(next);
    saveJSON(LS_TEAMS, next);
  }, []);

  const pushSnapshot = useCallback(() => {
    setUndoStack([...undoStackRef.current, JSON.stringify(teamsRef.current)].slice(-MAX_UNDO));
  }, [setUndoStack]);

  /** Tambah/skurang poin; poin positif -> sound correct, negatif -> wrong. */
  const addPoints = useCallback(
    (teamId, delta, { silent = false } = {}) => {
      const team = teamsRef.current.find((t) => t.id === teamId);
      if (!team || delta === 0) return;
      pushSnapshot();
      commitTeams(teamsRef.current.map((t) => (t.id === teamId ? { ...t, score: t.score + delta } : t)));
      logRef.current('score', `${team.name} ${formatSigned(delta)} (skor: ${team.score + delta})`);
      if (!silent && settingsRef.current.scoreSounds) {
        playRef.current(delta > 0 ? 'correct' : 'wrong');
      }
    },
    [commitTeams, pushSnapshot]
  );

  const undo = useCallback(() => {
    const stack = undoStackRef.current;
    if (!stack.length) {
      toast.error('Tidak ada aksi yang bisa di-undo');
      return false;
    }
    try {
      const restored = JSON.parse(stack[stack.length - 1]);
      teamsRef.current = restored;
      setTeamsState(restored);
      saveJSON(LS_TEAMS, restored);
      setUndoStack(stack.slice(0, -1));
      logRef.current('score', 'Aksi skor terakhir dibatalkan (Undo)');
      toast.success('Undo berhasil — skor dikembalikan');
      return true;
    } catch (err) {
      console.warn('[score] Gagal undo:', err);
      toast.error('Gagal melakukan undo');
      return false;
    }
  }, [setUndoStack]);

  const resetScores = useCallback(() => {
    pushSnapshot();
    commitTeams(teamsRef.current.map((t) => ({ ...t, score: 0 })));
    logRef.current('score', 'Semua skor direset ke 0');
    toast.success('Semua skor direset');
  }, [commitTeams, pushSnapshot]);

  const renameTeam = useCallback(
    (teamId, name) => {
      const clean = String(name || '').trim().slice(0, 24);
      if (!clean) return;
      commitTeams(teamsRef.current.map((t) => (t.id === teamId ? { ...t, name: clean } : t)));
    },
    [commitTeams]
  );

  const addTeam = useCallback(() => {
    if (teamsRef.current.length >= MAX_TEAMS) {
      toast.error(`Maksimal ${MAX_TEAMS} tim`);
      return;
    }
    pushSnapshot();
    const letter = String.fromCharCode(65 + teamsRef.current.length);
    const team = {
      id: uid('team'),
      name: `Team ${letter}`,
      score: 0,
      color: TEAM_COLORS[teamsRef.current.length % TEAM_COLORS.length],
    };
    commitTeams([...teamsRef.current, team]);
    logRef.current('score', `Tim "${team.name}" ditambahkan`);
  }, [commitTeams, pushSnapshot]);

  const removeTeam = useCallback(
    (teamId) => {
      const team = teamsRef.current.find((t) => t.id === teamId);
      if (!team) return;
      pushSnapshot();
      commitTeams(teamsRef.current.filter((t) => t.id !== teamId));
      logRef.current('score', `Tim "${team.name}" dihapus`);
    },
    [commitTeams, pushSnapshot]
  );

  const ranking = useMemo(() => {
    const sorted = [...teams].sort((a, b) => b.score - a.score);
    return sorted.map((t, i) => ({
      ...t,
      rank: i > 0 && sorted[i - 1].score === t.score ? sorted.findIndex((x) => x.score === t.score) : i,
    }));
  }, [teams]);

  const value = useMemo(
    () => ({
      teams,
      ranking,
      canUndo: undoStack.length > 0,
      addPoints,
      undo,
      resetScores,
      renameTeam,
      addTeam,
      removeTeam,
    }),
    [teams, ranking, undoStack.length, addPoints, undo, resetScores, renameTeam, addTeam, removeTeam]
  );

  return <ScoreboardContext.Provider value={value}>{children}</ScoreboardContext.Provider>;
}

export function useScoreboard() {
  const ctx = useContext(ScoreboardContext);
  if (!ctx) throw new Error('useScoreboard harus dipakai di dalam ScoreboardProvider');
  return ctx;
}
