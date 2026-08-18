/* ---------------------------------------------------------------------------
   AudioEngine — inti sistem audio dua channel.
   - Sound Effect Channel : Web Audio API (AudioBufferSourceNode) via sfxGain
   - Background Music      : HTMLAudioElement (terpisah, tidak saling ganggu)
   - Master / SFX / Music volume + mute dikelola di satu tempat
--------------------------------------------------------------------------- */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.buffers = new Map(); // id -> AudioBuffer
    this.inflight = new Map(); // id -> Promise<AudioBuffer>
    this.activeSources = new Set();

    this.volumes = { master: 0.9, sfx: 0.9, music: 0.7 };
    this.mutes = { master: false, sfx: false, music: false };

    this.musicEl = typeof Audio !== 'undefined' ? new Audio() : null;
    if (this.musicEl) {
      this.musicEl.preload = 'auto';
      this.applyVolumes();
    }
  }

  /** Inisialisasi AudioContext — wajib dipanggil setelah gesture user. */
  async init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (err) {
          console.warn('[audio] resume gagal:', err);
        }
      }
      return this.ctx.state === 'running';
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('Web Audio API tidak didukung browser ini');
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return this.ctx.state === 'running';
    } catch (err) {
      console.error('[audio] Gagal inisialisasi AudioContext:', err);
      this.ctx = null;
      return false;
    }
  }

  get ready() {
    return !!this.ctx;
  }

  setVolumes(volumes = {}, mutes = {}) {
    Object.assign(this.volumes, volumes);
    Object.assign(this.mutes, mutes);
    this.applyVolumes();
  }

  applyVolumes() {
    if (this.ctx) {
      const master = this.mutes.master ? 0 : this.volumes.master;
      const sfx = this.mutes.sfx ? 0 : this.volumes.sfx;
      this.masterGain.gain.setTargetAtTime(master, this.ctx.currentTime, 0.01);
      this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.01);
    }
    if (this.musicEl) {
      const master = this.mutes.master ? 0 : this.volumes.master;
      const music = this.mutes.music ? 0 : this.volumes.music;
      this.musicEl.volume = Math.min(1, Math.max(0, master * music));
    }
  }

  /* ------------------------------ SFX ---------------------------------- */

  cacheBuffer(id, buffer) {
    this.buffers.set(id, buffer);
  }

  getCached(id) {
    return this.buffers.get(id) || null;
  }

  trackLoad(id, promise) {
    this.inflight.set(id, promise);
    promise.finally(() => this.inflight.delete(id));
  }

  getInflight(id) {
    return this.inflight.get(id) || null;
  }

  async decodeArrayBuffer(arrayBuffer) {
    if (!this.ctx) throw new Error('AudioContext belum aktif');
    return this.ctx.decodeAudioData(arrayBuffer);
  }

  bufferFromSynth(result) {
    if (!this.ctx) throw new Error('AudioContext belum aktif');
    const buf = this.ctx.createBuffer(2, result.l.length, result.sr);
    buf.copyToChannel(result.l, 0);
    buf.copyToChannel(result.r, 1);
    return buf;
  }

  /** Mainkan AudioBuffer pada SFX channel. Return source node. */
  playBuffer(buffer, { gain = 1, onended } = {}) {
    if (!this.ctx) throw new Error('AudioContext belum aktif');
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(this.sfxGain);
    this.activeSources.add(src);
    src.onended = () => {
      this.activeSources.delete(src);
      if (onended) onended();
    };
    src.start();
    return src;
  }

  /** Hentikan seluruh sound effect (background music tetap berjalan). */
  stopAllSfx() {
    Array.from(this.activeSources).forEach((s) => {
      try {
        s.stop();
      } catch {
        /* ignore */
      }
    });
  }

  /* ---------------------------- Music ---------------------------------- */

  musicPlay() {
    if (!this.musicEl) return Promise.resolve();
    return this.musicEl.play();
  }

  musicPause() {
    if (this.musicEl) this.musicEl.pause();
  }

  musicStop() {
    if (!this.musicEl) return;
    this.musicEl.pause();
    this.musicEl.currentTime = 0;
    this.musicEl.removeAttribute('src');
    this.musicEl.load();
  }

  musicSeek(t) {
    if (this.musicEl && Number.isFinite(t)) {
      try {
        this.musicEl.currentTime = t;
      } catch {
        /* ignore */
      }
    }
  }

  musicSetSrc(url) {
    if (this.musicEl) this.musicEl.src = url;
  }

  musicSetLoop(loop) {
    if (this.musicEl) this.musicEl.loop = !!loop;
  }
}

/** Singleton engine — satu AudioContext untuk seluruh aplikasi. */
export const engine = new AudioEngine();
