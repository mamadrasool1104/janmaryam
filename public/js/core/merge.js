// ادغام دو نسخه‌ی ذخیره (گوشی و سرور): نسخه‌ی تازه‌تر پایه است و رکوردها هرگز کم نمی‌شوند.
export function mergeProfiles(a, b) {
    if (!a || !a.savedAt) return b || a;
    if (!b || !b.savedAt) return a;
    const [newer, older] = a.savedAt >= b.savedAt ? [a, b] : [b, a];
    const missions = { ...older.missions };
    for (const [id, st] of Object.entries(newer.missions || {})) missions[id] = Math.max(st, missions[id] || 0);
    return {
        ...newer,
        missions,
        best: Math.max(a.best || 0, b.best || 0),
        top: Math.max(a.top || 1, b.top || 1),
        games: Math.max(a.games || 0, b.games || 0),
        claimed: [...new Set([...(a.claimed || []), ...(b.claimed || [])])]
    };
}
