# Catatan Pengujian Command Parser

Repo ini berisi dokumentasi dan spesifikasi perintah bot WhatsApp. Pengujian command parser memastikan setiap perintah di-parsing dengan benar sebelum diimplementasikan.

## Contoh Kasus Pengujian

| No | Nama Perintah | Alias | Argumen | Role Diharapkan | Hasil yang Diharapkan |
|----|---------------|-------|---------|-----------------|----------------------|
| 1  | /help         | -h    | -       | user            | Menampilkan daftar perintah |
| 2  | /setrole      | -sr  | @user role | admin       | Mengubah role pengguna |
| 3  | /broadcast    | -bc  | teks    | owner         | Mengirim pesan ke semua chat |
| 4  | /savenote     | -sn  | kunci nilai | user      | Menyimpan catatan lokal |

### Catatan

- Setiap perintah harus memiliki field name, aliases, role, dan fungsi run.
- Validasi argumen dilakukan di dalam handler sebelum memicu aksi.
- Pastikan tidak ada collision alias antar perintah.

## Checklist Pengujian

- [ ] Setiap perintah memiliki dokumentasi di docs/ atau README.
- [ ] Parser mengabaikan perintah yang tidak dikenali (return error graceful).
- [ ] Role dicek sebelum menjalankan run.
- [ ] Argumen validasi terpenuhi sebelum pemanggilan fungsi utama.
- [ ] Test kasus edge seperti argumen kosong, terlalu banyak argumen ditangani.
