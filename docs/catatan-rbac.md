# Catatan RBAC (Role-Based Access Control)

Catatan ini menjelaskan sistem role untuk perintah bot WhatsApp dan cara pemeriksaan otorisasi sebelum mengeksekusi command.

## Konsep Dasar

Setiap command memiliki field `role` yang menentukan siapa yang boleh menggunakannya. Tiga level role utama:

| Level | Contoh | Deskripsi |
|-------|--------|-----------|
| `user` | `role: "user"` | Semua pengguna bot (terverifikasi) |
| `admin` | `role: "admin"` | Pengguna yang diberi izin admin |
| `owner` | `role: "owner"` | Penyanyi bot / pemilik akun |

## Contoh Struktur Command

```js
// commands/admin.js
module.exports = {
  name: 'setrole',
  aliases: ['sr'],
  role: ['admin', 'owner'],
  run: async (ctx) => {
    // Implementasi mengubah role pengguna
    const { userId, targetRole } = ctx.request.body;
    await ctx.reply(`Role berhasil diubah ke ${targetRole}`);
  }
};
```

## Contoh Penggunaan Middleware

```js
// Menambahkan pemeriksaan role di handler
async function ensureRole(allowedRoles) {
  return async function roleChecker(ctx) {
    const userRole = ctx.from?.isSuperGroup ? 'admin' : 'user';
    if (!allowedRoles.includes(userRole)) {
      await ctx.reply('Maaf, Anda tidak memiliki izin untuk perintah ini.');
      return false;
    }
    return true;
  };
}

// Pakaian di dalam command handler
if (await ensureRole(['admin'])()) {
  // eksekusi command
}
```

## Checklist sebelum Commit

- [ ] Setiap command memiliki field `role` yang valid (`user`, `admin`, atau `owner`)
- [ ] Role dikonfigurasi di `alur-penambahan-command.md`
- [ ] Middleware pemeriksaan role terintegrasi di handler command utama
- [ ] Catatan RBAC disimpan di `docs/catatan-rbac.md`
