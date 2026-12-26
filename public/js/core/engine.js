// موتور بازی: بدون DOM و بدون وابستگی؛ هم مرورگر و هم سرور (بازپخش امتیاز) از همین فایل استفاده می‌کنند.
import { nextRandom } from './rng.js';
import { PIECES, ROCK, WATER, MAX_LEVEL } from './pieces.js';

export const SIZE = 6;
export const CELLS = SIZE * SIZE;

const NEIGHBORS = Array.from({ length: CELLS }, (_, i) => {
    const r = Math.floor(i / SIZE), c = i % SIZE, out = [];
    if (r > 0) out.push(i - SIZE);
    if (r < SIZE - 1) out.push(i + SIZE);
    if (c > 0) out.push(i - 1);
    if (c < SIZE - 1) out.push(i + 1);
    return out;
});
export const neighbors = i => NEIGHBORS[i];

const DEFAULT_ODDS = [[1, 68], [2, 16], [3, 4], [ROCK, 8], [WATER, 4]];

function drawPiece(s) {
    const total = s.odds.reduce((a, o) => a + o[1], 0);
    let x = nextRandom(s) * total;
    for (const [piece, weight] of s.odds) {
        if ((x -= weight) < 0) return piece;
    }
    return 1;
}

export function createGame({ seed, prefill = 6, rocks = 2, moveLimit = 0, odds = DEFAULT_ODDS } = {}) {
    const s = {
        rng: seed >>> 0, odds, cells: new Array(CELLS).fill(0), queue: [], hold: 0,
        score: 0, moves: 0, moveLimit, over: false, built: new Array(MAX_LEVEL + 1).fill(0), broken: 0
    };
    const place = piece => {
        for (let tries = 0; tries < 60; tries++) {
            const i = Math.floor(nextRandom(s) * CELLS);
            // چیدمان اولیه هیچ‌وقت خودش سه‌تایی نمی‌سازد
            if (!s.cells[i] && group(s.cells, i, piece).length < 3) { s.cells[i] = piece; return; }
        }
    };
    for (let n = 0; n < prefill; n++) place(n % 4 === 3 ? 2 : 1);
    for (let n = 0; n < rocks; n++) place(ROCK);
    for (let n = 0; n < 3; n++) s.queue.push(drawPiece(s));
    return s;
}

// خانه‌های هم‌نوعِ به‌هم‌چسبیده، با فرض اینکه مهره‌ی piece در start باشد.
export function group(cells, start, piece) {
    const seen = [start];
    for (let k = 0; k < seen.length; k++) {
        for (const j of NEIGHBORS[seen[k]]) {
            if (cells[j] === piece && !seen.includes(j)) seen.push(j);
        }
    }
    return seen;
}

// قنات به بالاترین مرحله‌ای تبدیل می‌شود که با آن سه‌تایی کامل شود.
export function resolveWater(cells, i) {
    const levels = [...new Set(NEIGHBORS[i].map(j => cells[j]))]
        .filter(v => v >= 1 && v <= MAX_LEVEL)
        .sort((a, b) => b - a);
    return levels.find(v => group(cells, i, v).length >= 3) || ROCK;
}

// پیش‌نمایش: کدام خانه‌ها با گذاشتن مهره در i ادغام می‌شوند؟
export function preview(s, i) {
    if (s.cells[i]) return [];
    let piece = s.queue[0];
    if (piece === WATER) piece = resolveWater(s.cells, i);
    const g = group(s.cells, i, piece);
    return g.length >= 3 ? g : [];
}

function mergeAt(s, i, events) {
    let chain = 0;
    for (;;) {
        const piece = s.cells[i];
        const g = group(s.cells, i, piece);
        if (g.length < 3) return;
        chain++;
        for (const j of g) s.cells[j] = 0;
        const extra = g.length - 2; // گروه بزرگ‌تر = امتیاز بیشتر
        if (piece === ROCK) {
            const points = PIECES[ROCK].points * g.length * chain;
            s.score += points;
            s.broken += g.length;
            events.push({ type: 'break', at: i, from: g, points, chain });
            return;
        }
        const level = piece + 1;
        if (level > MAX_LEVEL) {
            const points = PIECES[MAX_LEVEL].points * 3 * chain;
            s.score += points;
            events.push({ type: 'wonder', at: i, from: g, points, chain });
            return;
        }
        const points = PIECES[level].points * extra * chain;
        s.cells[i] = level;
        s.score += points;
        s.built[level]++;
        events.push({ type: 'merge', at: i, from: g, level, points, chain });
    }
}

const hasSpace = s => s.cells.includes(0);

function updateOver(s) {
    s.over = !hasSpace(s) || (s.moveLimit > 0 && s.moves >= s.moveLimit);
}

/**
 * یک حرکت را روی state اعمال می‌کند.
 * action: { a:'p', i } گذاشتن · { a:'h' } انبار · { a:'x', i } کلنگ · { a:'q' } قنات از فروشگاه
 * خروجی: آرایه‌ی رویدادها برای انیمیشن، یا null اگر حرکت مجاز نباشد.
 */
export function apply(s, action) {
    const { a, i } = action || {};
    const validCell = Number.isInteger(i) && i >= 0 && i < CELLS;
    const events = [];

    if (a === 'x') { // کلنگ حتی وقتی زمین پر است کار می‌کند
        if (!validCell || !s.cells[i] || (s.moveLimit > 0 && s.moves >= s.moveLimit)) return null;
        s.cells[i] = 0;
        events.push({ type: 'dig', at: i });
        updateOver(s);
        return events;
    }
    if (s.over) return null;

    if (a === 'h') {
        if (s.hold) { const t = s.hold; s.hold = s.queue[0]; s.queue[0] = t; }
        else { s.hold = s.queue.shift(); s.queue.push(drawPiece(s)); }
        return events;
    }
    if (a === 'q') {
        if (s.queue[0] === WATER) return null;
        s.queue[0] = WATER;
        return events;
    }
    if (a !== 'p' || !validCell || s.cells[i]) return null;

    let piece = s.queue.shift();
    s.queue.push(drawPiece(s));
    if (piece === WATER) piece = resolveWater(s.cells, i);
    s.cells[i] = piece;
    s.moves++;
    events.push({ type: 'place', at: i, piece });
    mergeAt(s, i, events);
    updateOver(s);
    return events;
}

export const clone = s => ({ ...s, cells: s.cells.slice(), queue: s.queue.slice(), built: s.built.slice() });
