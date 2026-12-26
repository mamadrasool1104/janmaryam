// صداها با Web Audio ساخته می‌شوند؛ هیچ فایل صوتی دانلود نمی‌شود.
import { profile } from './profile.js';
let ctx;

function tone(freq, start, dur, type = 'triangle', vol = 0.12) {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
}

// گام شور-مانند؛ هر زنجیره یک پله بالاتر می‌رود
const SCALE = [294, 320, 349, 392, 440, 466, 523, 587, 640, 698];

export function play(kind, step = 0) {
    if (!profile.data.sound) return;
    try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        if (kind === 'place') tone(196, 0, 0.12, 'sine', 0.16);
        else if (kind === 'merge') [0, 2, 4].forEach((k, n) => tone(SCALE[Math.min(k + step, 9)], n * 0.06, 0.25));
        else if (kind === 'win') [0, 2, 4, 6, 9].forEach((k, n) => tone(SCALE[k], n * 0.11, 0.4));
        else if (kind === 'no') tone(150, 0, 0.18, 'square', 0.05);
        else tone(440, 0, 0.06, 'sine', 0.07);
    } catch (e) { /* صدا در دسترس نیست */ }
}
