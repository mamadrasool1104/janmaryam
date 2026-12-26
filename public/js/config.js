// تنظیمات قابل ویرایش — برای تغییر اقتصاد و لینک‌ها فقط همین فایل را باز کنید.
export const CONFIG = {
    version: '1.0.0',
    // لینک مینی‌اپ خودتان را بگذارید تا در متن «اشتراک نتیجه» بیاید.
    shareLink: '',
    // آدرس API؛ خالی = همان دامنه‌ی بازی
    apiBase: '',
    startCoins: 300,
    startTools: { dig: 2, water: 2, undo: 3 },
    prices: { dig: 150, water: 250, undo: 80 },
    coinsPerScore: 50,            // هر چند امتیاز = ۱ سکه
    dailyCoins: 120,              // جایزه‌ی تمام کردن چالش روزانه
    streakGifts: [50, 75, 100, 125, 150, 200, 400],
    // کانال‌های پشتیبان: هر کدام فقط یک‌بار سکه می‌دهد
    channels: [
        { id: 'razak_plus', name: 'رازک', username: 'RazakPlus', reward: 500 },
        { id: 'tech_nour', name: 'تِک‌نور', username: 'Tech_nour', reward: 500 }
    ]
};
