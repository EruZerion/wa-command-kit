# Alur Penambahan Command Baru

## Overview
Petunjuk untuk menambah command baru ke dalam kode.

## Langkah-langkah
1. Buat file baru di folder `src/commands/` dengan nama yang sesuai
2. Pastikan file memiliki struktur:
   - `name` (string): nama command utama
   - `aliases` (array): nama alternatif
   - `role` (string/array): role yang boleh menggunakan command
   - `run(ctx)`: fungsi utama yang dijalankan

## Contoh Struktur File
```js
// commands/balasan.js
module.exports = {
  name: "balasan",
  aliases: ["reply", "jawab"],
  role: "user",
  run: async (ctx) => {
    // Implementasi command
    await ctx.reply("Balasan sukses!");
  }
};
```

## Checklist
- [ ] Nama command unik dan jelas
- [ ] Role yang diperlukan terdefinisi
- [ ] Validasi argumen input
- [ ] Dikelola di `command_parser.js` agar terdaftar otomatis
- [ ] Doksasi di README.md atau file dokumentasi terpisah
- [ ] Uji coba di lingkungan pengembangan
