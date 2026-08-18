/* ---------------------------------------------------------------------------
   Kategori suara, preset warna, dan daftar sound bawaan.
   Sound bawaan memuat file dari /public/audio (jika ada) dan otomatis
   fallback ke versi sintesis (Web Audio) bila file tidak ditemukan.
--------------------------------------------------------------------------- */

export const COLOR_PRESETS = {
  emerald: {
    dot: 'bg-emerald-400 light:bg-emerald-500',
    bg: 'bg-emerald-500/10 light:bg-emerald-500/15',
    bgHover: 'hover:bg-emerald-500/20',
    activeBg: 'bg-emerald-500/25',
    border: 'border-emerald-500/30 light:border-emerald-500/45',
    text: 'text-emerald-300 light:text-emerald-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(16,185,129,0.55)]',
  },
  rose: {
    dot: 'bg-rose-400 light:bg-rose-500',
    bg: 'bg-rose-500/10 light:bg-rose-500/15',
    bgHover: 'hover:bg-rose-500/20',
    activeBg: 'bg-rose-500/25',
    border: 'border-rose-500/30 light:border-rose-500/45',
    text: 'text-rose-300 light:text-rose-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(244,63,94,0.55)]',
  },
  red: {
    dot: 'bg-red-400 light:bg-red-500',
    bg: 'bg-red-500/10 light:bg-red-500/15',
    bgHover: 'hover:bg-red-500/20',
    activeBg: 'bg-red-500/25',
    border: 'border-red-500/30 light:border-red-500/45',
    text: 'text-red-300 light:text-red-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(239,68,68,0.55)]',
  },
  amber: {
    dot: 'bg-amber-400 light:bg-amber-500',
    bg: 'bg-amber-500/10 light:bg-amber-500/15',
    bgHover: 'hover:bg-amber-500/20',
    activeBg: 'bg-amber-500/25',
    border: 'border-amber-500/30 light:border-amber-500/45',
    text: 'text-amber-300 light:text-amber-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(245,158,11,0.55)]',
  },
  orange: {
    dot: 'bg-orange-400 light:bg-orange-500',
    bg: 'bg-orange-500/10 light:bg-orange-500/15',
    bgHover: 'hover:bg-orange-500/20',
    activeBg: 'bg-orange-500/25',
    border: 'border-orange-500/30 light:border-orange-500/45',
    text: 'text-orange-300 light:text-orange-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(249,115,22,0.55)]',
  },
  yellow: {
    dot: 'bg-yellow-400 light:bg-yellow-500',
    bg: 'bg-yellow-500/10 light:bg-yellow-500/20',
    bgHover: 'hover:bg-yellow-500/25',
    activeBg: 'bg-yellow-500/30',
    border: 'border-yellow-500/30 light:border-yellow-500/50',
    text: 'text-yellow-300 light:text-yellow-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(250,204,21,0.5)]',
  },
  sky: {
    dot: 'bg-sky-400 light:bg-sky-500',
    bg: 'bg-sky-500/10 light:bg-sky-500/15',
    bgHover: 'hover:bg-sky-500/20',
    activeBg: 'bg-sky-500/25',
    border: 'border-sky-500/30 light:border-sky-500/45',
    text: 'text-sky-300 light:text-sky-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(56,189,248,0.55)]',
  },
  violet: {
    dot: 'bg-violet-400 light:bg-violet-500',
    bg: 'bg-violet-500/10 light:bg-violet-500/15',
    bgHover: 'hover:bg-violet-500/20',
    activeBg: 'bg-violet-500/25',
    border: 'border-violet-500/30 light:border-violet-500/45',
    text: 'text-violet-300 light:text-violet-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(139,92,246,0.55)]',
  },
  indigo: {
    dot: 'bg-indigo-400 light:bg-indigo-500',
    bg: 'bg-indigo-500/10 light:bg-indigo-500/15',
    bgHover: 'hover:bg-indigo-500/20',
    activeBg: 'bg-indigo-500/25',
    border: 'border-indigo-500/30 light:border-indigo-500/45',
    text: 'text-indigo-300 light:text-indigo-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(99,102,241,0.55)]',
  },
  teal: {
    dot: 'bg-teal-400 light:bg-teal-500',
    bg: 'bg-teal-500/10 light:bg-teal-500/15',
    bgHover: 'hover:bg-teal-500/20',
    activeBg: 'bg-teal-500/25',
    border: 'border-teal-500/30 light:border-teal-500/45',
    text: 'text-teal-300 light:text-teal-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(20,184,166,0.55)]',
  },
  fuchsia: {
    dot: 'bg-fuchsia-400 light:bg-fuchsia-500',
    bg: 'bg-fuchsia-500/10 light:bg-fuchsia-500/15',
    bgHover: 'hover:bg-fuchsia-500/20',
    activeBg: 'bg-fuchsia-500/25',
    border: 'border-fuchsia-500/30 light:border-fuchsia-500/45',
    text: 'text-fuchsia-300 light:text-fuchsia-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(232,121,249,0.55)]',
  },
  pink: {
    dot: 'bg-pink-400 light:bg-pink-500',
    bg: 'bg-pink-500/10 light:bg-pink-500/15',
    bgHover: 'hover:bg-pink-500/20',
    activeBg: 'bg-pink-500/25',
    border: 'border-pink-500/30 light:border-pink-500/45',
    text: 'text-pink-300 light:text-pink-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(236,72,153,0.55)]',
  },
  cyan: {
    dot: 'bg-cyan-400 light:bg-cyan-500',
    bg: 'bg-cyan-500/10 light:bg-cyan-500/15',
    bgHover: 'hover:bg-cyan-500/20',
    activeBg: 'bg-cyan-500/25',
    border: 'border-cyan-500/30 light:border-cyan-500/45',
    text: 'text-cyan-300 light:text-cyan-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(34,211,238,0.55)]',
  },
  lime: {
    dot: 'bg-lime-400 light:bg-lime-500',
    bg: 'bg-lime-500/10 light:bg-lime-500/20',
    bgHover: 'hover:bg-lime-500/25',
    activeBg: 'bg-lime-500/30',
    border: 'border-lime-500/30 light:border-lime-500/50',
    text: 'text-lime-300 light:text-lime-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(163,230,53,0.5)]',
  },
  slate: {
    dot: 'bg-slate-400 light:bg-slate-500',
    bg: 'bg-slate-500/10 light:bg-slate-500/15',
    bgHover: 'hover:bg-slate-500/20',
    activeBg: 'bg-slate-500/25',
    border: 'border-slate-500/30 light:border-slate-500/45',
    text: 'text-slate-300 light:text-slate-700',
    glow: 'shadow-[0_0_28px_-8px_rgba(148,163,184,0.5)]',
  },
};

export function colorClasses(colorKey) {
  return COLOR_PRESETS[colorKey] || COLOR_PRESETS.slate;
}

export const CATEGORIES = {
  music: { name: 'Musik Latar', color: 'violet' },
  correct: { name: 'Jawaban Benar', color: 'emerald' },
  wrong: { name: 'Jawaban Salah', color: 'rose' },
  applause: { name: 'Applause', color: 'amber' },
  laugh: { name: 'Tawa', color: 'yellow' },
  sad: { name: 'Sedih', color: 'sky' },
  drumroll: { name: 'Drum Roll', color: 'orange' },
  suspense: { name: 'Suspense', color: 'indigo' },
  winner: { name: 'Pemenang', color: 'fuchsia' },
  buzzer: { name: 'Buzzer', color: 'red' },
  countdown: { name: 'Countdown', color: 'teal' },
  celebration: { name: 'Perayaan', color: 'pink' },
  crowd: { name: 'Reaksi Penonton', color: 'lime' },
  transition: { name: 'Transisi', color: 'cyan' },
  custom: { name: 'Custom', color: 'slate' },
};

export const CATEGORY_ORDER = Object.keys(CATEGORIES);

export function categoryLabel(id) {
  return CATEGORIES[id]?.name || 'Custom';
}

/** Sound bawaan. `file` = nama file di public/audio, `synth` = generator fallback. */
export const DEFAULT_SOUNDS = [
  { id: 'applause', name: 'Applause', emoji: '👏', category: 'applause', file: 'applause.wav', synth: 'applause', quick: true },
  { id: 'correct', name: 'Correct', emoji: '✅', category: 'correct', file: 'correct.wav', synth: 'correct', quick: true },
  { id: 'wrong', name: 'Wrong', emoji: '❌', category: 'wrong', file: 'wrong.wav', synth: 'wrong', quick: true },
  { id: 'buzzer', name: 'Buzzer', emoji: '🔔', category: 'buzzer', file: 'buzzer.wav', synth: 'buzzer', quick: true },
  { id: 'laugh', name: 'Laugh', emoji: '😂', category: 'laugh', file: 'laugh.wav', synth: 'laugh', quick: true },
  { id: 'sad', name: 'Sad', emoji: '😢', category: 'sad', file: 'sad.wav', synth: 'sad', quick: true },
  { id: 'drumroll', name: 'Drum Roll', emoji: '🥁', category: 'drumroll', file: 'drumroll.wav', synth: 'drumroll', quick: true },
  { id: 'celebration', name: 'Celebration', emoji: '🎉', category: 'celebration', file: 'celebration.wav', synth: 'celebration', quick: true },
  { id: 'winner', name: 'Winner', emoji: '🏆', category: 'winner', file: 'winner.wav', synth: 'winner', quick: true },
  { id: 'countdown', name: 'Countdown Beep', emoji: '⏱️', category: 'countdown', file: 'countdown.wav', synth: 'countdown', quick: true },
  { id: 'timeout', name: 'Time Out', emoji: '⏰', category: 'buzzer', file: 'timeout.wav', synth: 'timeout' },
  { id: 'suspense', name: 'Suspense', emoji: '😬', category: 'suspense', file: 'suspense.wav', synth: 'suspense' },
  { id: 'transition', name: 'Transition', emoji: '🔄', category: 'transition', file: 'transition.wav', synth: 'transition' },
  { id: 'crowd', name: 'Crowd Reaction', emoji: '👥', category: 'crowd', file: 'crowd.wav', synth: 'crowd' },
  { id: 'ding', name: 'Ding', emoji: '💫', category: 'transition', file: 'ding.wav', synth: 'ding' },
];

/** Urutan quick sounds untuk dashboard & event mode. */
export const QUICK_SOUND_IDS = [
  'applause',
  'correct',
  'wrong',
  'buzzer',
  'laugh',
  'sad',
  'drumroll',
  'celebration',
  'winner',
  'countdown',
];

/** Default keyboard shortcut: soundId -> key. */
export const DEFAULT_SHORTCUTS = {
  applause: '1',
  correct: '2',
  wrong: '3',
  buzzer: '4',
  laugh: '5',
  sad: '6',
  drumroll: '7',
  celebration: '8',
  winner: '9',
  countdown: '0',
};
