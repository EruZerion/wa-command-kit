# Catatan: Parser Perintah dan Rate Limit

Dokumen ini membahas isi `src/command_parser.js` - modul yang mengekspor `parse`, `tokenize`, dan `rateLimiter`. Semua perilaku di bawah diambil langsung dari kode yang ada.

## Ringkasan Ekspor

| Fungsi | Masukan | Keluaran |
|--------|---------|----------|
| `tokenize(input)` | Teks mentah | Array potongan kata/kutipan. |
| `parse(input, opsi)` | Teks pesan, `{ prefix, aliases }` | Objek perintah atau `null`. |
| `rateLimiter(opsi)` | `{ cooldownMs }` | Fungsi `boleh(userId) -> boolean`. |

## Tokenizer

```js
const pola = /"([^"]*)"|'([^']*)'|(\S+)/g;
```

Tiga kemungkinan yang cocok, berurutan:

1. Teks di dalam kutip ganda - `"solo run"`
2. Teks di dalam kutip tunggal - `'solo run'`
3. Rangkaian karakter tanpa spasi - `daora`

Tanda kutip dibuang dari hasil, sehingga kedua bentuk di atas sama-sama menghasilkan satu token `solo run`. Tidak ada penanganan escape, jadi kutip tidak bisa dimasukkan ke dalam token.

## Parse

```js
parse('.hunt daora "solo run"')
// { command: 'hunt', raw: 'hunt', args: ['daora', 'solo run'], text: 'daora solo run' }
```

Alurnya:

1. Teks di-`trim`. Bila tidak diawali `prefix` (bawaan `.`), hasilnya `null`.
2. Prefix dipotong dengan `slice(prefix.length)`, jadi prefix lebih dari satu karakter juga bekerja.
3. Hasil tokenisasi dipisah menjadi `command` dan `args`. Bila tidak ada perintah, hasilnya `null`.
4. Nama perintah di-lowercase, lalu dipetakan lewat `aliases` bila ada.

| Field | Isi |
|-------|-----|
| `command` | Nama setelah alias dipetakan. |
| `raw` | Nama seperti yang diketik pengguna. |
| `args` | Array argumen hasil tokenisasi. |
| `text` | Semua argumen digabung spasi. |

Perhatikan bahwa `text` kehilangan batas kutipan: `"solo run"` menjadi `solo run`. Bila handler butuh argumen utuh, gunakan `args`, bukan `text`.

## Rate Limiter

```js
const boleh = rateLimiter({ cooldownMs: 1000 });
boleh('u1'); // true
boleh('u1'); // false - masih dalam cooldown
```

Waktu terakhir tiap pengguna disimpan di `Map` dan dibandingkan dengan `Date.now()`. `cooldownMs` bawaan adalah 3000 ms.

Catatan penting:

- Hitungan per proses, per pengguna. Restart bot akan mereset semua cooldown.
- `Map` tidak pernah dibersihkan, jadi entri lama tetap ada selama proses hidup.
- Panggilan pertama selalu lolos karena nilai awal dianggap `0`.

## Mencoba Langsung

```bash
node src/command_parser.js
```

Skrip mencetak hasil `parse` untuk `.hunt daora "solo run"` dan `.h daora` (alias `h` -> `hunt`), lalu dua pemanggilan rate limiter berturut-turut: `true` kemudian `false`.

## Checklist Sebelum Menambah Fitur Parser

- [ ] Uji pesan tanpa prefix - harus `null`, bukan error.
- [ ] Uji prefix saja (`.` kosong) - harus `null`.
- [ ] Uji kutip ganda, kutip tunggal, dan tanpa kutip.
- [ ] Uji alias yang belum terdaftar - nama asli harus dipertahankan.
- [ ] Pastikan perubahan rate limiter tidak mengunci pengguna lebih lama dari `cooldownMs`.
- [ ] Jalankan `node src/command_parser.js` dan bandingkan keluaran dengan dokumen ini.
