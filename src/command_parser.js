'use strict';

/**
 * Parser perintah sederhana untuk bot WhatsApp.
 * Mendukung prefix, alias, dan argumen dengan tanda kutip.
 *
 *   parse('.hunt daora "solo run"') 
 *   -> { command: 'hunt', args: ['daora', 'solo run'] }
 */

const DEFAULT_PREFIX = '.';

function tokenize(input) {
  const hasil = [];
  const pola = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = pola.exec(input)) !== null) {
    hasil.push(match[1] ?? match[2] ?? match[3]);
  }
  return hasil;
}

function parse(input, { prefix = DEFAULT_PREFIX, aliases = {} } = {}) {
  const text = String(input || '').trim();
  if (!text.startsWith(prefix)) return null;

  const [command, ...args] = tokenize(text.slice(prefix.length));
  if (!command) return null;

  const nama = command.toLowerCase();
  return {
    command: aliases[nama] || nama,
    raw: command,
    args,
    text: args.join(' '),
  };
}

/** Batasi pemakaian per pengguna: kembalikan true bila boleh lanjut. */
function rateLimiter({ cooldownMs = 3000 } = {}) {
  const terakhir = new Map();
  return function boleh(userId) {
    const now = Date.now();
    const prev = terakhir.get(userId) || 0;
    if (now - prev < cooldownMs) return false;
    terakhir.set(userId, now);
    return true;
  };
}

module.exports = { parse, tokenize, rateLimiter };

if (require.main === module) {
  const aliases = { h: 'hunt', p: 'ping' };
  console.log(parse('.hunt daora "solo run"', { aliases }));
  console.log(parse('.h daora', { aliases }));
  const boleh = rateLimiter({ cooldownMs: 1000 });
  console.log('rate limit #1:', boleh('u1'), '| #2 langsung:', boleh('u1'));
}
