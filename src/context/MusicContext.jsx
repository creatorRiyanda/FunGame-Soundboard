import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { engine } from '../services/audioEngine';
import { dbSet, dbDelete, dbClear, dbGet } from '../services/db';
import { loadJSON, saveJSON } from '../utils/storage';
import { withBase, uid } from '../utils/format';
import { useSettings } from './SettingsContext';
import { useHistory } from './HistoryContext';

const LS_KEY = 'fgsb.playlist';

const MusicContext = createContext(null);

function seedTracks() {
  return [{ id: 'demo-loop', name: 'Demo Loop (Bawaan)', src: withBase('audio/demo-loop.wav'), builtin: true }];
}

export function MusicProvider({ children }) {
  const { settings, update } = useSettings();
  const { log } = useHistory();

  const [tracks, setTracks] = useState(() => {
    const stored = loadJSON(LS_KEY, null);
    return Array.isArray(stored) ? stored : seedTracks();
  });
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const urlCache = useRef(new Map()); // id -> objectURL blob
  const tracksRef = useRef(tracks);
  const indexRef = useRef(index);
  const settingsRef = useRef(settings);

  useEffect(() => {
    tracksRef.current = tracks;
    saveJSON(LS_KEY, tracks.map(({ id, name, src, builtin }) => ({ id, name, src, builtin })));
  }, [tracks]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    settingsRef.current = settings;
    engine.musicSetLoop(settings.musicRepeat === 'one');
  }, [settings]);

  const getUrl = useCallback(async (track) => {
    if (track.src) return track.src;
    if (urlCache.current.has(track.id)) return urlCache.current.get(track.id);
    try {
      const rec = await dbGet('music', track.id);
      if (!rec || !rec.blob) return null;
      const url = URL.createObjectURL(rec.blob);
      urlCache.current.set(track.id, url);
      return url;
    } catch (err) {
      console.warn('[music] Gagal mengambil blob dari IndexedDB:', err);
      return null;
    }
  }, []);

  const playTrack = useCallback(
    async (i, { viaEnd = false } = {}) => {
      const list = tracksRef.current;
      const track = list[i];
      if (!track) return;
      const el = engine.musicEl;
      if (!el) return;

      // Lanjutkan track yang sama bila hanya dipause
      if (i === indexRef.current && el.src && el.paused && el.currentTime > 0) {
        try {
          await engine.musicPlay();
        } catch {
          toast.error('Browser memblokir autoplay — klik tombol play sekali lagi');
        }
        return;
      }

      const url = await getUrl(track);
      if (!url) {
        toast.error(`File musik "${track.name}" tidak ditemukan di penyimpanan`);
        return;
      }
      engine.musicSetSrc(url);
      engine.musicSetLoop(settingsRef.current.musicRepeat === 'one');
      try {
        await engine.musicPlay();
        setIndex(i);
      } catch (err) {
        console.warn('[music] play() ditolak:', err);
        toast.error('Browser memblokir autoplay — klik tombol play sekali lagi');
        return;
      }
      log('music', viaEnd ? `Otomatis lanjut ke "${track.name}"` : `Musik "${track.name}" diputar`);
    },
    [getUrl, log]
  );

  /** Handler 'ended' — disimpan di ref agar selalu membaca state terbaru. */
  const endedHandlerRef = useRef(() => {});
  endedHandlerRef.current = () => {
    const { musicShuffle, musicRepeat, autoPlayNext } = settingsRef.current;
    const list = tracksRef.current;
    const cur = indexRef.current;
    if (musicRepeat === 'one') return; // ditangani el.loop

    if (!autoPlayNext) {
      setPlaying(false);
      log('music', 'Track selesai (Auto Play Next nonaktif)');
      return;
    }
    let nextIdx;
    if (musicShuffle && list.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * list.length);
      } while (nextIdx === cur);
    } else {
      nextIdx = cur + 1;
    }
    if (nextIdx >= list.length) {
      if (musicRepeat === 'all') nextIdx = 0;
      else {
        setPlaying(false);
        log('music', 'Playlist selesai');
        return;
      }
    }
    playTrack(nextIdx, { viaEnd: true });
  };

  // Pasang listener ke elemen musik sekali saja
  useEffect(() => {
    const el = engine.musicEl;
    if (!el) return undefined;
    const onTime = () => setTime(el.currentTime || 0);
    const onMeta = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => endedHandlerRef.current();
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
    };
  }, []);

  const pause = useCallback(() => {
    engine.musicPause();
    log('music', 'Musik dijeda');
  }, [log]);

  const resume = useCallback(() => {
    const i = indexRef.current >= 0 ? indexRef.current : 0;
    playTrack(i);
  }, [playTrack]);

  const stop = useCallback(() => {
    engine.musicStop();
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setIndex(-1);
    log('music', 'Musik dihentikan');
  }, [log]);

  const next = useCallback(() => {
    const list = tracksRef.current;
    if (!list.length) return;
    const { musicShuffle } = settingsRef.current;
    const cur = indexRef.current;
    let n;
    if (musicShuffle && list.length > 1) {
      do {
        n = Math.floor(Math.random() * list.length);
      } while (n === cur);
    } else {
      n = (cur + 1) % list.length;
    }
    playTrack(n);
  }, [playTrack]);

  const prev = useCallback(() => {
    const list = tracksRef.current;
    if (!list.length) return;
    const cur = indexRef.current;
    playTrack((cur - 1 + list.length) % list.length);
  }, [playTrack]);

  const seek = useCallback((t) => {
    engine.musicSeek(t);
    setTime(t);
  }, []);

  const toggleShuffle = useCallback(() => {
    update({ musicShuffle: !settingsRef.current.musicShuffle });
  }, [update]);

  const cycleRepeat = useCallback(() => {
    const order = ['off', 'all', 'one'];
    const nextMode = order[(order.indexOf(settingsRef.current.musicRepeat) + 1) % order.length];
    update({ musicRepeat: nextMode });
  }, [update]);

  const setAutoPlayNext = useCallback(
    (value) => {
      update({ autoPlayNext: value });
    },
    [update]
  );

  /** Tambah file musik ke playlist (blob disimpan di IndexedDB). */
  const addFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []).filter(
        (f) => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name)
      );
      if (!files.length) {
        toast.error('Tidak ada file audio yang valid (MP3/WAV/OGG/dll)');
        return 0;
      }
      let added = 0;
      for (const file of files) {
        const id = uid('mus');
        const name = file.name.replace(/\.[^.]+$/, '');
        try {
          await dbSet('music', id, { id, name, blob: file, createdAt: Date.now() });
          setTracks((prev) => [...prev, { id, name }]);
          added += 1;
        } catch (err) {
          console.error('[music] Gagal menyimpan file:', err);
          toast.error(`Gagal menyimpan "${name}" — penyimpanan mungkin penuh`);
        }
      }
      if (added > 0) {
        toast.success(`${added} lagu ditambahkan ke playlist`);
        log('music', `${added} lagu ditambahkan ke playlist`);
      }
      return added;
    },
    [log]
  );

  const removeTrack = useCallback(
    async (id) => {
      const list = tracksRef.current;
      const idx = list.findIndex((t) => t.id === id);
      if (idx === -1) return;
      const wasCurrent = idx === indexRef.current;
      const url = urlCache.current.get(id);
      if (url) {
        URL.revokeObjectURL(url);
        urlCache.current.delete(id);
      }
      try {
        await dbDelete('music', id);
      } catch (err) {
        console.warn('[music] Gagal menghapus blob:', err);
      }
      const nextList = list.filter((t) => t.id !== id);
      setTracks(nextList);
      if (wasCurrent) {
        engine.musicStop();
        setPlaying(false);
        setIndex(-1);
        if (nextList.length) {
          playTrack(Math.min(idx, nextList.length - 1));
        }
      } else if (idx < indexRef.current) {
        setIndex((i) => i - 1);
      }
      toast.success('Lagu dihapus dari playlist');
      log('music', `Lagu "${list[idx].name}" dihapus dari playlist`);
    },
    [playTrack, log]
  );

  const clearPlaylist = useCallback(async () => {
    engine.musicStop();
    setPlaying(false);
    setIndex(-1);
    urlCache.current.forEach((url) => URL.revokeObjectURL(url));
    urlCache.current.clear();
    try {
      await dbClear('music');
    } catch (err) {
      console.warn('[music] Gagal membersihkan IndexedDB:', err);
    }
    setTracks([]);
    toast.success('Playlist dikosongkan');
    log('music', 'Playlist dikosongkan');
  }, [log]);

  const currentTrack = index >= 0 ? tracks[index] || null : null;

  const value = useMemo(
    () => ({
      tracks,
      index,
      currentTrack,
      playing,
      time,
      duration,
      shuffle: settings.musicShuffle,
      repeat: settings.musicRepeat,
      autoPlayNext: settings.autoPlayNext,
      playTrack,
      pause,
      resume,
      stop,
      next,
      prev,
      seek,
      toggleShuffle,
      cycleRepeat,
      setAutoPlayNext,
      addFiles,
      removeTrack,
      clearPlaylist,
    }),
    [
      tracks,
      index,
      currentTrack,
      playing,
      time,
      duration,
      settings.musicShuffle,
      settings.musicRepeat,
      settings.autoPlayNext,
      playTrack,
      pause,
      resume,
      stop,
      next,
      prev,
      seek,
      toggleShuffle,
      cycleRepeat,
      setAutoPlayNext,
      addFiles,
      removeTrack,
      clearPlaylist,
    ]
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic harus dipakai di dalam MusicProvider');
  return ctx;
}
