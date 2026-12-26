// Server-side verification of Eitaa mini-app launch data (Eitaa.WebApp.initData).
//
// The Eitaa Web App SDK is derived from Telegram's, and signs initData the same
// way:
//   data_check_string = every field except `hash`, as "key=value", sorted by key,
//                       joined with "\n" (values URL-decoded)
//   secret_key        = HMAC_SHA256(key = "WebAppData", message = <bot token>)
//   hash              = hex(HMAC_SHA256(key = secret_key, message = data_check_string))
//
// The bot token lives only in the EITAA_BOT_TOKEN secret of the Pages project.
// The user id the API uses always comes from the verified `user` field, never
// from anything else the client sends.

import { HttpError } from './http.js';

const enc = new TextEncoder();
// A mini-app session can stay open for days and initData is only issued at launch,
// so the default window is 7 days (override with INIT_DATA_MAX_AGE_SECONDS).
const DEFAULT_MAX_AGE = 7 * 24 * 60 * 60; // seconds
const FUTURE_SKEW = 5 * 60;           // tolerate a little clock drift
const ID_RE = /^[0-9A-Za-z_-]{1,64}$/;

async function hmac(keyBytes, message) {
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

function toHex(bytes) {
    let s = '';
    for (const b of bytes) s += b.toString(16).padStart(2, '0');
    return s;
}

function timingSafeEqualHex(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

// Same id lookup order the game always used, so existing save keys still match.
export function pickUserId(user) {
    if (!user || typeof user !== 'object') return null;
    const raw = user.id != null ? user.id : user.user_id != null ? user.user_id : user.userId != null ? user.userId : user.chat_id;
    if (raw == null || raw === '') return null;
    const id = String(raw);
    return ID_RE.test(id) ? id : null;
}

// Returns { ok: true, userId, user, authDate } or { ok: false, reason }.
export async function verifyInitData(initData, botToken, opts = {}) {
    if (!botToken) return { ok: false, reason: 'auth_not_configured' };
    if (typeof initData !== 'string' || !initData || initData.length > 8192) return { ok: false, reason: 'missing_init_data' };

    let params;
    try { params = new URLSearchParams(initData); } catch (e) { return { ok: false, reason: 'malformed_init_data' }; }

    const fields = new Map();
    for (const [k, v] of params) {
        if (fields.has(k)) return { ok: false, reason: 'malformed_init_data' }; // duplicate keys are never legitimate
        fields.set(k, v);
    }
    const hash = fields.get('hash');
    if (!hash || !/^[0-9a-fA-F]{64}$/.test(hash)) return { ok: false, reason: 'missing_hash' };
    fields.delete('hash');

    const dataCheckString = [...fields.keys()].sort().map(k => `${k}=${fields.get(k)}`).join('\n');
    const secret = await hmac(enc.encode('WebAppData'), botToken);
    const expected = toHex(await hmac(secret, dataCheckString));
    if (!timingSafeEqualHex(expected, hash.toLowerCase())) return { ok: false, reason: 'bad_signature' };

    const now = Math.floor((opts.nowMs != null ? opts.nowMs : Date.now()) / 1000);
    const authDate = Number(fields.get('auth_date'));
    if (!Number.isFinite(authDate) || authDate <= 0) return { ok: false, reason: 'missing_auth_date' };
    const maxAge = Number(opts.maxAgeSec) > 0 ? Number(opts.maxAgeSec) : DEFAULT_MAX_AGE;
    if (authDate > now + FUTURE_SKEW) return { ok: false, reason: 'auth_date_in_future' };
    if (now - authDate > maxAge) return { ok: false, reason: 'init_data_expired' };

    let user = null;
    try { user = JSON.parse(fields.get('user') || 'null'); } catch (e) { user = null; }
    const userId = pickUserId(user);
    if (!userId) return { ok: false, reason: 'no_user' };

    return { ok: true, userId, user, authDate };
}

export const INIT_DATA_HEADER = 'X-Eitaa-Init-Data';

export async function authenticate(request, env) {
    const result = await verifyInitData(
        request.headers.get(INIT_DATA_HEADER) || '',
        env && env.EITAA_BOT_TOKEN,
        { maxAgeSec: env && env.INIT_DATA_MAX_AGE_SECONDS }
    );
    return result;
}

// Throws 401/503 unless the request carries valid, fresh Eitaa launch data.
export async function requireUser(request, env) {
    const r = await authenticate(request, env);
    if (r.ok) return r;
    if (r.reason === 'auth_not_configured') throw new HttpError(503, 'auth_not_configured');
    throw new HttpError(401, r.reason);
}
