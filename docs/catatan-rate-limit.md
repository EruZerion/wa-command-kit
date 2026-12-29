# Rate Limit per Pengguna

Catatan ini menjelaskan `rateLimiter` di `src/command_parser.js` dan cara memakainya
sebelum mengeksekusi command.

## Cara kerja

`rateLimiter({ cooldownMs = 3000 })` mengembalikan fungsi `boleh(userId)`.
Waktu terakhir tiap pengguna disimpan di `Map` dalam memori:

| Kondisi | `boleh()` | Timestamp pengguna |
| --- | --- | --- |
| Pengguna belum pernah muncul | `true` | dicatat `now` |
| Selisih waktu < `cooldownMs` | `false` | **tidak** diubah |
| Selisih waktu >= `cooldownMs` | `true` | diperbarui ke `now` |

Karena timestamp hanya diperbarui saat pemanggilan **diizinkan**, jendela cooldown
dihitung dari pemakaian sukses terakhir, bukan dari percobaan terakhir. Percobaan
yang diblokir tidak memperpanjang hukuman.

## Contoh pemakaian

```js
const { rateLimiter } = require('./src/command_parser');

const boleh = rateLimiter({ cooldownMs: 1000 });

console.log(boleh('u1')); // true  - pemakaian pertama
console.log(boleh('u1')); // false - masih dalam cooldown
```

Keluaran skrip bawaan (`node src/command_parser.js`) diverifikasi:

```text
rate limit #1: true | #2 langsung: false
```

Di dalam handler command, pola amannya:

```js
if (!boleh(ctx.sender)) {
  return ctx.reply('Tunggu sebentar sebelum memakai command ini lagi.');
}
await command.run(ctx);
```

## Batasan yang perlu diketahui

- **Per proses dan in-memory.** `Map` hilang saat bot restart dan tidak dibagi
  antar worker/cluster. Untuk beberapa proses, gunakan penyimpanan bersama
  (misalnya Redis) dengan logika yang sama.
- **Satu cooldown untuk semua command** per pengguna; tidak ada limit terpisah
  per command.
- **Bukan anti-spam menyeluruh**: tidak ada penalti berulang, blacklist, atau
  pelambatan bertingkat.
- Entry `Map` tidak pernah dibersihkan; pada bot berumur panjang dengan banyak
  pengguna, pertimbangkan pemangkasan berkala.

## Checklist

- [ ] `cooldownMs` disesuaikan dengan beban command (default 3000 ms).
- [ ] `boleh(sender)` dipanggil sebelum command dieksekusi.
- [ ] Pengguna yang diblokir mendapat balasan sopan, bukan diabaikan diam-diam.
- [ ] Perilaku setelah restart dan pada mode multi-proses sudah dipertimbangkan.
- [ ] Diuji dengan dua panggilan berurutan: pertama `true`, kedua `false`.
