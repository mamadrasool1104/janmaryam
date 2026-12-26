// بازیکن ساده‌ی خودکار برای سنجش تعادل و قابل‌حل بودن مأموریت‌ها
import { apply, clone, neighbors, CELLS } from '../public/js/core/engine.js';

function value(s) {
    let v = 0;
    for (let i = 0; i < CELLS; i++) {
        const c = s.cells[i];
        if (!c) { v += 30; continue; }
        if (c === 10) v -= 12;
        for (const j of neighbors(i)) if (s.cells[j] === c) v += 4 + c * 2;
        if (c < 10) v += c * c * 4;
    }
    return v;
}

export function bestMove(s, goalLevel = 0) {
    let best = null;
    for (const useHold of [false, true]) {
        const base = clone(s);
        if (useHold) apply(base, { a: 'h' });
        for (let i = 0; i < CELLS; i++) {
            if (base.cells[i]) continue;
            const t = clone(base);
            apply(t, { a: 'p', i });
            let v = value(t) + (t.score - s.score) * 0.3 - (useHold ? 1 : 0);
            if (goalLevel) v += (t.built[goalLevel] - s.built[goalLevel]) * 5000;
            if (!best || v > best.v) best = { v, actions: useHold ? [{ a: 'h' }, { a: 'p', i }] : [{ a: 'p', i }] };
        }
    }
    return best && best.actions;
}
