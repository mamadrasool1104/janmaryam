// رتبه‌بندی روزانه. امتیاز از کلاینت پذیرفته نمی‌شود:
// سرور حرکت‌ها را با همان موتور بازی دوباره اجرا می‌کند و خودش امتیاز را حساب می‌کند.
import { requireUser } from './_lib/auth.js';
import { HttpError, json, errorResponse, readJson, requireDb, methodNotAllowed } from './_lib/http.js';
import { replayDaily, dayKey } from '../../public/js/core/daily.js';

const validDay = day => /^\d{4}-\d{2}-\d{2}$/.test(day || '');

async function submit(request, db, userId, user) {
    const body = await readJson(request, 16 * 1024);
    const { day, actions } = body || {};
    // فقط امروز و دیروز (برای بازیِ نزدیک نیمه‌شب)
    if (day !== dayKey() && day !== dayKey(Date.now() - 86400e3)) throw new HttpError(400, 'day_closed');
    const state = replayDaily(day, actions);
    if (!state || !state.over) throw new HttpError(400, 'invalid_replay');
    const name = String(user.first_name || 'کدخدا').replace(/[\u0000-\u001f\u202a-\u202e]/g, '').slice(0, 24);
    // فقط اولین تلاش هر روز ثبت می‌شود
    await db.prepare('INSERT OR IGNORE INTO daily_scores (day, user_id, name, score, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
        .bind(day, userId, name, state.score, Date.now()).run();
    return json({ ok: true, score: state.score });
}

async function ranking(request, db, userId) {
    const day = new URL(request.url).searchParams.get('day');
    if (!validDay(day)) throw new HttpError(400, 'invalid_day');
    const { results } = await db.prepare('SELECT user_id, name, score FROM daily_scores WHERE day = ?1 ORDER BY score DESC, created_at LIMIT 20').bind(day).all();
    const mine = await db.prepare('SELECT score, created_at FROM daily_scores WHERE day = ?1 AND user_id = ?2').bind(day, userId).first();
    let me = null;
    if (mine) {
        const above = await db.prepare('SELECT COUNT(*) AS n FROM daily_scores WHERE day = ?1 AND (score > ?2 OR (score = ?2 AND created_at < ?3))')
            .bind(day, mine.score, mine.created_at).first();
        me = { rank: above.n + 1, score: mine.score };
    }
    // شناسه‌ی کاربران دیگر به کلاینت فرستاده نمی‌شود
    return json({ ok: true, top: results.map(r => ({ name: r.name, score: r.score, me: r.user_id === userId })), me });
}

export async function onRequest({ request, env }) {
    try {
        if (request.method !== 'GET' && request.method !== 'POST') return methodNotAllowed(['GET', 'POST']);
        const { userId, user } = await requireUser(request, env);
        const db = requireDb(env);
        return request.method === 'GET' ? await ranking(request, db, userId) : await submit(request, db, userId, user);
    } catch (err) {
        return errorResponse(err);
    }
}
