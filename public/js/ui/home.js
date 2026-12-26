// خانه و فهرست سفر
import { MISSIONS } from '../core/missions.js';
import { goalText } from '../core/goals.js';
import { dayKey } from '../core/daily.js';
import { CONFIG } from '../config.js';
import { profile } from '../services/profile.js';
import { play } from '../services/audio.js';
import { art, icon } from './art.js';
import { $, fa, toast } from './dom.js';

// منظره‌ی خانه با پیشرفت بازیکن آباد می‌شود
const PLOTS = [3, 6, 2, 8, 4, 9, 5, 7, 1];

export function renderHome() {
    const d = profile.data;
    $('#coins').textContent = fa(d.coins);
    $('#skyline').innerHTML = PLOTS.map(l => `<span class="plot plot--${l} ${l > d.top ? 'is-empty' : ''}">${l > d.top ? '' : art(l)}</span>`).join('');
    $('#free-sub').textContent = d.run ? `ادامه‌ی شهر، ${fa(d.run.score)} امتیاز` : d.best ? `رکورد: ${fa(d.best)}` : 'تا وقتی جا هست بساز';
    const today = d.daily && d.daily.day === dayKey() ? d.daily : null;
    $('#daily-sub').textContent = today ? (today.done ? `امروز: ${fa(today.score)}` : 'نیمه‌تمام') : 'یک زمین برای همه';
    const done = Object.keys(d.missions).length;
    $('#journey-sub').textContent = `${fa(done)} از ${fa(MISSIONS.length)} مأموریت`;
    const claimed = d.gift.day === dayKey();
    $('#gift').textContent = claimed ? `هدیه‌ی امروز را گرفتی، ${fa(d.gift.streak)} روز پیاپی` : 'گرفتن هدیه‌ی امروز';
    $('#gift').disabled = claimed;
    $('#sound').innerHTML = icon(d.sound ? 'sound' : 'mute');
}

export function claimGift() {
    const d = profile.data, today = dayKey();
    if (d.gift.day === today) return;
    const yesterday = dayKey(Date.now() - 86400e3);
    const streak = d.gift.day === yesterday ? d.gift.streak + 1 : 1;
    const amount = CONFIG.streakGifts[(streak - 1) % CONFIG.streakGifts.length];
    d.gift = { day: today, streak };
    d.coins += amount;
    profile.save();
    play('win');
    toast(`${fa(amount)} سکه گرفتی`);
    renderHome();
}

export function renderMissions(onPick) {
    const d = profile.data;
    const open = id => id === 1 || d.missions[id - 1];
    let chapter = '';
    $('#mission-list').innerHTML = MISSIONS.map(m => {
        const head = m.chapter === chapter ? '' : `<h2>${(chapter = m.chapter)}</h2>`;
        const got = d.missions[m.id] || 0;
        return `${head}<button type="button" class="mission ${got ? 'is-done' : ''}" data-mission="${m.id}" ${open(m.id) ? '' : 'disabled'}>
            <span class="mission__n">${fa(m.id)}</span><span class="mission__goal">${goalText(m.goal, fa)}<small>در ${fa(m.moveLimit)} حرکت</small></span>
            <span class="mission__stars">${got ? '★'.repeat(got) : ''}</span></button>`;
    }).join('');
    $('#mission-list').onclick = e => { const b = e.target.closest('[data-mission]'); if (b) onPick(+b.dataset.mission); };
}
