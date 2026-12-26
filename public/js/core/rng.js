// تولیدکننده‌ی عدد تصادفی قابل‌تکرار (mulberry32).
// وضعیت داخل خود state بازی نگه داشته می‌شود تا ذخیره، «برگشت» و بازپخش سرور دقیق باشند.
export function nextRandom(state) {
    state.rng = (state.rng + 0x6D2B79F5) >>> 0;
    let t = state.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function seedFrom(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
}
