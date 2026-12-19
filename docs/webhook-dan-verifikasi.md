# Catatan: Webhook dan Verifikasi

Webhook mengizinkan WhatsApp mengirim notifikasi (pesan masuk, status pesan, dll.) secara real-time ke server kita tanpa polling berlebihan.

## Alur Webhook
1. WhatsApp mengirim POST ke endpoint `/webhook` kita.
2. Server memverifikasi tanda tangan (signature) agar request sah.
3. Server membalas `200 OK` dengan cepat agar WhatsApp tidak mengirim ulang.
4. Event diproses secara asynchronous di dalam antrean.

## Contoh konfigurasi verifikasi signature (Node.js)

```js
const crypto = require('crypto');

function verifySignature(req, secret) {
  const sig = req.headers['x-hub-signature-256'];
  if (!sig) return false;
  const hmac = crypto.createHmac('sha256', secret)
    .update(JSON.stringify(req.body))
    .digest('hex');
  return `sha256=${hmac}` === sig;
}

app.post('/webhook', (req, res) => {
  if (!verifySignature(req, process.env.WHATSAPP_SECRET)) {
    return res.status(401).send('signature tidak valid');
  }
  res.status(200).send('ok');
  // proses event di antrean
});
```

## Tabel endpoint dan event

| Endpoint | Method | Event yang diterima | Tanggapan |
|----------|--------|---------------------|-----------|
| `/webhook` | GET | Verifikasi tantangan WhatsApp | Echo `hub.challenge` |
| `/webhook` | POST | `messages`, `statuses`, `errors` | `200 OK` |

## Checklist implementasi

- [ ] Endpoint `/webhook` GET untuk verifikasi tantangan
- [ ] Endpoint `/webhook` POST menerima dan membalas `200 OK` cepat
- [ ] Verifikasi tanda tangan dengan `X-Hub-Signature-256`
- [ ] Simpan rahasia di `.env`, bukan hardcode
- [ ] Uji dengan payload palsu dari alat lokal (ngrok / webhook.site)
- [ ] Catat error webhook ke file log terpisah

> Simpan `WHATSAPP_SECRET` di `.env.example` (tanpa nilai asli) agar kontributor tahu variabel apa yang dibutuhkan.
