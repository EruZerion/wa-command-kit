# Rate Limiting & Retry Strategy (Baileys WhatsApp)

> Dokumentasi strategi rate limiting dan retry untuk menghindari pemblokiran WhatsApp saat bot mengirim pesan massal atau merespons cepat.

---

## Masalah

WhatsApp menerapkan batas pengiriman (rate limit) per akun. Jika bot mengirim terlalu banyak pesan dalam waktu singkat, akun bisa **dibanned sementara** atau **permanen**. Baileys melempar error `429 Too Many Requests` atau `Socket closed` saat ini terjadi.

---

## Strategi Umum

| Lapisan | Teknik | Parameter Contoh |
|---------|--------|------------------|
| **Global** | Token bucket per nomor tujuan | 20 pesan/menit per chat |
| **Per Command** | Cooldown per user per command | 5 detik / user / command |
| **Antrian** | FIFO queue dengan `setTimeout` | `delay = 1000 + index * 200` ms |
| **Retry** | Exponential backoff + jitter | `base=2000ms, max=30s, jitter±20%` |

---

## Contoh Implementasi (TypeScript)

```ts
// src/utils/rateLimiter.ts
type Bucket = { tokens: number; lastRefill: number };

const buckets = new Map<string, Bucket>();
const REFILL_RATE = 20 / 60_000; // 20 per menit -> per ms

export function takeToken(key: string, cost = 1): boolean {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: 20, lastRefill: now };
  const elapsed = now - b.lastRefill;
  b.tokens = Math.min(20, b.tokens + elapsed * REFILL_RATE);
  if (b.tokens >= cost) {
    b.tokens -= cost;
    b.lastRefill = now;
    buckets.set(key, b);
    return true;
  }
  buckets.set(key, b);
  return false;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: { maxAttempts?: number; baseDelay?: number } = {}
): Promise<T> {
  const { maxAttempts = 5, baseDelay = 2000 } = opts;
  let attempt = 0;
  while (true) {
    try { return await fn(); }
    catch (e: any) {
      if (++attempt >= maxAttempts) throw e;
      const isRate = e?.statusCode === 429 || /rate.?limit/i.test(e?.message ?? '');
      if (!isRate) throw e;
      const delay = baseDelay * 2 ** (attempt - 1);
      const jitter = delay * (0.8 + 0.4 * Math.random());
      await new Promise(r => setTimeout(r, jitter));
    }
  }
}
```

---

## Penggunaan di Command Handler

```ts
// src/commands/broadcast.ts
import { takeToken, withRetry } from '../utils/rateLimiter';

module.exports = {
  name: 'broadcast',
  role: 'admin',
  async run(ctx) {
    const targets = ctx.args.split('|').map(s => s.trim());
    for (const jid of targets) {
      if (!takeToken(`broadcast:${jid}`)) {
        await ctx.reply(`⏳ Rate limit: tunggu sebentar untuk ${jid}`);
        continue;
      }
      await withRetry(() => ctx.sock.sendMessage(jid, { text: ctx.args }));
    }
  },
};
```

---

## Checklist Sebelum Deploy

- [ ] Global token bucket diuji dengan 50+ pesan berurutan (manual / script)
- [ ] Cooldown per user/command: cek tidak ada bypass lewat alias
- [ ] Retry exponential backoff: log attempt number & delay
- [ ] Jitter diterapkan agar tidak sinkron (thundering herd)
- [ ] Error 429 & socket close ditangkap, tidak crash process
- [ ] Metrik: `rate_limit_hits`, `retry_attempts`, `failed_sends` dikirim ke monitoring
- [ ] Dokumentasi batas aman: ≤ 20 pesan/menit per chat, ≤ 1000/hari per akun

---

## Referensi

- Baileys docs: `ConnectionState`, `DisconnectReason`
- WhatsApp Business Policy: "Message Rate Limits"
- `async-retry` / `bottleneck` npm packages untuk pola serupa
