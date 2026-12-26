// ارتباط با توابع سرور. هر خطایی یعنی «فعلاً آفلاین»؛ بازی هیچ‌وقت متوقف نمی‌شود.
import { CONFIG } from '../config.js';
import { eitaa } from './eitaa.js';

async function call(path, options = {}) {
    if (!eitaa.initData()) return null;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    try {
        const res = await fetch(CONFIG.apiBase + path, {
            ...options, signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json', 'X-Eitaa-Init-Data': eitaa.initData() }
        });
        const body = await res.json();
        return body && body.ok ? body : null;
    } catch (e) {
        return null;
    } finally {
        clearTimeout(t);
    }
}

export const api = {
    getSave: async () => { const r = await call('/api/save'); return r && r.save; },
    putSave: save => call('/api/save', { method: 'PUT', body: JSON.stringify({ save }) }),
    submitDaily: (day, actions, name) => call('/api/daily', { method: 'POST', body: JSON.stringify({ day, actions, name }) }),
    leaderboard: day => call('/api/daily?day=' + encodeURIComponent(day))
};
