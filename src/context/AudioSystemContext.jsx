import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { engine } from '../services/audioEngine';
import { renderSynth } from '../services/synth';
import { dbGetAll, dbSet, dbDelete } from '../services/db';
import { DEFAULT_SOUNDS, QUICK_SOUND_IDS } from '../data/sounds';
import { loadJSON, saveJSON } from '../utils/storage';
import { withBase, uid } from '../utils/format';
import { useSettings } from './SettingsContext';
import { useHistory } from './HistoryContext';

const FAV_KEY = 'fgsb.favorites';

const AudioSystemContext = createContext(null);

export function AudioSystemProvider({ children }) {
  const { settings } = useSettings();
  const { log } = useHistory();

  const [ready, setReady] = useState(false);
  const [customSounds, setCustomSounds] = useState([]);
  const [playingIds, setPlayingIds] = useState([]);
  const [favorites, setFavorites] = useState(() => new Set(loadJSON(FAV_KEY, [])));

  const blobsRef = useRef(new Map()); // id -> Blob (sound custom)
  const soundsRef = useRef([]);
  const settingsRef = useRef(settings);
  const activeBySound = useRef(new Map()); // id -> Set<AudioBufferSourceNode>
  const stopEpochRef = useRef(0); // guard race play() vs Stop All

  const sounds = useMemo(
    () => [
      ...DEFAULT_SOUNDS.map((s) => ({ ...s, builtin: true })),
      ...customSounds.map((s) => ({ ...s, builtin: false })),
    ],
    [customSounds]
  );

  const soundsWithFav = useMemo(
    () => sounds.map((s) => ({ ...s, favorite: favorites.has(s.id) })),
    [sounds, favorites]
  );

  useEffect(() => {
    soundsRef.current = sounds;
  }, [sounds]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Terapkan volume/mute dari settings ke engine kapan pun berubah
  useEffect(() => {
    engine.setVolumes(settings.volumes, settings.mutes);
  }, [settings.volumes, settings.mutes, ready]);

  // Muat sound custom dari IndexedDB saat startup
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const records = await dbGetAll('sounds');
        if (cancelled || !Array.isArray(records)) return;
        const metas = [];
        for (const rec of records) {
          if (!rec || !rec.id) continue;
          if (rec.blob) blobsRef.current.set(rec.id, rec.blob);
          metas.push({
            id: rec.id,
            name: rec.name || 'Custom Sound',
            emoji: rec.emoji || '🎵',
            category: rec.category || 'custom',
            color: rec.color,
            createdAt: rec.createdAt,
          });
        }
        setCustomSounds(metas);
      } catch (err) {
        console.warn('[audio] Gagal memuat sound custom dari IndexedDB:', err);
        toast.error('Gagal memuat audio custom dari IndexedDB');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistFavorites = useCallback((next) => {
    saveJSON(FAV_KEY, Array.from(next));
  }, []);

  const loadBuffer = useCallback(async (sound) => {
    const cached = engine.getCached(sound.id);
    if (cached) return cached;
    const inflight = engine.getInflight(sound.id);
    if (inflight) return inflight;

    const promise = (async () => {
      // 1) File dari public/audio
      if (sound.file) {
        try {
          const res = await fetch(withBase(`audio/${sound.file}`));
          if (res.ok) {
            const buffer = await engine.decodeArrayBuffer(await res.arrayBuffer());
            engine.cacheBuffer(sound.id, buffer);
            return buffer;
          }
          console.warn(`[audio] File "${sound.file}" tidak ditemukan — memakai fallback sintesis`);
        } catch (err) {
          console.warn(`[audio] Gagal memuat "${sound.file}":`, err?.message);
        }
      }
      // 2) Blob sound custom (IndexedDB)
      const blob = blobsRef.current.get(sound.id);
      if (blob) {
        try {
          const buffer = await engine.decodeArrayBuffer(await blob.arrayBuffer());
          engine.cacheBuffer(sound.id, buffer);
          return buffer;
        } catch (err) {
          throw new Error(`Format audio tidak didukung browser (${blob.type || 'unknown'})`);
        }
      }
      // 3) Fallback sintesis
      if (sound.synth) {
        const rendered = renderSynth(sound.synth, engine.ctx.sampleRate);
        if (rendered) {
          const buffer = engine.bufferFromSynth(rendered);
          engine.cacheBuffer(sound.id, buffer);
          return buffer;
        }
      }
      throw new Error('Sumber audio tidak ditemukan');
    })();

    engine.trackLoad(sound.id, promise);
    return promise;
  }, []);

  const markStopped = useCallback((id, node) => {
    const set = activeBySound.current.get(id);
    if (set) {
      set.delete(node);
      if (set.size === 0) {
        activeBySound.current.delete(id);
        setPlayingIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev));
      }
    }
  }, []);

  /** Putar sound effect. Menekan lagi sound yang sama = restart dari awal. */
  const play = useCallback(
    async (id) => {
      if (!engine.ready) {
        toast.error('Sistem audio belum aktif — klik "Enable Audio" terlebih dahulu');
        return;
      }
      const sound = soundsRef.current.find((s) => s.id === id);
      if (!sound) return;
      const epoch = stopEpochRef.current;
      try {
        const buffer = await loadBuffer(sound);
        // Stop All ditekan selama buffer dimuat -> jangan mulai playback
        if (epoch !== stopEpochRef.current) return;
        // Hentikan instance sebelumnya dari sound yang sama (restart)
        const prevSet = activeBySound.current.get(id);
        if (prevSet) {
          Array.from(prevSet).forEach((n) => {
            try {
              n.stop();
            } catch {
              /* ignore */
            }
          });
        }
        const nodeSet = new Set();
        activeBySound.current.set(id, nodeSet);
        const node = engine.playBuffer(buffer, {
          onended: () => markStopped(id, node),
        });
        nodeSet.add(node);
        setPlayingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        log('sound', `"${sound.name}" dimainkan`);
      } catch (err) {
        console.warn('[audio] Gagal memutar:', err);
        toast.error(`Gagal memutar "${sound.name}" — ${err.message || 'audio tidak tersedia'}`);
      }
    },
    [loadBuffer, log, markStopped]
  );

  /** Stop semua sound effect (background music tidak terpengaruh). */
  const stopAll = useCallback(() => {
    stopEpochRef.current += 1;
    engine.stopAllSfx();
    setPlayingIds([]);
    activeBySound.current.clear();
    log('sound', 'Semua sound effect dihentikan (Stop All)');
  }, [log]);

  /** Inisialisasi AudioContext setelah gesture user (autoplay policy). */
  const unlock = useCallback(async () => {
    const ok = await engine.init();
    if (!ok) {
      toast.error('Gagal mengaktifkan Web Audio API di browser ini');
      return false;
    }
    engine.setVolumes(settingsRef.current.volumes, settingsRef.current.mutes);
    setReady(true);
    log('system', 'Sistem audio diaktifkan');
    // Preload quick sounds agar latensi minim (non-blocking)
    QUICK_SOUND_IDS.forEach((id) => {
      const sound = soundsRef.current.find((s) => s.id === id);
      if (sound) loadBuffer(sound).catch(() => {});
    });
    return true;
  }, [loadBuffer, log]);

  const toggleFavorite = useCallback(
    (id) => {
      setFavorites((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persistFavorites(next);
        return next;
      });
    },
    [persistFavorites]
  );

  /** Tambah sound custom (file disimpan ke IndexedDB). */
  const addCustomSound = useCallback(
    async ({ name, emoji, category, color, file }) => {
      if (!file) throw new Error('File audio wajib dipilih');
      if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(file.name)) {
        throw new Error('Format file tidak dikenali sebagai audio');
      }
      const id = uid('snd');
      try {
        await dbSet('sounds', id, {
          id,
          name: name || file.name.replace(/\.[^.]+$/, ''),
          emoji: emoji || '🎵',
          category: category || 'custom',
          color: color || null,
          blob: file,
          createdAt: Date.now(),
        });
        blobsRef.current.set(id, file);
        setCustomSounds((prev) => [
          ...prev,
          { id, name: name || file.name.replace(/\.[^.]+$/, ''), emoji: emoji || '🎵', category: category || 'custom', color: color || null, createdAt: Date.now() },
        ]);
        log('library', `Audio custom "${name || file.name}" ditambahkan`);
        return id;
      } catch (err) {
        console.error('[audio] Gagal menyimpan audio custom:', err);
        throw new Error('Gagal menyimpan ke IndexedDB — penyimpanan mungkin penuh');
      }
    },
    [log]
  );

  const updateCustomSound = useCallback(
    async (id, patch) => {
      try {
        const rec = await dbGetAll('sounds').then((all) => all.find((r) => r.id === id));
        if (!rec) throw new Error('Sound tidak ditemukan');
        const next = { ...rec, ...patch };
        await dbSet('sounds', id, next);
        setCustomSounds((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
        log('library', `Audio custom "${next.name}" diperbarui`);
      } catch (err) {
        console.error('[audio] Gagal memperbarui:', err);
        throw err instanceof Error ? err : new Error('Gagal memperbarui audio');
      }
    },
    [log]
  );

  const deleteCustomSound = useCallback(
    async (id) => {
      try {
        await dbDelete('sounds', id);
        blobsRef.current.delete(id);
        setCustomSounds((prev) => prev.filter((s) => s.id !== id));
        activeBySound.current.delete(id);
        setPlayingIds((prev) => prev.filter((x) => x !== id));
        log('library', 'Audio custom dihapus');
      } catch (err) {
        console.error('[audio] Gagal menghapus:', err);
        throw new Error('Gagal menghapus audio dari IndexedDB');
      }
    },
    [log]
  );

  const value = useMemo(
    () => ({
      ready,
      unlock,
      sounds: soundsWithFav,
      play,
      stopAll,
      playingIds,
      favorites,
      toggleFavorite,
      addCustomSound,
      updateCustomSound,
      deleteCustomSound,
    }),
    [ready, unlock, soundsWithFav, play, stopAll, playingIds, favorites, toggleFavorite, addCustomSound, updateCustomSound, deleteCustomSound]
  );

  return <AudioSystemContext.Provider value={value}>{children}</AudioSystemContext.Provider>;
}

export function useAudioSystem() {
  const ctx = useContext(AudioSystemContext);
  if (!ctx) throw new Error('useAudioSystem harus dipakai di dalam AudioSystemProvider');
  return ctx;
}
