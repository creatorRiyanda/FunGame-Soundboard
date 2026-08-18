/* ---------------------------------------------------------------------------
   Synth engine — generator sound effect bebas lisensi murni JavaScript.
   Tidak memiliki dependensi DOM sehingga bisa dipakai:
     1. Runtime aplikasi (fallback bila file audio tidak ada)
     2. Script offline scripts/generate-audio.mjs (menulis WAV ke public/audio)
   Setiap generator mengembalikan { sr, l, r, duration } (Float32Array).
--------------------------------------------------------------------------- */

const TAU = Math.PI * 2;

/** PRNG deterministik agar hasil generate konsisten. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(sr, duration) {
  const n = Math.ceil(sr * duration);
  return { sr, n, l: new Float32Array(n), r: new Float32Array(n), duration };
}

/** Frekuensi dari nomor MIDI note. */
export function note(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Tulis satu nada ke canvas.
 * Opsi: f, f2 (glide ke frekuensi kedua), t0, d (detik), g (gain),
 * type (sine|tri|saw|square), att (attack), dec (decay rate),
 * cut (one-pole lowpass cutoff, 0 = off), pan (-1..1),
 * vib {depth, rate}, trem {depth, rate}
 */
function tone(c, o) {
  const sr = c.sr;
  const s0 = Math.max(0, Math.floor((o.t0 || 0) * sr));
  const s1 = Math.min(c.n, Math.ceil(((o.t0 || 0) + (o.d || 0.3)) * sr));
  const att = Math.max(1e-4, o.att ?? 0.005);
  const dec = o.dec ?? 4;
  let phase = 0;
  let lpY = 0;
  const cutA = o.cut ? 1 - Math.exp(-TAU * o.cut / sr) : 1;
  const theta = ((o.pan || 0) + 1) * (Math.PI / 4);
  const gl = Math.cos(theta);
  const gr = Math.sin(theta);
  const vib = o.vib || null;
  const trem = o.trem || null;
  for (let i = s0; i < s1; i++) {
    const t = (i - s0) / sr;
    const f = o.f2 == null ? o.f : o.f + ((o.f2 - o.f) * t) / (o.d || 0.3);
    phase += (TAU * f) / sr;
    if (vib) phase += (TAU * vib.depth * Math.sin(TAU * vib.rate * t)) / sr;
    const ph = phase % TAU;
    let v;
    switch (o.type) {
      case 'saw':
        v = 2 * (ph / TAU) - 1;
        break;
      case 'square':
        v = Math.sin(phase) >= 0 ? 1 : -1;
        break;
      case 'tri':
        v = 2 * Math.abs(2 * (ph / TAU) - 1) - 1;
        break;
      default:
        v = Math.sin(phase);
    }
    if (o.cut) {
      lpY += cutA * (v - lpY);
      v = lpY;
    }
    let env = Math.min(1, t / att) * Math.exp(-t * dec);
    if (o.sus) env = Math.min(1, t / att) * (t < (o.sus || 0) ? 1 : Math.exp(-(t - o.sus) * dec));
    if (trem) env *= 1 - trem.depth + trem.depth * Math.sin(TAU * trem.rate * t);
    const s = v * env * (o.g ?? 0.3);
    c.l[i] += s * gl;
    c.r[i] += s * gr;
  }
}

/**
 * Tulis noise ke canvas.
 * Opsi: cut (lowpass), cutLow (bila diisi: bandpass = lp(cut) - lp(cutLow)),
 * seed, sisanya seperti tone.
 */
function noise(c, o) {
  const sr = c.sr;
  const s0 = Math.max(0, Math.floor((o.t0 || 0) * sr));
  const s1 = Math.min(c.n, Math.ceil(((o.t0 || 0) + (o.d || 0.3)) * sr));
  const att = Math.max(1e-4, o.att ?? 0.003);
  const dec = o.dec ?? 6;
  const rnd = mulberry32((o.seed || 1) + Math.floor((o.t0 || 0) * 1000));
  const cutA = o.cut ? 1 - Math.exp(-TAU * o.cut / sr) : 1;
  const lowA = o.cutLow ? 1 - Math.exp(-TAU * o.cutLow / sr) : 0;
  let lpY = 0;
  let lowY = 0;
  const theta = ((o.pan || 0) + 1) * (Math.PI / 4);
  const gl = Math.cos(theta);
  const gr = Math.sin(theta);
  for (let i = s0; i < s1; i++) {
    const t = (i - s0) / sr;
    const x = rnd() * 2 - 1;
    if (o.cut) {
      lpY += cutA * (x - lpY);
    } else {
      lpY = x;
    }
    let v = lpY;
    if (o.cutLow) {
      lowY += lowA * (x - lowY);
      v = lpY - lowY;
    }
    const env = Math.min(1, t / att) * Math.exp(-t * dec);
    const s = v * env * (o.g ?? 0.3);
    c.l[i] += s * gl;
    c.r[i] += s * gr;
  }
}

/** Kalikan envelope global (attack/ramp/decay) pada seluruh canvas. */
function shape(c, { attack = 0.1, hold = 1e9, release = 0.4 } = {}) {
  for (let i = 0; i < c.n; i++) {
    const t = i / c.sr;
    let e = 1;
    if (t < attack) e = t / attack;
    else if (t > hold) e = Math.max(0, 1 - (t - hold) / release);
    c.l[i] *= e;
    c.r[i] *= e;
  }
}

/** Normalisasi peak agar aman (tanpa clipping). */
function normalize(c, peak = 0.92) {
  let max = 0;
  for (let i = 0; i < c.n; i++) {
    max = Math.max(max, Math.abs(c.l[i]), Math.abs(c.r[i]));
  }
  if (max > 1e-6) {
    const k = peak / max;
    for (let i = 0; i < c.n; i++) {
      c.l[i] *= k;
      c.r[i] *= k;
    }
  }
  return c;
}

/* ----------------------------- Generators ------------------------------ */

const G = {};

G.applause = (sr) => {
  const c = canvas(sr, 3.2);
  const rnd = mulberry32(77);
  // Ratusan clap: burst noise pendek dengan decay cepat
  for (let i = 0; i < 260; i++) {
    const t0 = 0.02 + Math.pow(rnd(), 0.75) * 2.5;
    const pan = rnd() * 1.6 - 0.8;
    noise(c, {
      t0,
      d: 0.02 + rnd() * 0.035,
      g: 0.05 + rnd() * 0.14,
      dec: 26 + rnd() * 20,
      cut: 3200 + rnd() * 2200,
      cutLow: 700,
      pan,
      seed: 1000 + i,
    });
  }
  // Dua peluit antusias
  for (let i = 0; i < 2; i++) {
    tone(c, {
      f: 1900 + i * 500,
      f2: 2100 + i * 500,
      t0: 0.5 + i * 0.7,
      d: 0.5,
      g: 0.05,
      type: 'sine',
      att: 0.08,
      dec: 2.5,
      vib: { depth: 30, rate: 7 },
      pan: i === 0 ? -0.6 : 0.6,
    });
  }
  shape(c, { attack: 0.18, hold: 2.1, release: 0.9 });
  return normalize(c);
};

G.correct = (sr) => {
  const c = canvas(sr, 0.9);
  const seq = [note(72), note(76), note(79), note(84)]; // C5 E5 G5 C6
  seq.forEach((f, i) => {
    const t0 = i * 0.09;
    tone(c, { f, t0, d: 0.35, g: 0.34, type: 'sine', att: 0.004, dec: 6 });
    tone(c, { f, t0, d: 0.35, g: 0.1, type: 'tri', att: 0.004, dec: 7 });
  });
  // kilau terakhir
  tone(c, { f: note(91), t0: 0.3, d: 0.3, g: 0.08, type: 'sine', att: 0.004, dec: 8, pan: 0.4 });
  return normalize(c);
};

G.wrong = (sr) => {
  const c = canvas(sr, 1.4);
  const seq = [
    [note(64), 0],
    [note(63), 0.32],
    [note(62), 0.64],
  ]; // E4 Eb4 D4
  seq.forEach(([f, t0]) => {
    tone(c, { f, t0, d: 0.42, g: 0.32, type: 'saw', att: 0.02, dec: 3.2, cut: 1100, vib: { depth: 4, rate: 6 } });
    tone(c, { f: f / 2, t0, d: 0.42, g: 0.12, type: 'tri', att: 0.02, dec: 3.5 });
  });
  return normalize(c);
};

G.buzzer = (sr) => {
  const c = canvas(sr, 1.3);
  tone(c, { f: 185, t0: 0, d: 1.1, g: 0.3, type: 'square', att: 0.004, dec: 0.9, sus: 0.85, cut: 2400 });
  tone(c, { f: 191, t0: 0, d: 1.1, g: 0.3, type: 'square', att: 0.004, dec: 0.9, sus: 0.85, cut: 2400 });
  tone(c, { f: 92, t0: 0, d: 1.1, g: 0.22, type: 'saw', att: 0.004, dec: 1.1, sus: 0.85, cut: 900 });
  return normalize(c);
};

G.laugh = (sr) => {
  const c = canvas(sr, 1.5);
  for (let i = 0; i < 6; i++) {
    const t0 = 0.04 + i * 0.18;
    const f = 300 - i * 12;
    noise(c, { t0, d: 0.09, g: 0.26, dec: 16, cut: 1500, cutLow: 350, seed: 500 + i });
    tone(c, { f, f2: f * 0.65, t0, d: 0.1, g: 0.3, type: 'saw', att: 0.01, dec: 12, cut: 900 });
  }
  return normalize(c);
};

G.sad = (sr) => {
  const c = canvas(sr, 2.8);
  const seq = [
    [note(69), 0, 0.55], // A4
    [note(65), 0.55, 0.8], // F4
    [note(62), 1.35, 1.25], // D4
  ];
  seq.forEach(([f, t0, d], i) => {
    tone(c, { f, t0, d, g: 0.26, type: 'tri', att: 0.09, dec: 1.6, cut: 1600, vib: { depth: 5, rate: 5.5 } });
    tone(c, { f: f / 2, t0, d, g: 0.1, type: 'sine', att: 0.09, dec: 1.6 });
    if (i < 2) {
      tone(c, { f, f2: seq[i + 1][0], t0: t0 + d - 0.12, d: 0.12, g: 0.18, type: 'tri', att: 0.02, dec: 4, cut: 1600 });
    }
  });
  return normalize(c);
};

G.drumroll = (sr) => {
  const c = canvas(sr, 3.4);
  let t = 0.02;
  let seed = 42;
  while (t < 2.1) {
    const rate = 13 + (t / 2.1) * 12; // makin cepat
    const amp = 0.08 + (t / 2.1) * 0.2;
    noise(c, { t0: t, d: 0.028, g: amp, dec: 20, cut: 2800, cutLow: 400, seed: (seed += 7) });
    noise(c, { t0: t + 0.012, d: 0.02, g: amp * 0.6, dec: 24, cut: 2200, cutLow: 500, seed: (seed += 3), pan: 0.4 });
    t += 1 / rate;
  }
  // rumble tipis di bawah
  noise(c, { t0: 0, d: 2.15, g: 0.1, dec: 0.9, cut: 500, seed: 999 });
  // penutup: thump + crash
  tone(c, { f: 110, f2: 42, t0: 2.15, d: 0.55, g: 0.55, type: 'sine', att: 0.003, dec: 4 });
  noise(c, { t0: 2.15, d: 0.9, g: 0.3, dec: 4, cut: 3800, cutLow: 900, seed: 1234 });
  return normalize(c);
};

G.celebration = (sr) => {
  const c = canvas(sr, 2.2);
  const arp = [72, 76, 79, 84, 88, 91]; // C5 E5 G5 C6 E6 G6
  arp.forEach((m, i) => {
    const f = note(m);
    tone(c, { f, t0: i * 0.07, d: 0.28, g: 0.24, type: 'sine', att: 0.004, dec: 7 });
    tone(c, { f, t0: i * 0.07, d: 0.28, g: 0.08, type: 'tri', att: 0.004, dec: 8 });
  });
  // chord puncak C major tinggi
  [84, 88, 91].forEach((m, i) => {
    tone(c, { f: note(m), t0: 0.48, d: 1.1, g: 0.15, type: 'saw', att: 0.02, dec: 2.2, cut: 3200, pan: i - 1 });
  });
  // kilau acak
  const rnd = mulberry32(2024);
  for (let i = 0; i < 10; i++) {
    tone(c, {
      f: 2400 + rnd() * 1800,
      t0: 0.5 + rnd() * 0.8,
      d: 0.25,
      g: 0.06,
      type: 'sine',
      att: 0.004,
      dec: 9,
      pan: rnd() * 1.4 - 0.7,
    });
  }
  // sorakan lembut
  noise(c, { t0: 0.45, d: 1.4, g: 0.12, dec: 1.6, cut: 1800, cutLow: 500, seed: 555 });
  return normalize(c);
};

G.winner = (sr) => {
  const c = canvas(sr, 3.0);
  const melody = [
    [67, 0, 0.16],
    [72, 0.16, 0.16],
    [76, 0.32, 0.16],
    [79, 0.48, 0.5], // G4 C5 E5 G5
  ];
  melody.forEach(([m, t0, d]) => {
    const f = note(m);
    tone(c, { f, t0, d, g: 0.26, type: 'saw', att: 0.01, dec: 3.5, cut: 2600 });
    tone(c, { f, t0, d, g: 0.1, type: 'sine', att: 0.01, dec: 4 });
  });
  // fanfare chord akhir
  [72, 76, 79, 84].forEach((m, i) => {
    tone(c, { f: note(m), t0: 1.05, d: 1.5, g: 0.14, type: 'saw', att: 0.03, dec: 1.6, cut: 2800, pan: (i % 2) * 0.8 - 0.4 });
  });
  tone(c, { f: 96, f2: 44, t0: 1.05, d: 0.6, g: 0.5, type: 'sine', att: 0.003, dec: 3.5 });
  noise(c, { t0: 1.05, d: 1.1, g: 0.24, dec: 3, cut: 3600, cutLow: 800, seed: 321 });
  // kilau
  const rnd = mulberry32(88);
  for (let i = 0; i < 8; i++) {
    tone(c, { f: 2000 + rnd() * 2000, t0: 1.2 + rnd() * 0.9, d: 0.3, g: 0.05, type: 'sine', att: 0.004, dec: 9, pan: rnd() - 0.5 });
  }
  return normalize(c);
};

G.countdown = (sr) => {
  const c = canvas(sr, 0.25);
  tone(c, { f: 880, t0: 0, d: 0.14, g: 0.45, type: 'sine', att: 0.004, dec: 16 });
  tone(c, { f: 1760, t0: 0, d: 0.14, g: 0.12, type: 'sine', att: 0.004, dec: 18 });
  return normalize(c);
};

G.timeout = (sr) => {
  const c = canvas(sr, 1.8);
  tone(c, { f: 150, t0: 0, d: 1.5, g: 0.32, type: 'square', att: 0.004, dec: 0.7, sus: 1.1, cut: 1900 });
  tone(c, { f: 154, t0: 0, d: 1.5, g: 0.32, type: 'square', att: 0.004, dec: 0.7, sus: 1.1, cut: 1900 });
  tone(c, { f: 75, t0: 0, d: 1.5, g: 0.28, type: 'saw', att: 0.004, dec: 0.9, sus: 1.1, cut: 700 });
  return normalize(c);
};

G.suspense = (sr) => {
  const c = canvas(sr, 3.4);
  tone(c, { f: 55, f2: 66, t0: 0, d: 3.1, g: 0.4, type: 'sine', att: 0.25, dec: 0.35, trem: { depth: 0.45, rate: 6 } });
  tone(c, { f: 110, f2: 132, t0: 0, d: 3.1, g: 0.1, type: 'tri', att: 0.3, dec: 0.3, trem: { depth: 0.4, rate: 6.3 } });
  // tick tegang
  for (let i = 0; i < 6; i++) {
    tone(c, { f: 1245, t0: 0.3 + i * 0.5, d: 0.03, g: 0.09, type: 'sine', att: 0.002, dec: 22, pan: i % 2 ? 0.5 : -0.5 });
  }
  // detak jantung
  for (let i = 0; i < 3; i++) {
    tone(c, { f: 62, f2: 40, t0: 0.1 + i * 1.1, d: 0.22, g: 0.4, type: 'sine', att: 0.01, dec: 9 });
  }
  shape(c, { attack: 0.25, hold: 2.7, release: 0.5 });
  return normalize(c);
};

G.transition = (sr) => {
  const c = canvas(sr, 0.85);
  // whoosh: 8 potongan noise dengan cutoff menaik
  for (let i = 0; i < 8; i++) {
    const t0 = i * 0.08;
    const cut = 300 * Math.pow(1.45, i);
    noise(c, { t0, d: 0.1, g: 0.3, att: 0.03, dec: 9, cut, seed: 70 + i });
  }
  tone(c, { f: 180, f2: 760, t0: 0, d: 0.6, g: 0.14, type: 'sine', att: 0.06, dec: 3 });
  shape(c, { attack: 0.05, hold: 0.45, release: 0.3 });
  return normalize(c);
};

G.crowd = (sr) => {
  const c = canvas(sr, 3.4);
  noise(c, { t0: 0, d: 3.1, g: 0.5, dec: 0.5, cut: 1100, cutLow: 250, seed: 4242 });
  // modulasi ramai pelan
  const rnd = mulberry32(313);
  for (let i = 0; i < 40; i++) {
    const t0 = rnd() * 2.6;
    noise(c, { t0, d: 0.3 + rnd() * 0.4, g: 0.08 + rnd() * 0.1, att: 0.1, dec: 4, cut: 900 + rnd() * 900, cutLow: 300, seed: 800 + i, pan: rnd() - 0.5 });
  }
  for (let i = 0; i < 3; i++) {
    tone(c, {
      f: 1500 + rnd() * 900,
      t0: 0.4 + rnd() * 1.8,
      d: 0.45,
      g: 0.045,
      type: 'sine',
      att: 0.1,
      dec: 3,
      vib: { depth: 25, rate: 7 },
      pan: rnd() - 0.5,
    });
  }
  shape(c, { attack: 0.35, hold: 2.3, release: 0.8 });
  return normalize(c);
};

G.ding = (sr) => {
  const c = canvas(sr, 1.4);
  tone(c, { f: note(86), t0: 0, d: 1.2, g: 0.4, type: 'sine', att: 0.002, dec: 3.2 });
  tone(c, { f: note(86) * 2.01, t0: 0, d: 0.9, g: 0.12, type: 'sine', att: 0.002, dec: 4.5 });
  tone(c, { f: note(86) * 3.02, t0: 0, d: 0.5, g: 0.05, type: 'sine', att: 0.002, dec: 6 });
  noise(c, { t0: 0, d: 0.015, g: 0.12, dec: 30, cut: 6000, seed: 9 });
  return normalize(c);
};

/** Loop musik demo (16 detik, 120 BPM, C–G–Am–F) — bebas lisensi. */
G['demo-loop'] = (sr) => {
  const c = canvas(sr, 16.5);
  const beat = 0.5; // 120 bpm
  const chords = [
    [48, 52, 55, 60], // C
    [43, 47, 50, 55], // G
    [45, 48, 52, 57], // Am
    [41, 45, 48, 53], // F
  ];
  const barLen = beat * 4;
  for (let chordIdx = 0; chordIdx < 4; chordIdx++) {
    const chord = chords[chordIdx];
    const base = chordIdx * barLen * 2;
    // pad
    chord.forEach((m) => {
      tone(c, { f: note(m + 12), t0: base, d: barLen * 2, g: 0.05, type: 'tri', att: 0.4, dec: 0.35, cut: 1200 });
    });
    for (let bar = 0; bar < 2; bar++) {
      const b = base + bar * barLen;
      // kick tiap beat
      for (let k = 0; k < 4; k++) {
        tone(c, { f: 130, f2: 44, t0: b + k * beat, d: 0.2, g: 0.5, type: 'sine', att: 0.002, dec: 8 });
      }
      // snare beat 2 & 4
      [1, 3].forEach((k) => {
        noise(c, { t0: b + k * beat, d: 0.13, g: 0.26, dec: 14, cut: 2000, cutLow: 500, seed: 60 + k + bar * 10 + chordIdx });
      });
      // hat offbeat
      for (let k = 0; k < 4; k++) {
        noise(c, { t0: b + k * beat + beat / 2, d: 0.05, g: 0.07, dec: 18, cut: 6500, cutLow: 2600, seed: 90 + k + bar * 7 });
      }
      // bass pola oktaf
      for (let e = 0; e < 8; e++) {
        const m = chord[0] + (e % 4 === 2 ? 12 : 0);
        tone(c, {
          f: note(m),
          t0: b + e * (beat / 2),
          d: 0.2,
          g: 0.24,
          type: 'saw',
          att: 0.008,
          dec: 5,
          cut: 320,
        });
      }
      // arpeggio 16th
      for (let s = 0; s < 16; s++) {
        const m = chord[s % chord.length] + (s % 8 >= 4 ? 24 : 12);
        tone(c, {
          f: note(m),
          t0: b + s * (beat / 4),
          d: 0.11,
          g: 0.085,
          type: 'tri',
          att: 0.004,
          dec: 8,
          cut: 3600,
          pan: s % 2 ? 0.35 : -0.35,
        });
      }
    }
  }
  shape(c, { attack: 0.15, hold: 15.5, release: 0.6 });
  return normalize(c, 0.85);
};

/**
 * Render sound sintesis berdasarkan nama.
 * @returns {{sr:number,l:Float32Array,r:Float32Array,duration:number}|null}
 */
export function renderSynth(name, sr = 44100) {
  const fn = G[name];
  if (!fn) return null;
  return fn(sr);
}
