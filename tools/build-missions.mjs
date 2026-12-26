// سقف حرکت هر مأموریت را از روی بازی ربات حساب می‌کند و missions.js را می‌سازد.
//   node tools/build-missions.mjs
import { writeFileSync } from 'node:fs';
import { createGame, apply } from '../public/js/core/engine.js';
import { goalProgress } from '../public/js/core/goals.js';
import { bestMove } from '../tests/bot.mjs';

const chapters = ['لب کویر', 'کنار قنات', 'راه کاروان', 'شهر فیروزه'];
// [نوع, مرحله, تعداد, پر بودن اولیه, سنگ]
const plan = [
    ['build', 2, 2, 6, 0], ['build', 2, 4, 6, 1], ['build', 3, 1, 8, 1], ['rocks', 0, 3, 8, 5], ['score', 0, 600, 8, 2], ['build', 3, 3, 8, 2],
    ['build', 4, 1, 10, 2], ['rocks', 0, 6, 8, 7], ['score', 0, 1500, 10, 2], ['build', 3, 6, 10, 3], ['build', 4, 2, 10, 3], ['build', 4, 3, 10, 3],
    ['build', 5, 1, 10, 3], ['score', 0, 3500, 10, 3], ['rocks', 0, 9, 10, 8], ['build', 4, 5, 12, 3], ['build', 5, 2, 10, 3], ['score', 0, 6000, 12, 4],
    ['build', 5, 3, 12, 4], ['rocks', 0, 12, 12, 9], ['score', 0, 9000, 12, 4], ['build', 6, 1, 10, 3], ['score', 0, 14000, 12, 4], ['build', 6, 2, 10, 2]
];

const missions = plan.map(([type, level, count, prefill, rocks], n) => {
    const goal = { type, level, count };
    const runs = [];
    for (let k = 0; k < 40 && runs.length < 9; k++) {
        const seed = 7000 + n * 101 + k * 13;
        const s = createGame({ seed, prefill, rocks });
        while (!s.over && goalProgress(s, goal) < count) {
            const acts = bestMove(s, type === 'build' ? level : 0);
            if (!acts) break;
            for (const a of acts) apply(s, a);
        }
        if (goalProgress(s, goal) >= count) runs.push({ seed, moves: s.moves });
    }
    if (!runs.length) throw new Error('mission ' + (n + 1) + ' unsolved');
    // سید با سختیِ میانه
    runs.sort((a, b) => a.moves - b.moves);
    const mid = runs[Math.floor(runs.length / 2)];
    // اول سفر جای نفس بیشتری دارد، آخرش کمتر
    const slack = 1.7 - (n / plan.length) * 0.45;
    return { id: n + 1, chapter: chapters[Math.floor(n / 6)], goal, seed: mid.seed, prefill, rocks,
        moveLimit: Math.ceil(mid.moves * slack) + 2, botMoves: mid.moves, reward: 40 + n * 10 };
});

writeFileSync(new URL('../public/js/core/missions.js', import.meta.url),
    '// ساخته‌شده با tools/build-missions.mjs — دستی ویرایش نکنید.\nexport const MISSIONS = [\n' +
    missions.map(m => '    ' + JSON.stringify(m)).join(',\n') + '\n];\n');
console.log(missions.map(m => `${m.id}:${m.botMoves}/${m.moveLimit}`).join('  '));
