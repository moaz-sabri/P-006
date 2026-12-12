<!-- Managed by Foundation — identical in every full-stack project. -->
# النشر — Pocket

## Docker (التطوير)
```bash
cp .env.example .env
docker compose up -d                   # http://127.0.0.1:8006
docker compose --profile tools up -d   # + phpMyAdmin http://127.0.0.1:9006
docker compose logs -f app-006
docker compose exec app-006 composer test
docker compose down        # docker compose down -v يحذف القاعدة
```
الخدمات: `app-006` (PHP-FPM، يشغّل `composer install` ويبني قاعدة فارغة من `database/schema.sql` عند البدء)، `web-006` (nginx)، `mysql-006`، `node-006` (يبني الأصول مرة ثم يتوقف؛ للمراقبة: `docker compose run --rm node-006 node scripts/serve.mjs --no-server`)، و`phpmyadmin-006` عند الطلب فقط (`--profile tools`).

## استضافة PHP (الإنتاج)
```bash
composer install --no-dev -o     # أو داخل حاوية app-006
npm ci && npm run package        # ← release/pocket-<الوقت>.zip
```
ارفع الزيب وفكّه، ثم اتبع `DEPLOY.txt` الموجود داخله (فيه أيضاً `deploy/nginx.conf`).

**HTTPS** إلزامي للكوكيز الآمنة والتثبيت والعمل دون إنترنت.
