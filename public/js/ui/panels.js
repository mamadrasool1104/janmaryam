// برگه‌ها: دفتر آبادی، فروشگاه، رتبه‌بندی، راهنما و اشتراک
import { PIECES, MAX_LEVEL, ROCK, WATER } from '../core/pieces.js';
import { CONFIG } from '../config.js';
import { profile } from '../services/profile.js';
import { api } from '../services/api.js';
import { eitaa } from '../services/eitaa.js';
import { play } from '../services/audio.js';
import { art } from './art.js';
import { $, fa, esc, sheet, toast } from './dom.js';

const row = (piece, locked) => `<li class="row ${locked ? 'is-locked' : ''}">${art(piece)}<div><b>${locked ? 'ناشناخته' : PIECES[piece].name}</b>
    <small>${locked ? 'سه‌تا از مرحله‌ی قبل را کنار هم بگذار' : PIECES[piece].note}</small></div></li>`;

export function showCollection() {
    const top = profile.data.top;
    sheet({ title: 'دفتر آبادی', html: `<ul class="list">${Array.from({ length: MAX_LEVEL }, (_, n) => row(n + 1, n + 1 > top)).join('')}</ul>` });
}

export function showHelp() {
    sheet({
        title: 'راهنما',
        html: `<div class="recipe">${art(1)}${art(1)}${art(1)}<span>می‌شود</span>${art(2)}</div>
            <p>سه مهره‌ی یکسانِ چسبیده (افقی یا عمودی) یکی می‌شوند. ادغام‌های پشت‌سرهم امتیاز چندبرابر دارند.</p>
            <ul class="list">${row(ROCK)}${row(WATER)}</ul>
            <p>«انبار» یک مهره را برای بعد نگه می‌دارد. کلنگ یک خانه را خالی می‌کند. ابزارها در چالش روزانه خاموش‌اند تا رقابت برابر باشد.</p>`
    });
}

export function showShop(onChange = () => {}) {
    const d = profile.data;
    const items = [['dig', 'کلنگ', 'یک خانه را خالی می‌کند'], ['water', 'قنات', 'مهره‌ی فعلی را قنات می‌کند'], ['undo', 'برگشت', 'آخرین حرکت را پس می‌گیرد']];
    sheet({
        title: 'بازار',
        html: `<p>${fa(d.coins)} سکه داری.</p><ul class="list">${items.map(([k, name, note]) =>
            `<li class="row"><div><b>${name} (${fa(d.tools[k])})</b><small>${note}</small></div>
             <button type="button" class="btn btn--gold" data-buy="${k}">${fa(CONFIG.prices[k])} سکه</button></li>`).join('')}</ul>
            <h3>سکه‌ی رایگان</h3><ul class="list">${CONFIG.channels.map(c =>
            `<li class="row"><div><b>${esc(c.name)}</b><small>${fa(c.reward)} سکه، یک‌بار</small></div>
             <button type="button" class="btn btn--tile" data-channel="${c.id}" ${d.claimed.includes(c.id) ? 'disabled' : ''}>${d.claimed.includes(c.id) ? 'گرفتی' : 'دیدن کانال'}</button></li>`).join('')}</ul>`,
        onOpen(root) {
            $('.sheet__body', root).onclick = e => {
                const buy = e.target.closest('[data-buy]'), ch = e.target.closest('[data-channel]');
                if (buy) {
                    const k = buy.dataset.buy;
                    if (d.coins < CONFIG.prices[k]) { play('no'); return toast('سکه کافی نیست'); }
                    d.coins -= CONFIG.prices[k];
                    d.tools[k]++;
                } else if (ch) {
                    const c = CONFIG.channels.find(x => x.id === ch.dataset.channel);
                    if (d.claimed.includes(c.id)) return;
                    eitaa.openLink('https://eitaa.com/' + c.username);
                    d.claimed.push(c.id);
                    d.coins += c.reward;
                } else return;
                play('tap');
                profile.save();
                onChange();
                showShop(onChange);
            };
        }
    });
}

export async function showLeaderboard(day) {
    sheet({ title: 'رتبه‌بندی امروز', html: '<p>در حال دریافت…</p>' });
    const d = profile.data.daily;
    // اگر ارسال قبلی ناموفق بوده، دوباره بفرست
    if (d && d.day === day && d.done) await api.submitDaily(day, d.log, eitaa.user().name);
    const res = await api.leaderboard(day);
    if ($('#sheet').hidden) return;
    const html = !res ? '<p>رتبه‌بندی در دسترس نیست. بازی را از داخل ایتا باز کن و اتصال اینترنت را بررسی کن.</p>'
        : !res.top.length ? '<p>هنوز کسی امروز امتیاز ثبت نکرده. اولین نفر باش.</p>'
        : `<ol class="board-list">${res.top.map((r, i) => `<li class="${r.me ? 'is-me' : ''}"><span>${fa(i + 1)}</span><b>${esc(r.name)}</b><span>${fa(r.score)}</span></li>`).join('')}</ol>
           ${res.me ? `<p>رتبه‌ی تو: ${fa(res.me.rank)}</p>` : ''}`;
    sheet({ title: 'رتبه‌بندی امروز', html });
}

export async function shareResult(d) {
    const text = `امروز در «آبادی» از کویر ${fa(d.score)} امتیاز شهر ساختم. تو می‌تونی بیشتر بسازی؟ ${CONFIG.shareLink}`.trim();
    try {
        if (navigator.share) return await navigator.share({ text });
        await navigator.clipboard.writeText(text);
        toast('متن کپی شد؛ در گفت‌وگو بچسبان');
    } catch (e) {
        if (e.name !== 'AbortError') sheet({ title: 'اشتراک نتیجه', html: `<p>این متن را کپی کن:</p><p class="copy">${esc(text)}</p>` });
    }
}
