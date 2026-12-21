# Penyimpanan State JSON

Panduan menyimpan dan memuat state bot WhatsApp ke file JSON agar data tidak hilang setelah restart.

## Konsep

State yang perlu dipertahankan: daftar user terdaftar, sesi aktif, riwayat perintah, dan pengaturan anti-spam. Semua disimpan dalam satu file `state.json` di root project.

Contoh struktur `state.json`:

```json
{
  "users": {
    "628123456789@s.whatsapp.net": {
      "role": "user",
      "joined": "2026-12-19T15:11:00+07:00",
      "command_count": 0
    }
  },
  "sessions": {
    "628123456789@s.whatsapp.net": {
      "last_active": "2026-12-19T15:11:00+07:00",
      "pending_flow": null
    }
  },
  "settings": {
    "prefix": "!",
    "rate_limit_per_minute": 10,
    "admin_numbers": ["628123456789@s.whatsapp.net"]
  }
}
```

## Contoh Kode

```js
const fs = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, '../state.json');

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return defaultState();
  return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function defaultState() {
  return { users: {}, sessions: {}, settings: { prefix: '!' } };
}
```

## Checklist

| Item | Status |
|------|--------|
| File `state.json` dibuat default jika belum ada | [ ] |
| Fungsi `loadState()` membaca dan parse JSON dengan aman | [ ] |
| Fungsi `saveState(state)` menuliskan ulang file secara atomic | [ ] |
| Setiap perubahan user/session dipanggil `saveState()` | [ ] |
| Error handling saat file JSON korup (fallback default) | [ ] |

> Catatan: untuk produksi dengan banyak user, pertimbangkan pindah ke SQLite agar tidak membaca/tulis file penuh setiap perintah.
