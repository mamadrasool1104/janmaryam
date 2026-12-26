import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, apply, group, CELLS } from '../public/js/core/engine.js';
import { createDaily, replayDaily, DAILY_MOVES } from '../public/js/core/daily.js';
import { MISSIONS } from '../public/js/core/missions.js';
import { goalProgress } from '../public/js/core/goals.js';
import { mergeProfiles } from '../public/js/core/merge.js';
import { bestMove } from './bot.mjs';

const empty = queue => ({ ...createGame({ seed: 1, prefill: 0, rocks: 0 }), queue });

test('سه‌تایی ادغام و زنجیره می‌شود', () => {
    const s = empty([1, 1, 1]);
    s.cells[0] = 1; s.cells[1] = 1; s.cells[8] = 2; s.cells[14] = 2;
    const ev = apply(s, { a: 'p', i: 2 });
    assert.equal(s.cells[2], 3);
    assert.equal(ev.filter(e => e.type === 'merge').length, 2);
});

test('قنات سه‌تایی را کامل می‌کند، وگرنه سنگ می‌شود', () => {
    const s = empty([11, 11, 1]);
    s.cells[0] = 4; s.cells[2] = 4;
    apply(s, { a: 'p', i: 1 });
    assert.equal(s.cells[1], 5);
    apply(s, { a: 'p', i: 30 });
    assert.equal(s.cells[30], 10);
});

test('حرکت غیرمجاز رد می‌شود', () => {
    const s = createGame({ seed: 5 });
    const full = s.cells.findIndex(Boolean);
    for (const bad of [{ a: 'p', i: full }, { a: 'p', i: -1 }, { a: 'p', i: CELLS }, { a: 'z' }, null]) assert.equal(apply(s, bad), null);
});

test('چیدمان اولیه سه‌تایی آماده ندارد', () => {
    for (let seed = 0; seed < 300; seed++) {
        const s = createGame({ seed, prefill: 12, rocks: 9 });
        s.cells.forEach((v, i) => v && assert.ok(group(s.cells, i, v).length < 3));
    }
});

test('بازپخش چالش روزانه همان امتیاز را می‌دهد', () => {
    const s = createDaily('2026-12-27'), log = [];
    while (!s.over) for (const a of bestMove(s)) { apply(s, a); log.push(a); }
    assert.ok(s.moves <= DAILY_MOVES);
    assert.deepEqual(replayDaily('2026-12-27', log), s);
    assert.equal(replayDaily('2026-12-27', [...log, { a: 'p', i: 0 }]), null);
    assert.equal(replayDaily('2026-12-27', [{ a: 'x', i: 0 }]), null);
});

test('هر ۲۴ مأموریت در سقف حرکت قابل حل است', () => {
    for (const m of MISSIONS) {
        const s = createGame(m);
        while (!s.over && goalProgress(s, m.goal) < m.goal.count) {
            for (const a of bestMove(s, m.goal.type === 'build' ? m.goal.level : 0)) apply(s, a);
        }
        assert.ok(goalProgress(s, m.goal) >= m.goal.count, 'mission ' + m.id);
    }
});

test('ادغام ذخیره‌ها رکورد را کم نمی‌کند', () => {
    const m = mergeProfiles({ savedAt: 1, best: 900, missions: { 1: 3 }, claimed: ['a'] }, { savedAt: 2, best: 10, missions: { 1: 1 }, claimed: [] });
    assert.equal(m.best, 900);
    assert.equal(m.missions[1], 3);
    assert.deepEqual(m.claimed, ['a']);
});
