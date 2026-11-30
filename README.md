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
```bash
npm ci
npm run dev          # http://127.0.0.1:8036
```
يتطلب Node.js 20 أو أحدث. للمنفذ: `PORT=9000 npm start`.

للتطوير دون تثبيت Node: `docker compose up` (للتطوير المحلي فقط).

**النشر:** `npm run build` ثم ارفع محتويات `dist/` إلى أي استضافة — [التفاصيل](docs/DEPLOY.md).

## بياناتك
محفوظة في IndexedDB داخل **هذا المتصفح وهذا العنوان** فقط، **وغير مشفرة**. مسح بيانات المتصفح يمسحها، لذا خذ نسخة احتياطية من الإعدادات بانتظام.

## التوثيق
- [دليل المستخدم](docs/USER_GUIDE.md)
- [البنية — Architecture](docs/ARCHITECTURE.md)
- [خارطة الطريق — Roadmap](ROADMAP.md)
- [المساهمة — Contributing](CONTRIBUTING.md)
- [سجل التغييرات — Changelog](CHANGELOG.md)

## License
[AGPL-3.0-or-later](LICENSE) © TAM — Sabri
