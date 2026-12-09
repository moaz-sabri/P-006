# التطوير — Pocket

## الأوامر
```bash
npm install
npm run dev        # بناء + مراقبة + http://127.0.0.1:8006
npm run check      # معيار Foundation + الترجمات
npm test           # eslint + node --test
npm run build      # → public/
```
Docker: `docker compose up -d` → http://127.0.0.1:8006

## أين أضيف

| الشيء | المكان |
|---|---|
| حقل جديد | `domain/schema.js` (قيمة افتراضية للسجلات القديمة) + النموذج |
| صفحة | `ui/pages/<name>.js` + `PAGES` و`ICONS` و`PAGE_TIPS` في `main.js` |
| موضوع في الدليل | `ui/help-topics.js` + مفاتيح `help.<id>.*` |
| نص واجهة | `src/i18n/*.json` (كل اللغات) ثم `t("key")` |
| أنماط | `src/sass/app.scss` بعد `@import "foundation/index"` — بالمتغيرات فقط |
| مكوّن واجهة عام | `src/js/foundation/ui/` في Foundation (ليس هنا) |

## تفاصيل

### Development — Pocket

```bash
npm install
npm run dev        # build + watch + http://127.0.0.1:8006
npm run check      # Foundation standard + translations
npm test           # eslint + node --test
npm run build      # → public/
```
Docker: `docker compose up -d` → http://127.0.0.1:8006

#### Recipes
- **Text**: add the key to both `src/i18n/ar.json` and `src/i18n/en.json`; use `t("key")`.
- **Guide topic**: add it to `src/js/ui/help-topics.js` and its `help.<id>.*` keys to both languages.
- **New field / store**: see "Changing the schema" in [ARCHITECTURE.md](ARCHITECTURE.md).
- **Service worker**: the worker is managed by Foundation; Pocket's addition (notification click) is in `src/sw.extra.js`.
