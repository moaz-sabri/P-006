# Pocket

**نظام مالي شخصي وعائلي يعمل على جهازك. بلا حساب، بلا خادم، بلا تتبع.**
Local-first personal and family money tracker. No account, no server, no tracking.

## ماذا يفعل
- الدخل والمصروف مع تصنيفات وأفراد العائلة والبحث
- الديون (لي وعليّ) مع الدفعات الجزئية
- الاشتراكات والالتزامات المتكررة مع التذكير
- ميزانيات شهرية وتقارير لآخر 6 أشهر
- عربي/إنجليزي، فاتح/داكن، يعمل دون إنترنت ويمكن تثبيته (PWA)
- نسخ احتياطي JSON وتصدير CSV

## التشغيل — Quick start

| الطريقة | الأمر | العنوان |
|---|---|---|
| تطوير — Dev | `npm install && npm run dev` | http://127.0.0.1:8006 |
| Docker | `docker compose up -d` | http://127.0.0.1:8006 |
| نشر — Deploy | `npm ci && npm run build` ← ارفع `dist/` | أي استضافة ثابتة |

الأوامر الموحّدة: `npm run dev` · `npm run build` · `npm test` · `npm run check`.

## بياناتك
محفوظة في IndexedDB داخل **هذا المتصفح وهذا العنوان** فقط، **وغير مشفرة**. مسح بيانات المتصفح يمسحها، لذا خذ نسخة احتياطية من الإعدادات بانتظام.

## التوثيق
- [دليل المستخدم](docs/USER_GUIDE.md)
- [البنية — Architecture](docs/ARCHITECTURE.md) · [التطوير — Development](docs/DEVELOPMENT.md) · [النشر — Deployment](docs/DEPLOYMENT.md)
- [خارطة الطريق — Roadmap](docs/ROADMAP.md)
- [المساهمة — Contributing](CONTRIBUTING.md)
- [سجل التغييرات — Changelog](CHANGELOG.md)

## License
[AGPL-3.0-or-later](LICENSE) © TAM — Sabri
