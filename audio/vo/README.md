# Audio Voice-Over Neural TTS (Gratis & Natural)

Folder ini menyimpan file `.mp3` suara **Bahasa Indonesia (`id-ID-GadisNeural`)** dan **Bahasa Inggris (`en-US-AnaNeural`)** yang dihasilkan oleh skrip `generate_vo.py` di root proyek.

## Cara Membuat Audio (3 Perintah)
Jalankan di laptop/PC Anda (membutuhkan koneksi internet & Python 3):

```bash
pip install edge-tts
python3 generate_vo.py
```

Setelah selesai:
1. Semua file `.mp3` akan tersimpan di folder `audio/vo/`.
2. File `audio/vo/manifest.js` akan terisi otomatis.
3. Unggah folder `audio/vo/` (beserta `manifest.js`) ke repository GitHub `sahabatbelajar`.

Aplikasi akan **langsung** memutar file `.mp3` yang natural di semua HP (Android, iOS, laptop) tanpa mengubah kode apa pun!

> **Catatan Iqro:** Secara default `generate_vo.py` **melewati** pelafalan huruf Hijaiyah/Iqro agar makhraj dan *mad* tetap menggunakan rekaman qari/ustadz/ustadzah asli di `audio/iqro/`. Jika ingin sekadar pratinjau sementara, gunakan `python3 generate_vo.py --include-iqro-placeholder`.
