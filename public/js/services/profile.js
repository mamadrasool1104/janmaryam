// پیشرفت بازیکن: ذخیره‌ی محلی + همگام‌سازی ابری
import { CONFIG } from '../config.js';
import { eitaa } from './eitaa.js';
import { api } from './api.js';
import { mergeProfiles } from '../core/merge.js';

const key = () => 'abadi:' + eitaa.user().id;

const fresh = () => ({
    v: 1, coins: CONFIG.startCoins, tools: { ...CONFIG.startTools }, best: 0, top: 1, games: 0,
    missions: {}, daily: null, gift: { day: '', streak: 0 }, claimed: [], sound: true, tutorial: false,
    run: null, savedAt: 0
});

let data = fresh();
let timer = 0;

export const profile = {
    get data() { return data; },
    load() {
        try { data = { ...fresh(), ...JSON.parse(localStorage.getItem(key()) || '{}') }; } catch (e) { data = fresh(); }
        return data;
    },
    save() {
        data.savedAt = Date.now();
        try { localStorage.setItem(key(), JSON.stringify(data)); } catch (e) { /* حافظه پر یا خصوصی */ }
        clearTimeout(timer);
        timer = setTimeout(() => api.putSave(data), 4000); // نوشتن‌های پشت‌سرهم یکی می‌شوند
    },
    async sync() {
        const remote = await api.getSave();
        if (!remote) return false;
        data = { ...fresh(), ...mergeProfiles(data, remote) };
        this.save();
        return true;
    }
};
