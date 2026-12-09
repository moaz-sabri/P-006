# P-006 — Pocket

## ما هو
متتبع مصروف شخصي/عائلي محلي (PWA): دخل، مصروف، ديون، اشتراكات، ميزانيات، تقارير، سلة تسوق. يعمل كاملاً بلا حساب. الدخول عبر TAM **اختياري** ولغرض واحد: مزامنة البيانات بين أجهزة المستخدم.

## النوع
`full-stack` — راجع `foundation.json`. التخزين الأساسي: IndexedDB. الخادم (PHP + MySQL) يحفظ للحساب: `tam_uid` والاسم والخطة وrefresh token، ونسخة من سجلاته للمزامنة. لا كلمات مرور. النشر: `npm run package`.

## المجالات
| المجال | الملفات |
|---|---|
| المال والتواريخ والتكرار | `src/js/domain/{money,dates,recurrence,finance}.js` |
| المخطط والتحقق | `src/js/domain/schema.js` — كل كتابة واستيراد يمر منه |
| حالات الاستخدام | `src/js/services/finance.js`، `backup.js`، `demo.js`، `shop-defaults.js` |
| التخزين | `src/js/repositories/idb.js` (+ `memory.js` للاختبارات) |
| الصفحات | `src/js/ui/pages/*.js` — الدليل: `ui/help-topics.js` + `help.*`/`faq.*` |
| الحساب والمزامنة (عميل) | `src/js/services/{account,sync}.js`، `src/js/ui/account.js` |
| الحساب والمزامنة (خادم) | `app/Services/{AuthService,SyncService,PlanLimits}.php`، `app/Repositories/{UserRepository,RecordRepository}.php`، `private/tam-connect` (خاص، git-ignored) |

## خاص بهذا المشروع
- المال عدد صحيح بأصغر وحدة. التواريخ نصوص `YYYY-MM-DD`.
- القيم المشتقة (الرصيد، المتبقي، الاستحقاق التالي) تُحسب ولا تُخزَّن.
- التصميم أحادي اللون (أبيض → أسود): الحالة بالوزن والتعبئة والنمط، لا بالألوان.
- الإجراءات الثانوية في `ui/menu.js`.
- المزامنة: كل `commit` لمخزن متزامن (`STORES` + `settings`) يُسجَّل في `outbox` في المعاملة نفسها. آخر تعديل يفوز. الإعدادات تتزامن لأن العملة والرصيد الافتتاحي بيانات (ومعها اللغة والمظهر).
- القيم الافتراضية (التصنيفات، كتالوج التسوق) تُكتب بـ `seed: true` فلا تطغى على نسخة الحساب (`CLAIM_AT`). أول دخول يضيف البيانات المحلية دون أن يطغى على الحساب. حساب آخر على الجهاز ← تُزال بياناته المحلية. الخروج يُبقي البيانات.
- الدخول والمزامنة من وحدة Foundation `tam-sync` (`foundation/{sync,account}.js` وملفات الخادم المُدارة). مخزن جديد في `STORES` يجب إضافته إلى `app/Config/sync.php` في الخادم. الحدود في `PlanLimits`.
- إشعار الاستحقاق مرة يومياً (`p006.notified`)، والنقر عليه في `src/sw.extra.js`.
