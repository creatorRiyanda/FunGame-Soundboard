import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { clamp } from '../utils/format';
import { useSettings } from './SettingsContext';
import { useAudioSystem } from './AudioSystemContext';
import { useHistory } from './HistoryContext';

/**
 * Countdown timer berbasis timestamp (bukan increment) agar akurat dan
 * stabil terhadap re-render React. Interval disimpan di ref.
 */
const TimerContext = createContext(null);

export function TimerProvider({ children }) {
  const { settings } = useSettings();
  const { play } = useAudioSystem();
  const { log } = useHistory();

  const [duration, setDurationState] = useState(() => clamp(settings.defaultTimer || 30, 1, 3600));
  const [remaining, setRemaining] = useState(() => clamp(settings.defaultTimer || 30, 1, 3600));
  const [status, setStatus] = useState('idle'); // idle | running | paused | finished

  const endAtRef = useRef(0);
  const intervalRef = useRef(null);
  const lastBeepRef = useRef(-1);
  const remainingRef = useRef(remaining);
  const durationRef = useRef(duration);
  const statusRef = useRef(status);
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
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const setRemainingSafe = (v) => {
    remainingRef.current = v;
    setRemaining(v);
  };

  const clearInterval = () => {
    if (intervalRef.current != null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const tickRef = useRef(() => {});
  tickRef.current = () => {
    const rem = Math.max(0, (endAtRef.current - Date.now()) / 1000);
    setRemainingSafe(rem);

    // Beep pada 5 detik terakhir
    if (rem > 0.001 && rem <= 5.05) {
      const sec = Math.ceil(rem);
      if (settingsRef.current.countdownSound && sec <= 5 && sec !== lastBeepRef.current) {
        lastBeepRef.current = sec;
        playRef.current('countdown');
      }
    }

    if (rem <= 0) {
      clearInterval();
      setRemainingSafe(0);
      setStatus('finished');
      playRef.current('timeout');
      logRef.current('timer', 'Waktu habis — buzzer timeout berbunyi');
    }
  };

  // Bersihkan interval saat unmount
  useEffect(() => () => clearInterval(), []);

  const startInterval = () => {
    clearInterval();
    intervalRef.current = window.setInterval(() => tickRef.current(), 100);
  };

  const start = useCallback(() => {
    const s = statusRef.current;
    if (s === 'running') return;
    if (s === 'paused') {
      endAtRef.current = Date.now() + remainingRef.current * 1000;
      startInterval();
      setStatus('running');
      logRef.current('timer', 'Timer dilanjutkan');
      return;
    }
    // idle / finished -> mulai dari awal dengan durasi penuh
    setRemainingSafe(durationRef.current);
    endAtRef.current = Date.now() + durationRef.current * 1000;
    lastBeepRef.current = -1;
    startInterval();
    setStatus('running');
    logRef.current('timer', `Timer ${Math.round(durationRef.current)} detik dimulai`);
  }, []);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    const rem = Math.max(0, (endAtRef.current - Date.now()) / 1000);
    setRemainingSafe(rem);
    clearInterval();
    setStatus('paused');
    logRef.current('timer', 'Timer dijeda');
  }, []);

  const reset = useCallback(() => {
    clearInterval();
    setRemainingSafe(durationRef.current);
    lastBeepRef.current = -1;
    setStatus('idle');
    logRef.current('timer', 'Timer direset');
  }, []);

  const stopTimer = useCallback(() => {
    clearInterval();
    setRemainingSafe(durationRef.current);
    lastBeepRef.current = -1;
    setStatus('idle');
    logRef.current('timer', 'Timer dihentikan');
  }, []);

  const setDuration = useCallback((d) => {
    const v = clamp(Math.round(Number(d) || 0), 1, 3600);
    durationRef.current = v;
    setDurationState(v);
    if (statusRef.current === 'idle' || statusRef.current === 'finished') {
      setRemainingSafe(v);
    }
  }, []);

  // Sinkronkan default durasi dari Settings selama timer belum berjalan
  useEffect(() => {
    if (statusRef.current === 'idle') {
      setDuration(clamp(settings.defaultTimer || 30, 1, 3600));
    }
  }, [settings.defaultTimer, setDuration]);

  /** Dipakai shortcut Space: start/pause/resume/restart. */
  const toggle = useCallback(() => {
    const s = statusRef.current;
    if (s === 'running') pause();
    else start();
  }, [pause, start]);

  const value = useMemo(
    () => ({
      duration,
      remaining,
      status,
      setDuration,
      start,
      pause,
      reset,
      stopTimer,
      toggle,
    }),
    [duration, remaining, status, setDuration, start, pause, reset, stopTimer, toggle]
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer harus dipakai di dalam TimerProvider');
  return ctx;
}
