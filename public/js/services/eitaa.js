// همه‌ی تماس‌ها با SDK ایتا از این فایل می‌گذرد؛ بیرون از ایتا بی‌صدا نادیده گرفته می‌شود.
const app = () => (window.Eitaa && window.Eitaa.WebApp) || null;

export const eitaa = {
    init() {
        const a = app();
        if (!a) return;
        try { a.ready(); a.expand(); } catch (e) { /* نسخه‌ی قدیمی */ }
    },
    initData: () => (app() && app().initData) || '',
    user() {
        const u = app() && app().initDataUnsafe && app().initDataUnsafe.user;
        return u ? { id: String(u.id ?? u.user_id ?? 'guest'), name: u.first_name || 'کدخدا' } : { id: 'guest', name: 'کدخدا' };
    },
    haptic(kind = 'light') {
        try {
            const h = app() && app().HapticFeedback;
            if (h) kind === 'success' ? h.notificationOccurred('success') : h.impactOccurred(kind);
        } catch (e) { /* پشتیبانی نمی‌شود */ }
    },
    openLink(url) {
        try { if (app() && app().openLink) return app().openLink(url); } catch (e) { /* ادامه */ }
        window.open(url, '_blank', 'noopener');
    },
    backButton(visible, handler) {
        const b = app() && app().BackButton;
        if (!b) return;
        try {
            if (this._back) b.offClick(this._back);
            this._back = handler;
            if (visible) { b.onClick(handler); b.show(); } else b.hide();
        } catch (e) { /* پشتیبانی نمی‌شود */ }
    }
};
