// GET /api/save → ذخیره‌ی کاربر · PUT /api/save → ادغام و ذخیره
import { requireUser } from './_lib/auth.js';
import { HttpError, json, errorResponse, readJson, requireDb, methodNotAllowed } from './_lib/http.js';
import { mergeProfiles } from '../../public/js/core/merge.js';

const read = async (db, id) => {
    const row = await db.prepare('SELECT payload FROM saves WHERE user_id = ?1').bind(id).first();
    return row ? JSON.parse(row.payload) : null;
};

export async function onRequest({ request, env }) {
    try {
        if (request.method !== 'GET' && request.method !== 'PUT') return methodNotAllowed(['GET', 'PUT']);
        const { userId } = await requireUser(request, env);
        const db = requireDb(env);
        if (request.method === 'GET') return json({ ok: true, save: await read(db, userId) });

        const body = await readJson(request, 64 * 1024);
        const incoming = body && body.save;
        if (!incoming || incoming.v !== 1 || !Number.isFinite(incoming.savedAt) || typeof incoming.missions !== 'object') {
            throw new HttpError(400, 'invalid_save');
        }
        // زمان آینده پذیرفته نمی‌شود تا یک گوشی با ساعت غلط همیشه برنده نشود
        incoming.savedAt = Math.min(incoming.savedAt, Date.now());
        const doc = mergeProfiles(await read(db, userId), incoming);
        await db.prepare('INSERT INTO saves (user_id, payload, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at')
            .bind(userId, JSON.stringify(doc), Date.now()).run();
        return json({ ok: true });
    } catch (err) {
        return errorResponse(err);
    }
}
