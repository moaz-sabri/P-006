# البنية — Pocket

## الطبقات

`ui → services → repositories`، و`domain` نقي بلا I/O (Foundation Standard).

| الطبقة | الملفات | الدور |
|---|---|---|
| domain | `src/js/domain/{money,dates,recurrence,finance,schema}.js` | المال بأصغر وحدة، التواريخ `YYYY-MM-DD`، التكرار، المخطط والتحقق |
| services | `src/js/services/{finance,backup,demo,shop-defaults}.js` | قواعد العمل، الاستيراد والتصدير، البيانات التجريبية |
| repositories | `src/js/repositories/{idb,memory}.js` | IndexedDB: `all(store)` و`commit(ops)` ذرّي |
| services (مزامنة) | `src/js/services/{sync,account}.js` | `tracked()` يسجّل التغييرات في `outbox`؛ `createSync()` يرفع ويسحب؛ `account` = API الخادم والدخول |
| الخادم | `app/` | Controller → Service → Repository: `AuthService` (TAM)، `SyncService`، `UserRepository`/`RecordRepository` |
| ui | `src/js/ui/*.js`، `ui/pages/*.js` | الصفحات والنماذج؛ الإجراءات الثانوية في `ui/menu.js`؛ الدليل `ui/help-topics.js` |

## البيانات

IndexedDB باسم `p006`. المال عدد صحيح بأصغر وحدة، والتواريخ نصوص `YYYY-MM-DD`. القيم المشتقة (الرصيد، المتبقي، الاستحقاق التالي) تُحسب ولا تُخزَّن. كل كتابة واستيراد يمر من `domain/schema.js`. إشعار الاستحقاق مرة يومياً (`p006.notified`). مخزنا `outbox` و`sync` للمزامنة الاختيارية (الإصدار 3).

## المزامنة (اختيارية)

- الدخول: `/auth/login` → TAM → `/auth/callback` → جلسة محلية (`p006_auth`، يوم) + CSRF (`p006_csrf`). التجديد مع TAM كل 900 ثانية بقفل `claimRenewal`.
- `GET /api/auth/me` (عام): `{enabled, user, limits}`. بلا خادم أو بلا إعدادات TAM يختفي قسم الحساب.
- `POST /api/sync` `{since, changes:[{store,id,data|null,at}]}` ← `{changes, conflicts, rejected, cursor, more}`.

## الإضافات

Service Worker: النقر على إشعار الاستحقاق يفتح التطبيق (`src/sw.extra.js`).

## تفاصيل

### Architecture

Local-first front end: vanilla ES modules, Bootstrap 5.3 (Sass), IndexedDB. Optional PHP server (Foundation full-stack) for TAM sign-in and sync; the app never waits for it.

```
src/js/ui/            pages, components, forms; help-topics.js = guide structure
src/js/services/      business rules, backup, import
src/js/repositories/  storage adapters: all(store), commit(ops)
src/js/domain/        pure logic: money, dates, recurrence, finance, schema
src/js/foundation/    managed by Foundation: i18n, theme, pwa, sw
src/i18n/             ar.json, en.json — every text (UI, guide help.*, faq.*)
public/icons/         app icons
```
Dependencies point downwards only (`ui → services → repositories`, `domain` pure — Foundation Standard v2). `main.js` is the composition root.

#### Design
Monochrome only (white to black); state is shown by weight, fill and pattern, never hue. Secondary actions go in `ui/menu.js`.

#### Rules
1. Money is an integer in minor units. Dates are `YYYY-MM-DD` strings.
2. Derived values (balance, remaining, next due) are computed, never stored.
3. Every write and import passes `domain/schema.js`.
4. User text reaches the DOM as text only (`ui/dom.js`); never `innerHTML`.
5. Multi-record changes go in one atomic `commit`.
6. No runtime dependencies, no network requests, no analytics.

#### Changing the schema
Add the field to `SCHEMAS` with a default for old records (in `ui` form values, import, and an IndexedDB upgrade step in `repositories/idb.js`). Bump the backup `version` if old files can no longer be read.

#### Sync
Services depend only on the two-method storage interface; `tracked()` wraps it to note changes for sync, so domain and pages know nothing about the server.
