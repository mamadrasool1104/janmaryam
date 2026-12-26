// همه‌ی تصاویر بازی با SVG کشیده می‌شوند: بدون دانلود عکس و ایموجی، تیز روی هر صفحه‌ای.
const LINE = '#3b2a22';
const svg = body => `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body}</svg>`;
const shadow = (rx = 34) => `<ellipse cx="50" cy="86" rx="${rx}" ry="8" fill="#7a4b22" opacity=".25"/>`;

// مکعب ایزومتریک: مرکز پایین (x,y)، نیم‌عرض w و ارتفاع h
const block = (x, y, w, h, light = '#e5b27a', dark = '#b97c4b', top = '#f3d3a0') => `
<path d="M${x - w} ${y - w / 2 - h}L${x} ${y - h}V${y}L${x - w} ${y - w / 2}Z" fill="${light}"/>
<path d="M${x + w} ${y - w / 2 - h}L${x} ${y - h}V${y}L${x + w} ${y - w / 2}Z" fill="${dark}"/>
<path d="M${x - w} ${y - w / 2 - h}L${x} ${y - w - h}L${x + w} ${y - w / 2 - h}L${x} ${y - h}Z" fill="${top}"/>`;

const door = (x, y, h = 14, fill = '#146f78') =>
    `<path d="M${x - 5} ${y}v${-h + 5}a5 6 0 0 1 10 -1v${h - 1}z" fill="${fill}"/>`;

const dome = (x, y, r, fill = '#1ba7a0', shine = '#7fe0d4') => `
<path d="M${x - r} ${y}C${x - r * 1.15} ${y - r * .9} ${x - r * .35} ${y - r} ${x} ${y - r * 1.5}C${x + r * .35} ${y - r} ${x + r * 1.15} ${y - r * .9} ${x + r} ${y}Z" fill="${fill}"/>
<path d="M${x - r * .7} ${y - r * .25}Q${x - r * .65} ${y - r * .8} ${x - r * .15} ${y - r * 1.05}" stroke="${shine}" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="${x}" cy="${y - r * 1.6}" r="2.6" fill="#f2a71b"/>`;

const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-3 0C-1 -14 -3 -26 2 -36L8 -34C3 -24 6 -12 4 0Z" fill="#8a5a33"/>
<g fill="#2f8f5b"><path d="M5 -36C-4 -46 -18 -44 -24 -32C-14 -38 -5 -36 5 -33Z"/><path d="M5 -36C14 -48 29 -44 33 -30C23 -37 14 -36 5 -33Z"/>
<path d="M5 -36C-2 -50 -12 -53 -22 -50C-10 -48 -2 -42 2 -34Z"/><path d="M5 -36C12 -52 22 -54 31 -50C19 -48 12 -42 8 -34Z"/></g>
<circle cx="2" cy="-32" r="3.4" fill="#c4561f"/><circle cx="9" cy="-31" r="3.4" fill="#f2a71b"/></g>`;

const ART = {
    1: () => shadow(24) + `<path d="M26 84Q50 60 74 84Z" fill="#a9713f"/><path d="M50 72C46 56 57 48 66 52C66 64 58 72 50 72Z" fill="#6fbf4a"/>
<path d="M50 72C51 62 44 54 34 56C34 66 41 72 50 72Z" fill="#4c9c3c"/>`,
    2: () => shadow(28) + `<path d="M28 85Q50 68 72 85Z" fill="#a9713f"/><path d="M47 78h6V52h-6z" fill="#8a5a33"/>
<circle cx="50" cy="42" r="19" fill="#3f9e55"/><circle cx="36" cy="54" r="12" fill="#2f8650"/><circle cx="64" cy="54" r="12" fill="#57b45c"/>
<circle cx="56" cy="36" r="6" fill="#8ed36f"/>`,
    3: () => shadow(30) + palm(48, 86, 1.45),
    4: () => shadow() + block(50, 86, 28, 24) + dome(50, 48, 15, '#d79a62', '#f6d5a8') + door(36, 77),
    5: () => shadow(40) + palm(78, 72, .95) + block(46, 82, 32, 26) + block(46, 56, 15, 15) + door(28, 72, 16)
        + `<path d="M52 72l18-9v9l-18 9z" fill="#146f78" opacity=".9"/><ellipse cx="45" cy="88" rx="13" ry="5" fill="#35c4c0" stroke="#f3d3a0" stroke-width="2"/>`,
    6: () => shadow(42) + block(50, 86, 38, 24) + dome(34, 45, 10) + dome(66, 45, 10) + dome(50, 40, 12, '#d79a62', '#f6d5a8')
        + door(24, 70, 16, '#5a3426') + door(38, 77, 16, '#5a3426')
        + `<path d="M52 66l36-18 1 8-35 18z" fill="#c4432d"/><path d="M61 61.5l7-3.5 1 8-7 3.5zm15-7.5l7-3.5 1 8-7 3.5z" fill="#fbf3e2"/>`,
    7: () => shadow(34) + block(40, 86, 26, 18) + block(62, 80, 17, 56)
        + `<g fill="#5a3426"><path d="M49 24v18l4 2V26zM56 27.5v18l4 2v-18zM64 46v-18l4-2v18zM71 42.500v-18l4-2v18z"/></g>
<path d="M45 47l17 8.500 17-8.500" stroke="#1ba7a0" stroke-width="3.500" fill="none"/>` + door(28, 78),
    8: () => shadow(42) + block(50, 88, 36, 26, '#e9c394', '#c08a5a') + block(50, 56, 22, 8, '#2d6f9f', '#1d5079', '#e9c394')
        + dome(50, 42, 24) + door(34, 77, 20, '#14345b') + door(66, 77, 20, '#14345b'),
    9: () => shadow(46) + `<circle cx="50" cy="40" r="34" fill="#ffd25e" opacity=".35"/>`
        + block(50, 90, 40, 22, '#f1d2a4', '#cc9966') + block(18, 70, 8, 34, '#2d8f9a', '#1d6673') + block(82, 70, 8, 34, '#2d8f9a', '#1d6673')
        + dome(18, 30, 9, '#f2a71b', '#ffe1a0') + dome(82, 30, 9, '#f2a71b', '#ffe1a0')
        + block(50, 66, 22, 12, '#2d6f9f', '#1d5079') + dome(50, 40, 22) + door(32, 79, 18, '#14345b') + door(68, 79, 18, '#14345b'),
    10: () => shadow(32) + `<path d="M20 80L30 52L48 40L68 48L82 76L66 87L36 88Z" fill="#8d8a94"/><path d="M30 52L48 40L52 62L36 70Z" fill="#b7b4bd"/>
<path d="M68 48L82 76L66 87L52 62Z" fill="#6d6a75"/><path d="M52 62l-6 14 8 8" stroke="${LINE}" stroke-width="2" fill="none" opacity=".5"/>`,
    11: () => shadow(34) + `<ellipse cx="50" cy="72" rx="36" ry="18" fill="#c9955f"/><ellipse cx="50" cy="70" rx="27" ry="12" fill="#14808c"/>
<path d="M50 20C62 38 68 46 68 54a18 18 0 0 1-36 0c0-8 6-16 18-34z" fill="#35c4c0"/><path d="M41 53a9 10 0 0 0 7 11" stroke="#d6fbf5" stroke-width="4" fill="none" stroke-linecap="round"/>`
};

export const art = piece => svg((ART[piece] || ART[1])());

export const ICONS = {
    back: '<path d="m9 5 7 7-7 7"/>',
    dig: '<path d="M4 20 14 10M9 5c4-2 8-1 11 3M14 6l4 4"/>',
    water: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    undo: '<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 0 6-6"/>',
    ranks: '<path d="M5 20v-7h4v7m1 0V6h4v14m1 0v-10h4v10M3 20h18"/>',
    book: '<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zm0 0v13"/>',
    shop: '<path d="M4 10h16l-1.500-5h-13zM6 10v9h12v-9M10 19v-5h4v5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .9-1 1.700M12 17h.01"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9zM17 9c1.500 1.500 1.500 4.500 0 6"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 10l4 4m0-4-4 4"/>'
};
export const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
