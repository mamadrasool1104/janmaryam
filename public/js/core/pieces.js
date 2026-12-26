// تعریف مهره‌ها. عدد ۱ تا ۹ = مرحله‌ی آبادانی؛ دو مهره‌ی ویژه: سنگ و قنات.
export const ROCK = 10;
export const WATER = 11;
export const MAX_LEVEL = 9;

export const PIECES = {
    1: { name: 'بذر', note: 'اولین امید کویر', points: 5 },
    2: { name: 'نهال', note: 'سه بذر که جان گرفتند', points: 20 },
    3: { name: 'نخل', note: 'سایه و خرما', points: 60 },
    4: { name: 'کلبه', note: 'اولین خانه‌ی کاهگلی', points: 180 },
    5: { name: 'خانه‌ی حیاط‌دار', note: 'حوض فیروزه‌ای وسط حیاط', points: 500 },
    6: { name: 'بازارچه', note: 'کاروان‌ها اینجا می‌ایستند', points: 1400 },
    7: { name: 'بادگیر', note: 'خنکای باد در دل تابستان', points: 4000 },
    8: { name: 'گنبد فیروزه', note: 'از فرسنگ‌ها دورتر پیداست', points: 11000 },
    9: { name: 'کاخ آبادی', note: 'کویر حالا شهر است', points: 30000 },
    [ROCK]: { name: 'سنگ', note: 'سه سنگ کنار هم خرد می‌شوند', points: 40 },
    [WATER]: { name: 'قنات', note: 'جای خالیِ هر سه‌تایی را پر می‌کند', points: 0 }
};
