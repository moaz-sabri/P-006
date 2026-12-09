# Changelog


## [Unreleased]
### Added
- حساب اختياري عبر TAM للمزامنة بين الأجهزة (نموذج P-005): التطبيق يعمل كاملاً بلا حساب كما كان.
  - الخادم: `AuthService`، `SyncService` (آخر تعديل يفوز)، `PlanLimits` (records: 5000 / 50000 / بلا حد)، جدولا `users` و`records`.
  - العميل: `outbox` في المعاملة نفسها؛ الإعدادات تتزامن (العملة والرصيد الافتتاحي)؛ القيم الافتراضية لا تطغى على الحساب (`seed`).
- IndexedDB الإصدار 3: مخزنا `outbox` و`sync`.
### Changed
- الدخول والمزامنة من وحدة Foundation `tam-sync` (Standard 2.4.0): حُذفت `services/{sync,account}.js` المكررة؛ المخازن المتزامنة في `app/Config/sync.php`.
- `frontend` → `full-stack` (Foundation 2.3.0): البناء في `public/`، وقشرة الصفحة `templates/pages/index.twig`.
- Foundation Standard 2.2.0: `npm run package` يبني زيب النشر.
- Foundation Standard v2: `src/js/data/` → `src/js/repositories/`, icons → `public/icons/`, translations → `src/i18n/{ar,en}.json` (guide structure in `ui/help-topics.js`).
- Shared Foundation modules for i18n, theme and the service worker; the notification click handler moved to `src/sw.extra.js`.
- Docker: `node-006` + `web-006` (nginx) on port 8006.

## 1.1.0 — 2026-12-01
- Shopping basket: editable catalog by group, shopping list with optional quantity
- Buying can record an expense (amount optional)
- Database version 2; older backups still restore

## 1.0.0 — 2026-11-30
First release.

- Income and expenses with categories, family members and search
- Debts in both directions with partial payments
- Recurring items with in-app reminders
- Monthly budgets and reports
- Quick entry: pick the type first; amount and category up front
- Monochrome light/dark design with dropdown menus, Arabic and English
- In-app guide, questions and answers, and "?" tips
- Installable offline PWA with quick-add shortcuts
- JSON backup and restore, CSV export, demo data
- Static build that runs on any web host
