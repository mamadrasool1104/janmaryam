import { PIECES } from './pieces.js';

export const goalProgress = (s, g) =>
    g.type === 'build' ? s.built[g.level] : g.type === 'rocks' ? s.broken : s.score;

export function goalText(g, fa) {
    if (g.type === 'build') return `${fa(g.count)} «${PIECES[g.level].name}» بساز`;
    if (g.type === 'rocks') return `${fa(g.count)} سنگ خرد کن`;
    return `${fa(g.count)} امتیاز بگیر`;
}

export const stars = (moves, limit) => (moves <= limit * 0.65 ? 3 : moves <= limit * 0.85 ? 2 : 1);
