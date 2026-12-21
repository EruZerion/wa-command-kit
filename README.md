<div align="center">

# 📱 WA Command Kit

### Toolkit & spesifikasi perintah bot WhatsApp (Baileys)

[![Status](https://img.shields.io/badge/status-konsep%20%26%20dokumentasi-8A2BE2?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](#)
[![Made with](https://img.shields.io/badge/made%20with-%E2%9D%A4%20%26%20markdown-ff69b4?style=for-the-badge)](#)

</div>

---

## Tentang

Kumpulan pola yang terbukti berguna saat membangun bot WhatsApp: cara mem-parsing perintah, membedakan admin/owner/user, membatasi spam, dan menangani media masuk. Dokumentasi dan contoh potongan kode.

> Repo ini berisi **dokumentasi, ide, dan spesifikasi**. Implementasi kode menyusul
> (lihat roadmap) - jadi jangan berharap bisa langsung dijalankan.

## Rencana Fitur

- Parser perintah (prefix, alias, argumen)
- RBAC owner/admin/user
- Rate limit & anti-spam
- Handler gambar/audio/video
- Safe send dengan status pengiriman

## Teknologi

`Node.js · Baileys · Markdown`

## Cuplikan

```js
// src/commands/example.js
module.exports = {
  name: 'ping',
  aliases: ['p'],
  role: 'user',
  async run(ctx) { await ctx.reply('pong 🏓'); },
};
```

## 📸 Preview

![Preview WA Command Kit](docs/preview-wa-command-kit.png)

<sub>Keluaran nyata dari `ls -R src` & `node src/command_parser.js`.</sub>

## Roadmap

- [ ] Dokumentasikan struktur command module
- [ ] Contoh handler media
- [ ] Panduan penyimpanan state JSON

## Kontribusi

Ide, koreksi, atau contoh data sangat welcome - lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

[MIT](LICENSE) © 2026 Muhammad Arfan Jordan Nalole
