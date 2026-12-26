import { profile } from './services/profile.js';
import { eitaa } from './services/eitaa.js';
import { play } from './services/audio.js';
import { dayKey } from './core/daily.js';
import { $, closeSheet } from './ui/dom.js';
import { icon } from './ui/art.js';
import { renderHome, renderMissions, claimGift } from './ui/home.js';
import { initGame, startEndless, startMission, startDailyRun } from './ui/game.js';
import { showCollection, showShop, showHelp, showLeaderboard } from './ui/panels.js';

function show(name) {
    closeSheet();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('is-active', s.id === 'screen-' + name));
    eitaa.backButton(name !== 'home', nav.home);
    window.scrollTo(0, 0);
}

const nav = {
    home: () => { renderHome(); show('home'); },
    missions: () => { renderMissions(startMission); show('missions'); },
    game: () => show('game')
};

const ACTIONS = {
    free: () => startEndless(),
    daily: startDailyRun,
    journey: nav.missions,
    home: nav.home,
    collection: showCollection,
    shop: () => showShop(renderHome),
    help: showHelp,
    ranks: () => showLeaderboard(dayKey()),
    gift: claimGift,
    sound: () => { profile.data.sound = !profile.data.sound; profile.save(); renderHome(); }
};

function boot() {
    eitaa.init();
    profile.load();
    document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
    initGame(nav);
    document.addEventListener('click', e => {
        const el = e.target.closest('[data-do]');
        if (el && ACTIONS[el.dataset.do]) { play('tap'); ACTIONS[el.dataset.do](); }
    });
    nav.home();
    profile.sync().then(ok => { if (ok && $('#screen-home').classList.contains('is-active')) renderHome(); });
}

boot();
