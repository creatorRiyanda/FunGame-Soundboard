FOLDER AUDIO BAWAAN — Fun Game Soundboard
=========================================

Folder ini berisi file audio yang dipakai oleh sound bawaan aplikasi.
Semua file bawaan dihasilkan secara sintesis (bebas lisensi) dan berformat WAV.

CARA MENGGANTI DENGAN AUDIO MILIK SENDIRI
-----------------------------------------
1. Siapkan file audio Anda (MP3 / WAV / OGG / M4A — format yang didukung browser).
2. Ganti file di folder ini DENGAN NAMA YANG SAMA, contoh:
     applause.wav   -> ganti dengan applause.mp3 Anda (nama file tetap "applause.wav"
                       atau ubah juga ekstensinya lalu sesuaikan konfigurasi di
                       src/data/sounds.js pada kolom "file")
3. Refresh aplikasi. File baru otomatis dipakai.
4. Jika sebuah file dihapus / tidak ditemukan, aplikasi otomatis memakai
   fallback versi SINTESIS bawaan sehingga tombol tetap berbunyi.

DAFTAR FILE & FUNGSINYA
-----------------------
applause.wav     Applause / tepuk tangan
correct.wav      Jawaban benar
wrong.wav        Jawaban salah
buzzer.wav       Buzzer
laugh.wav        Tawa
sad.wav          Suara sedih
drumroll.wav     Drum roll
celebration.wav  Perayaan
winner.wav       Pemenang
countdown.wav    Beep countdown (dipakai timer pada 5 detik terakhir)
timeout.wav      Buzzer waktu habis (dipakai timer saat mencapai 00:00)
suspense.wav     Musik tegang
transition.wav   Transisi/whoosh
crowd.wav        Reaksi penonton
ding.wav         Dentingan
demo-loop.wav    Loop musik demo untuk playlist bawaan

CATATAN
-------
- Jangan memasukkan musik/sound effect berhak cipta tanpa izin.
- Untuk menambah audio TANPA menyentuh folder ini, gunakan menu
  "Audio Library" di aplikasi (file tersimpan di IndexedDB browser).
