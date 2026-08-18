# 🎉 Fun Game Soundboard — Event Control Panel

Aplikasi web **control panel untuk operator acara** — fun game, cerdas cermat, quiz, gathering, lomba, tanya jawab, dan acara hiburan lainnya. Dibangun dengan **JavaScript (ES6+), React.js + Vite, dan Tailwind CSS**. Bukan mockup — seluruh tombol benar-benar memutar audio, mengontrol musik, menghitung skor, menjalankan timer, dan merespons keyboard shortcut.

## ✨ Fitur Utama

| Fitur | Deskripsi |
| --- | --- |
| 🎛️ **Soundboard** | 15 sound bawaan (Applause, Correct, Wrong, Buzzer, Laugh, Sad, Drum Roll, Celebration, Winner, Countdown, Time Out, Suspense, Transition, Crowd, Ding) + tombol besar, kategori berwarna, indikator sedang diputar, Stop All |
| 🎵 **Background Music Player** | Play/Pause/Stop/Prev/Next, Shuffle, Repeat (off/all/one), progress bar + seek, volume, playlist add/remove (file disimpan di IndexedDB) |
| ⚡ **Quick Sounds** | 10 sound terpenting langsung dari Dashboard dalam satu klik |
| ⌨️ **Keyboard Shortcut** | `1–0` memutar sound, `Space` start/pause timer, `Esc` Stop All — bisa dikustomisasi di Settings |
| 🏆 **Quiz / Scoreboard** | Multi tim, rename, tambah/hapus tim, poin ±kustom, ranking real-time dengan medali, **Undo**, Reset dengan konfirmasi, sound Correct/Wrong otomatis |
| ⏱️ **Countdown Timer** | Preset 5/10/15/30/60 detik + custom, beep 5 detik terakhir, buzzer saat habis, berbasis timestamp (akurat walau re-render) |
| 📚 **Audio Library** | Tambah audio sendiri (nama, emoji, kategori, warna, shortcut), preview, edit, hapus, cari, filter, favorit — tersimpan di **IndexedDB** |
| 📜 **Activity History** | Mencatat seluruh aksi operator (sound, skor, timer, musik, dll) dengan waktu, bisa difilter & dihapus |
| 🖥️ **Event Mode** | Mode presentasi fokus: quick sounds + timer + scoreboard + musik + Stop All dalam satu layar besar, dengan **Fullscreen API** |
| 🔊 **Dual Channel Audio** | Background Music Channel & Sound Effect Channel terpisah — SFX tidak menghentikan musik; Master/SFX/Music volume + mute terpisah |
| 🌗 **Dark/Light Mode** | Tema dark profesional default, light mode tersedia |
| 💾 **Persistence** | Settings & playlist meta di **LocalStorage**, file audio (blob) di **IndexedDB** |

## 📦 Requirement

- **Node.js 18.18+** (disarankan 20+) — [nodejs.org](https://nodejs.org)
- npm (sudah bundel dengan Node.js)
- Browser modern (Chrome/Edge/Firefox/Safari terbaru) dengan Web Audio API

## 🚀 Installation

```bash
# 1. Masuk ke folder project
cd funGame-Soundboard

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev
```

Buka URL yang muncul (default **http://localhost:5173**).

### Script yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server dengan hot-reload |
| `npm run build` | Build production ke folder `dist/` |
| `npm run preview` | Preview hasil build production secara lokal |
| `npm run generate:audio` | Regenerate file WAV default ke `public/audio` (opsional) |

> Saat pertama kali dibuka, klik tombol **"Enable Audio System"** — browser mensyaratkan interaksi user sebelum `AudioContext` boleh berjalan (autoplay policy). Setelah aktif, semua sound dimainkan instan.

## 📁 Struktur Folder

```
funGame-Soundboard/
├── public/
│   └── audio/              # File audio bawaan (WAV bebas lisensi) — bisa diganti sendiri
├── scripts/
│   └── generate-audio.mjs  # Generator file WAV default dari synth engine
├── src/
│   ├── assets/
│   ├── components/         # SoundButton, Sidebar, Topbar, EventMode, ConfirmModal,
│   │                       # VolumeControl, QuickSounds, TimerDisplay, HistoryList, dll
│   ├── context/            # SettingsContext, AudioSystemContext, MusicContext,
│   │                       # TimerContext, ScoreboardContext, HistoryContext, UIContext
│   ├── data/               # Definisi kategori, warna, dan daftar sound bawaan
│   ├── hooks/              # useKeyboardShortcuts
│   ├── layouts/            # AppLayout (sidebar + topbar + outlet)
│   ├── pages/              # Dashboard, SoundboardPage, MusicPage, ScoreboardPage,
│   │                       # TimerPage, AudioLibraryPage, HistoryPage, SettingsPage
│   ├── services/           # audioEngine (Web Audio + HTMLAudio), db (IndexedDB/idb),
│   │                       # synth (generator sound bebas lisensi)
│   ├── styles/             # index.css (Tailwind + tema + animasi)
│   ├── utils/              # format.js, storage.js
│   ├── App.jsx             # Router + seluruh Provider + Toaster
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 🔊 Cara Menambahkan Audio

### Cara 1 — Lewat Audio Library (disarankan)

1. Buka menu **Audio Library**.
2. Klik area upload, pilih file audio (MP3/WAV/OGG/M4A — format yang didukung browser).
3. Isi nama, pilih icon, kategori, dan warna tombol, lalu **Simpan ke Library**.
4. Sound langsung muncul di **Soundboard** dan bisa diberi shortcut keyboard (klik kolom Shortcut lalu tekan tombol yang diinginkan).

File disimpan sebagai Blob di **IndexedDB** browser — tetap ada meski browser ditutup, tanpa menyentuh folder project.

### Cara 2 — Mengganti file bawaan di `public/audio/`

Semua sound bawaan dimuat dari folder `public/audio/`. Daftar nama file:

`applause.wav, correct.wav, wrong.wav, buzzer.wav, laugh.wav, sad.wav, drumroll.wav, celebration.wav, winner.wav, countdown.wav, timeout.wav, suspense.wav, transition.wav, crowd.wav, ding.wav, demo-loop.wav`

Ganti file dengan nama yang sama (audio milik sendiri / bebas lisensi), lalu refresh aplikasi. Jika sebuah file dihapus atau tidak ditemukan, aplikasi otomatis memakai **fallback versi sintesis** sehingga tombol tetap berbunyi. Detail lengkap ada di `public/audio/README.txt`.

> ⚠️ Jangan memasukkan musik/sound effect berhak cipta tanpa izin. Semua audio bawaan project ini dihasilkan secara sintesis dan bebas lisensi.

## 🎛️ Cara Menggunakan Soundboard

1. Klik **Enable Audio System** saat pertama kali membuka aplikasi.
2. Buka menu **Soundboard** atau gunakan **Quick Sounds** di Dashboard.
3. Klik tombol sound untuk memainkan. Menekan tombol yang sama lagi = **memutar ulang dari awal**.
4. Beberapa sound bisa berbunyi bersamaan tanpa saling memutus.
5. **Stop All** (atau `Esc`) menghentikan seluruh sound effect — background music **tidak** ikut berhenti.
6. Gunakan filter kategori / pencarian untuk menemukan sound cepat; ⭐ Favorit untuk akses tercepat.

## 🎵 Cara Menggunakan Background Music

1. Buka menu **Music**.
2. Klik **Tambah Lagu** untuk menambah file musik ke playlist (bisa banyak sekaligus).
3. Kontrol: Play/Pause, Stop, Previous, Next, Shuffle, Repeat (Off/All/One), seek bar, volume channel musik + mute.
4. **Auto Play Next** lanjut otomatis ke lagu berikutnya; matikan bila ingin berhenti tiap akhir lagu.
5. Musik berjalan di channel terpisah — applause/buzzer/sound effect lain tidak akan mengganggunya.
6. Hapus lagu per baris (ikon tempat sampah) atau **Kosongkan** seluruh playlist (dengan konfirmasi).

## 🏆 Cara Menggunakan Scoreboard

1. Buka menu **Quiz / Scoreboard**.
2. Klik nama tim untuk mengganti nama; tombol **+ Tim** untuk menambah; ikon tempat sampah untuk menghapus.
3. Tombol **+10 / +20 / +50 / +100** menambah poin (sound **Correct** otomatis), tombol minus mengurangi (sound **Wrong** otomatis) — bisa dimatikan di Settings.
4. Nilai poin bisa dikustomisasi lewat tombol **"Nilai: …"** di kanan atas kartu.
5. Ranking (🥇🥈🥉 + 1st/2nd/3rd) diperbarui real-time.
6. Salah memberi poin? Klik **Undo** (menyimpan hingga 40 aksi terakhir). **Reset Skor** meminta konfirmasi dulu.

## ⏱️ Cara Menggunakan Timer

1. Buka menu **Timer** (atau pakai kartu timer di Dashboard/Event Mode).
2. Pilih preset 5/10/15/30/60 detik atau ketik durasi custom lalu **Set**.
3. **Start / Pause / Resume / Ulangi**, **Reset**, dan **Stop** tersedia sebagai tombol besar.
4. Pada 5 detik terakhir: tampilan berkedip merah + bunyi beep (bila *Countdown sound* aktif).
5. Saat mencapai 00:00: bunyi **buzzer timeout** otomatis.
6. Timer berjalan terus meski Anda berpindah halaman.

## ⌨️ Keyboard Shortcut (default)

| Tombol | Aksi |
| --- | --- |
| `1` | 👏 Applause |
| `2` | ✅ Correct |
| `3` | ❌ Wrong |
| `4` | 🔔 Buzzer |
| `5` | 😂 Laugh |
| `6` | 😢 Sad |
| `7` | 🥁 Drum Roll |
| `8` | 🎉 Celebration |
| `9` | 🏆 Winner |
| `0` | ⏱ Countdown Beep |
| `Space` | Start / Pause / Resume timer |
| `Esc` | Stop All sounds (+ keluar Event Mode) |

Semua shortcut (kecuali Space/Esc) bisa diubah di **Settings → Keyboard Shortcuts** atau per audio di **Audio Library**. Shortcut tidak aktif saat sedang mengetik di input/textarea/select.

## 💾 IndexedDB & LocalStorage

| Data | Penyimpanan | Kunci |
| --- | --- | --- |
| Settings (volume, timer, shortcut, tema, poin, dll) | LocalStorage | `fgsb.settings` |
| Playlist metadata | LocalStorage | `fgsb.playlist` |
| Daftar tim & skor | LocalStorage | `fgsb.teams` |
| Stack undo skor | LocalStorage | `fgsb.scoreUndo` |
| Riwayat aktivitas (maks 300) | LocalStorage | `fgsb.history` |
| Favorit | LocalStorage | `fgsb.favorites` |
| **File audio custom (Blob)** | **IndexedDB** (`fgsb-audio-db`, store `sounds`) | per id |
| **File musik playlist (Blob)** | **IndexedDB** (`fgsb-audio-db`, store `music`) | per id |

File audio berukuran besar sengaja disimpan di IndexedDB (bukan LocalStorage) karena kuota jauh lebih besar dan mendukung Blob. Reset Settings **tidak** menghapus audio custom/playlist.

## 🌐 Deployment

### Build production

```bash
npm run build   # hasil di folder dist/
npm run preview # cek hasil build di lokal
```

### Deploy statis

Folder `dist/` adalah SPA statis — bisa di-upload ke hosting mana pun:

- **Vercel / Netlify** : build command `npm run build`, output `dist`, SPA fallback aktifkan rewrite ke `index.html`.
- **GitHub Pages / sub-path** : set `base` di `vite.config.js` (mis. `base: '/nama-repo/'`), build, lalu upload `dist/`. Aset audio otomatis mengikuti base URL.
- **Apache/Nginx** : upload isi `dist/`, arahkan semua route ke `index.html` (`try_files $uri /index.html;`).

## 🧯 Catatan Teknis

- **Autoplay policy**: `AudioContext` hanya diinisialisasi setelah interaksi user (tombol Enable Audio / klik sound pertama).
- **Error handling**: file hilang → fallback synth; format tak didukung / IndexedDB gagal → toast error tanpa membuat aplikasi crash (dilindungi ErrorBoundary).
- **Performa**: `React.memo` pada tombol sound, `useCallback`/`useMemo` di seluruh context, preload hanya untuk quick sounds, audio lain lazy-loaded.
- Dua channel audio: SFX via **Web Audio API** (`AudioBufferSourceNode` + GainNode), musik via **HTMLAudioElement** — saling independen.
