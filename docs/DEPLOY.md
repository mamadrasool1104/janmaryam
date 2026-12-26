# انتشار روی Cloudflare Pages

1. دیتابیس D1 بسازید: `npx wrangler d1 create abadi-db`
2. محتوای `migrations/0001_init.sql` را در Console دیتابیس اجرا کنید.
3. پروژه‌ی Pages بسازید. **Build command:** خالی · **Output directory:** `public`
   (پوشه‌ی `functions` باید در ریشه‌ی مخزن بماند.)
4. Settings → Bindings → D1 با نام دقیق `DB`
5. Settings → Variables → Secret با نام `EITAA_BOT_TOKEN` (توکن ربات بازی)
6. دوباره Deploy کنید و آدرس را به‌عنوان مینی‌اپ در ایتا ثبت کنید.
7. در `public/js/config.js` مقدار `shareLink` را لینک مینی‌اپ بگذارید.

## بررسی بعد از انتشار
بازی را **از داخل ایتا** باز کنید، چالش امروز را تمام کنید و «رتبه‌ها» را ببینید.
اگر رتبه‌بندی در دسترس نبود، اتصال `DB` و توکن را بررسی کنید.
تأیید امضای ایتا بر اساس روش تلگرام است (همان کد رازک) و باید روی نسخه‌ی واقعی تأیید شود.

## تست API روی سیستم خودتان
موقتاً بلوک `d1_databases` را در `wrangler.toml` فعال کنید (database_name = "abadi-local")، سپس:

    npx wrangler d1 migrations apply abadi-local --local
    npx wrangler pages dev public --binding EITAA_BOT_TOKEN=123456:TEST_TOKEN --port 8788
    node tests/api.test.mjs
