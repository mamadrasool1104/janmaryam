export const $ = (sel, root = document) => root.querySelector(sel);
export const fa = n => Number(n).toLocaleString('fa-IR');
export const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let toastTimer = 0;
export function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

// برگه‌ی پایین‌صفحه. actions: [{ label, kind, run }]
export function sheet({ title, html = '', actions = [], closable = true, onOpen }) {
    const root = $('#sheet');
    root.innerHTML = `<div class="sheet__panel" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <header class="sheet__head"><h2>${title}</h2>${closable ? '<button type="button" class="sheet__x" data-close aria-label="بستن">×</button>' : ''}</header>
        <div class="sheet__body">${html}</div><footer class="sheet__foot"></footer></div>`;
    const foot = $('.sheet__foot', root);
    for (const action of actions) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (action.kind || '');
        b.textContent = action.label;
        b.onclick = () => { closeSheet(); action.run && action.run(); };
        foot.append(b);
    }
    root.hidden = false;
    root.onclick = e => { if (closable && (e.target === root || e.target.closest('[data-close]'))) closeSheet(); };
    onOpen && onOpen(root);
}
export const closeSheet = () => { $('#sheet').hidden = true; };
