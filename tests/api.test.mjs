// تست توابع سرور. اول سرور محلی را بالا بیاورید (docs/DEPLOY.md) و بعد:
//   node tests/api.test.mjs
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
import { createDaily, dayKey } from '../public/js/core/daily.js';
import { apply } from '../public/js/core/engine.js';
import { bestMove } from './bot.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:8788';
const TOKEN = process.env.TOKEN || '123456:TEST_TOKEN';

function initData(id, name) {
    const fields = { auth_date: String(Math.floor(Date.now() / 1000)), user: JSON.stringify({ id, first_name: name }) };
    const check = Object.keys(fields).sort().map(k => `${k}=${fields[k]}`).join('\n');
    const secret = createHmac('sha256', 'WebAppData').update(TOKEN).digest();
    return new URLSearchParams({ ...fields, hash: createHmac('sha256', secret).update(check).digest('hex') }).toString();
}
const call = async (path, who, method = 'GET', body) => {
    const res = await fetch(BASE + path, { method, headers: { 'X-Eitaa-Init-Data': who, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    return { status: res.status, ...(await res.json()) };
};

const user = initData(Math.floor(Math.random() * 1e9), 'آزمایشی');
const day = dayKey(), s = createDaily(day), actions = [];
while (!s.over) for (const a of bestMove(s)) { apply(s, a); actions.push(a); }

assert.equal((await call('/api/save', '')).status, 401);
assert.equal((await call('/api/save', user + 'x')).status, 401);
assert.equal((await call('/api/save', user)).save, null);
const save = { v: 1, savedAt: Date.now(), best: 500, missions: { 1: 2 }, claimed: [] };
assert.equal((await call('/api/save', user, 'PUT', { save })).status, 200);
assert.equal((await call('/api/save', user)).save.best, 500);
assert.equal((await call('/api/save', user, 'PUT', { save: { hi: 1 } })).status, 400);

assert.equal((await call('/api/daily', user, 'POST', { day, actions: actions.slice(0, 5) })).status, 400); // نیمه‌تمام
assert.equal((await call('/api/daily', user, 'POST', { day: '2020-01-01', actions })).status, 400);
const sent = await call('/api/daily', user, 'POST', { day, actions, score: 999999 });
assert.equal(sent.score, s.score); // امتیاز ادعایی نادیده گرفته می‌شود
const rank = await call('/api/daily?day=' + day, user);
assert.equal(rank.me.score, s.score);
assert.ok(rank.top.some(r => r.me));
assert.ok(!JSON.stringify(rank).includes('user_id'));
console.log('همه‌ی تست‌های API گذشت ✔');
