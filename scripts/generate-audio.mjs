/*
  Generator file audio default (WAV, bebas lisensi) untuk folder public/audio.
  Dipakai via: npm run generate:audio
  Semua sound di-sintesis murni oleh src/services/synth.js.
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSynth } from '../src/services/synth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'public', 'audio');
const SR = 44100;

const FILES = {
  applause: 'applause.wav',
  correct: 'correct.wav',
  wrong: 'wrong.wav',
  buzzer: 'buzzer.wav',
  laugh: 'laugh.wav',
  sad: 'sad.wav',
  drumroll: 'drumroll.wav',
  celebration: 'celebration.wav',
  winner: 'winner.wav',
  countdown: 'countdown.wav',
  timeout: 'timeout.wav',
  suspense: 'suspense.wav',
  transition: 'transition.wav',
  crowd: 'crowd.wav',
  ding: 'ding.wav',
  'demo-loop': 'demo-loop.wav',
};

function writeWav(path, c) {
  const n = c.l.length;
  const dataBytes = n * 2; // mono 16-bit
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(c.sr, 24);
  buf.writeUInt32LE(c.sr * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write('data', 36, 'ascii');
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, (c.l[i] + c.r[i]) / 2));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

mkdirSync(OUT_DIR, { recursive: true });

let total = 0;
for (const [synthName, fileName] of Object.entries(FILES)) {
  const rendered = renderSynth(synthName, SR);
  if (!rendered) {
    console.error(`  ! Generator "${synthName}" tidak ditemukan — dilewati`);
    process.exitCode = 1;
    continue;
  }
  const path = join(OUT_DIR, fileName);
  writeWav(path, rendered);
  total += 1;
  console.log(`  ✓ ${fileName} (${rendered.duration.toFixed(2)}s)`);
}
console.log(`\nSelesai: ${total} file audio dibuat di public/audio`);
