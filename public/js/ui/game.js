// صفحه‌ی بازی: آزاد، سفر (مأموریت) و چالش روزانه
import { createGame, apply, preview, clone, CELLS } from '../core/engine.js';
import { PIECES, WATER } from '../core/pieces.js';
import { createDaily, replayDaily, dayKey, DAILY_MOVES } from '../core/daily.js';
import { MISSIONS } from '../core/missions.js';
import { goalProgress, goalText, stars } from '../core/goals.js';
import { CONFIG } from '../config.js';
import { profile } from '../services/profile.js';
import { api } from '../services/api.js';
import { eitaa } from '../services/eitaa.js';
import { play } from '../services/audio.js';
import { art, icon } from './art.js';
import { $, fa, sheet, toast } from './dom.js';
import { showLeaderboard, shareResult, showShop } from './panels.js';

let game = null;      // { mode, state, mission, log, history, digging }
let nav = null;       // { home, missions }
let busy = false;

export function initGame(navigation) {
    nav = navigation;
    const board = $('#board');
    board.innerHTML = Array.from({ length: CELLS }, (_, i) =>
        `<button type="button" class="cell" data-i="${i}"></button>`).join('');
    board.addEventListener('click', e => { const c = e.target.closest('.cell'); if (c) onCell(+c.dataset.i); });
    board.addEventListener('pointerover', e => showPreview(e.target.closest('.cell')));
    board.addEventListener('pointerleave', () => showPreview(null));
    $('#hold').onclick = () => act({ a: 'h' });
    $('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) useTool(b.dataset.tool); });
}

export function startEndless(restart = false) {
    const saved = !restart && profile.data.run;
    const state = saved || createGame({ seed: (Math.random() * 2 ** 32) >>> 0 });
    open({ mode: 'free', state: clone(state) });
}

export function startMission(id) {
    const mission = MISSIONS[id - 1];
    const { seed, prefill, rocks, moveLimit } = mission;
    open({ mode: 'mission', mission, state: createGame({ seed, prefill, rocks, moveLimit }) });
}

export function startDailyRun() {
    const day = dayKey();
    const d = profile.data.daily;
    if (d && d.day === day && d.done) return showDailyResult(d);
    // ادامه‌ی تلاش نیمه‌تمام: هر روز فقط یک تلاش
    const log = d && d.day === day ? d.log.slice() : [];
    const state = replayDaily(day, log) || createDaily(day);
    open({ mode: 'daily', day, log, state });
}

function open(next) {
    game = { history: [], digging: false, ...next };
    busy = false;
    $('#tools').hidden = game.mode === 'daily';
    nav.game();
    render();
    if (game.state.over) finish();
    else if (!profile.data.tutorial) tutorial();
}

function tutorial() {
    sheet({
        title: 'سه‌تا کنار هم',
        html: `<div class="recipe">${art(1)}${art(1)}${art(1)}<span>می‌شود</span>${art(2)}</div>
            <p>روی خانه‌ی خالی بزن تا مهره‌ی «حالا» آنجا بنشیند. سه مهره‌ی یکسانِ چسبیده به هم، سازه‌ای بزرگ‌تر می‌سازند.</p>
            <p>مهره‌ای که به کارت نمی‌آید را در «انبار» نگه دار. نگذار زمین پر شود.</p>`,
        actions: [{ label: 'شروع آبادانی', kind: 'btn--gold', run: () => { profile.data.tutorial = true; profile.save(); } }]
    });
}

function showPreview(cell) {
    const marks = cell && game && !game.digging && !game.state.over ? preview(game.state, +cell.dataset.i) : [];
    document.querySelectorAll('#board .cell').forEach((c, i) => c.classList.toggle('will-merge', marks.includes(i)));
}

function onCell(i) {
    if (!game || busy) return;
    if (game.digging) {
        if (!game.state.cells[i]) return toast('یک خانه‌ی پر را برای کلنگ انتخاب کن');
        remember();
        const ev = apply(game.state, { a: 'x', i });
        if (!ev) return;
        profile.data.tools.dig--;
        game.digging = false;
        return after(ev);
    }
    if (game.state.cells[i]) { play('no'); return; }
    act({ a: 'p', i });
}

function act(action) {
    if (!game || busy || game.state.over) return;
    if (action.a === 'p') remember();
    const ev = apply(game.state, action);
    if (!ev) return;
    if (game.mode === 'daily') game.log.push(action);
    if (action.a === 'h') { play('tap'); persist(); return render(); }
    after(ev);
}

function remember() {
    game.history.push(clone(game.state));
    if (game.history.length > 5) game.history.shift();
}

function after(events) {
    const merges = events.filter(e => e.type !== 'place' && e.type !== 'dig');
    for (const e of merges) if (e.level) profile.data.top = Math.max(profile.data.top, e.level);
    persist();
    render(events);
    if (merges.length) { play('merge', merges.length - 1); eitaa.haptic('medium'); }
    else { play('place'); eitaa.haptic('light'); }
    if (game.mode === 'mission' && goalProgress(game.state, game.mission.goal) >= game.mission.goal.count) return later(winMission);
    if (game.state.over) later(finish);
}

const later = fn => { busy = true; const g = game; setTimeout(() => { if (game === g) { busy = false; fn(); } }, 550); };

function persist() {
    const d = profile.data;
    if (game.mode === 'free') {
        d.run = clone(game.state); // زمین پر هم نگه داشته می‌شود تا سکه‌ی آخر بازی گم نشود
        d.best = Math.max(d.best, game.state.score);
    } else if (game.mode === 'daily') {
        d.daily = { day: game.day, log: game.log, score: game.state.score, done: game.state.over };
    }
    profile.save();
}

function useTool(tool) {
    if (!game || busy) return;
    const tools = profile.data.tools;
    if (tool === 'dig' && game.digging) { game.digging = false; render(); if (game.state.over) finish(); return; }
    if (!tools[tool]) return showShop(render);
    if (tool === 'dig') { game.digging = true; render(); return toast('خانه‌ای را که می‌خواهی خالی شود بزن'); }
    if (tool === 'water') {
        if (!apply(game.state, { a: 'q' })) return toast(game.state.queue[0] === WATER ? 'مهره‌ی فعلی قنات است' : 'بازی تمام شده');
        tools.water--;
    } else {
        const prev = game.history.pop();
        if (!prev) return toast('حرکتی برای برگشت نیست');
        game.state = prev;
        tools.undo--;
    }
    play('tap');
    persist();
    render();
}

function render(events = []) {
    const s = game.state;
    const changed = {};
    for (const e of events) {
        if (e.type === 'place') changed[e.at] = 'pop';
        else if (e.type === 'merge') changed[e.at] = 'grow';
    }
    document.querySelectorAll('#board .cell').forEach((c, i) => {
        const v = s.cells[i];
        c.innerHTML = v ? art(v) + (v <= 9 ? `<b>${fa(v)}</b>` : '') : '';
        c.className = 'cell' + (v ? ' is-full' : '') + (changed[i] ? ' ' + changed[i] : '');
        c.setAttribute('aria-label', `ردیف ${fa(Math.floor(i / 6) + 1)} ستون ${fa(i % 6 + 1)}: ${v ? PIECES[v].name : 'خالی'}`);
    });
    for (const e of events) {
        if (!e.points) continue;
        const tag = document.createElement('span');
        tag.className = 'gain';
        tag.textContent = '+' + fa(e.points);
        $('#board').children[e.at].append(tag);
    }
    $('#board').classList.toggle('is-digging', game.digging);
    $('#current').innerHTML = art(s.queue[0]);
    $('#current-name').textContent = PIECES[s.queue[0]].name;
    $('#next').innerHTML = s.queue.slice(1).map(p => `<span title="${PIECES[p].name}">${art(p)}</span>`).join('');
    $('#hold-piece').innerHTML = s.hold ? art(s.hold) : '';
    $('#score').textContent = fa(s.score);

    const title = { free: 'آبادی آزاد', daily: 'چالش امروز' }[game.mode] || 'مأموریت ' + fa(game.mission.id);
    $('#game-title').textContent = title;
    let sub, ratio = null;
    if (game.mode === 'mission') {
        const g = game.mission.goal, done = Math.min(goalProgress(s, g), g.count);
        sub = `${goalText(g, fa)} (${fa(done)} از ${fa(g.count)})، ${fa(s.moveLimit - s.moves)} حرکت مانده`;
        ratio = done / g.count;
    } else if (game.mode === 'daily') {
        sub = `${fa(DAILY_MOVES - s.moves)} حرکت مانده`;
        ratio = s.moves / DAILY_MOVES;
    } else {
        sub = `بهترین: ${fa(profile.data.best)}`;
    }
    $('#goal').textContent = sub;
    $('#meter').hidden = ratio === null;
    $('#meter i').style.width = (ratio || 0) * 100 + '%';

    const t = profile.data.tools;
    $('#tools').innerHTML = [['dig', 'کلنگ'], ['water', 'قنات'], ['undo', 'برگشت']].map(([k, label]) =>
        `<button type="button" class="tool ${k === 'dig' && game.digging ? 'is-on' : ''}" data-tool="${k}">${icon(k)}<span>${label}</span><b>${t[k] ? fa(t[k]) : '+'}</b></button>`).join('');
}

function reward(score) {
    const coins = Math.floor(score / CONFIG.coinsPerScore);
    profile.data.coins += coins;
    profile.data.games++;
    return coins;
}

function winMission() {
    const { mission, state } = game;
    const d = profile.data;
    const got = stars(state.moves, mission.moveLimit);
    const first = !d.missions[mission.id];
    d.missions[mission.id] = Math.max(got, d.missions[mission.id] || 0);
    const coins = first ? mission.reward : 0;
    d.coins += coins;
    profile.save();
    play('win');
    eitaa.haptic('success');
    const actions = [{ label: 'فهرست سفر', run: nav.missions }];
    if (mission.id < MISSIONS.length) actions.unshift({ label: 'مأموریت بعدی', kind: 'btn--gold', run: () => startMission(mission.id + 1) });
    sheet({
        title: 'مأموریت انجام شد', closable: false,
        html: `<p class="stars">${'★'.repeat(got)}<i>${'★'.repeat(3 - got)}</i></p>
            <p>${fa(state.moves)} حرکت${coins ? `، ${fa(coins)} سکه جایزه` : ''}</p>`,
        actions
    });
}

function finish() {
    const { mode, state } = game;
    if (mode === 'mission') {
        const buttons = [
            { label: 'دوباره', kind: 'btn--gold', run: () => startMission(game.mission.id) },
            { label: 'فهرست سفر', run: nav.missions }
        ];
        return sheet({
            title: state.moves >= state.moveLimit ? 'حرکت‌ها تمام شد' : 'زمین پر شد', closable: false,
            html: `<p>هدف: ${goalText(game.mission.goal, fa)}</p>${rescueHint(state)}`,
            actions: withRescue(state, buttons)
        });
    }
    if (mode === 'daily') {
        const coins = CONFIG.dailyCoins + reward(state.score);
        profile.data.coins += CONFIG.dailyCoins;
        persist();
        api.submitDaily(game.day, game.log, eitaa.user().name);
        play('win');
        return showDailyResult(profile.data.daily, coins);
    }
    const done = () => {
        const coins = reward(state.score);
        profile.data.run = null;
        profile.save();
        return coins;
    };
    sheet({
        title: 'زمین پر شد', closable: false,
        html: `<p class="big">${fa(state.score)}</p><p>${state.score >= profile.data.best ? 'رکورد تازه‌ی تو' : 'بهترین: ' + fa(profile.data.best)}
            ، ${fa(Math.floor(state.score / CONFIG.coinsPerScore))} سکه</p>${rescueHint(state)}`,
        actions: withRescue(state, [
            { label: 'شهر تازه', kind: 'btn--gold', run: () => { done(); startEndless(true); } },
            { label: 'خانه', run: () => { done(); nav.home(); } }
        ])
    });
}

// وقتی زمین پر شده ولی کلنگ مانده، بازیکن می‌تواند ادامه دهد
const canRescue = s => profile.data.tools.dig > 0 && !(s.moveLimit && s.moves >= s.moveLimit);
const rescueHint = s => (canRescue(s) ? '<p>با کلنگ یک خانه را خالی کن و ادامه بده.</p>' : '');
const withRescue = (s, buttons) => canRescue(s)
    ? [{ label: 'ادامه با کلنگ', kind: 'btn--tile', run: () => { game.digging = true; render(); } }, ...buttons]
    : buttons;

function showDailyResult(d, coins) {
    sheet({
        title: 'چالش امروز تمام شد', closable: false,
        html: `<p class="big">${fa(d.score)}</p><p>${coins ? fa(coins) + ' سکه گرفتی. ' : ''}فردا زمین تازه‌ای منتظر توست.</p>`,
        actions: [
            { label: 'اشتراک نتیجه', kind: 'btn--gold', run: () => shareResult(d) },
            { label: 'رتبه‌بندی', kind: 'btn--tile', run: () => { nav.home(); showLeaderboard(d.day); } },
            { label: 'خانه', run: nav.home }
        ]
    });
}
