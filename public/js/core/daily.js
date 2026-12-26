// چالش روزانه: همه‌ی بازیکن‌ها در یک روز دقیقاً یک زمین و یک ترتیب مهره دارند.
import { createGame, apply } from './engine.js';
import { seedFrom } from './rng.js';

export const DAILY_MOVES = 40;

// تاریخ به وقت ایران (UTC+03:30، بدون ساعت تابستانی)
export const dayKey = (now = Date.now()) => new Date(now + 3.5 * 3600e3).toISOString().slice(0, 10);

export const createDaily = day =>
    createGame({ seed: seedFrom('abadi:' + day), prefill: 10, rocks: 3, moveLimit: DAILY_MOVES });

// بازپخش دنباله‌ی حرکت‌ها. فقط گذاشتن و انبار مجاز است (بدون ابزار).
export function replayDaily(day, actions) {
    if (!Array.isArray(actions) || actions.length > DAILY_MOVES * 4) return null;
    const s = createDaily(day);
    for (const act of actions) {
        if (!act || (act.a !== 'p' && act.a !== 'h') || apply(s, act) === null) return null;
    }
    return s;
}
