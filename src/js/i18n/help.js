// Documentation shown in the app. Each text is [Arabic, English].
// A topic's "tip" is what the "?" buttons show; "steps" is the full explanation.
export const TOPICS = [
    {
        id: "start", icon: "1",
        title: ["البداية", "Getting started"],
        tip: ["خمس خطوات لتجهيز حسابك المالي.", "Five steps to set up."],
        steps: [
            ["من الإعدادات اختر اللغة والعملة.", "In Settings choose language and currency."],
            ["أدخل الرصيد الافتتاحي: المال الموجود لديك الآن.", "Enter the opening balance: the money you have now."],
            ["أضف أفراد العائلة إن أردت (اختياري).", "Add family members if you like (optional)."],
            ["أضف التزاماتك المتكررة وديونك الحالية.", "Add your recurring items and current debts."],
            ["للتجربة أولاً: «إدارة البيانات» ثم «إضافة بيانات تجريبية».", "To explore first: Manage data, then Add demo data."]
        ]
    },
    {
        id: "balance", icon: "=",
        title: ["الرصيد", "Balance"],
        tip: ["الرصيد الافتتاحي + الدخل − المصروف، مع حركة الديون التي أثّرت على النقد.", "Opening balance + income − expenses, plus debt movements that changed your cash."],
        steps: [
            ["الديون لا تُحسب ضمن الدخل أو المصروف في الإحصائيات.", "Debts are never counted as income or expense in statistics."],
            ["إن لم يطابق الرصيد ما لديك، راجع الرصيد الافتتاحي والحركات الناقصة.", "If it does not match your money, check the opening balance and missing entries."]
        ]
    },
    {
        id: "transactions", icon: "↕",
        title: ["الحركات", "Transactions"],
        tip: ["كل دخل أو مصروف حصل فعلاً.", "Every income or expense that actually happened."],
        steps: [
            ["اضغط «+ مصروف» أو «+ دخل»، اكتب المبلغ، اختر التصنيف ثم احفظ.", "Press + Expense or + Income, type the amount, pick a category and save."],
            ["الوصف والتاريخ والملاحظة والفرد ضمن «خيارات إضافية»؛ التاريخ هو اليوم تلقائياً.", "Description, date, note and member are under More options; the date defaults to today."],
            ["زر «⋯» للتعديل أو الحذف، واختر الشهر من القائمة أو ابحث بالوصف والملاحظة.", "Use ⋯ to edit or delete, pick a month from the list, or search description and note."]
        ]
    },
    {
        id: "shopping", icon: "🛒",
        title: ["السلة", "Basket"],
        tip: ["أضف ما تحتاجه إلى قائمة المشتريات، أو اشترِه مباشرة.", "Put what you need on the shopping list, or buy it right away."],
        steps: [
            ["افتح تصنيفاً أو ابحث، ثم «للقائمة» لشرائه لاحقاً أو «شراء» الآن.", "Open a group or search, then To list for later or Buy now."],
            ["المبلغ اختياري: إن أدخلته يُسجَّل مصروفاً، وإلا يُزال العنصر من القائمة فقط.", "The amount is optional: with it an expense is recorded, without it the item only leaves the list."],
            ["الكمية تُضاف من «⋯» ثم «تعديل» في قائمة المشتريات.", "Set a quantity from ⋯ then Edit on the shopping list."],
            ["يمكن إضافة وتعديل وحذف التصنيفات والعناصر. حذف تصنيف يحذف عناصره.", "Add, edit or delete groups and items. Deleting a group deletes its items."]
        ]
    },
    {
        id: "recurring", icon: "↻",
        title: ["الاشتراكات والالتزامات", "Recurring items"],
        tip: ["قاعدة تتكرر، مثل الإيجار أو الراتب. لا تُسجَّل حركة حتى تؤكد الدفع.", "A repeating rule such as rent or salary. Nothing is recorded until you confirm it."],
        steps: [
            ["أضف المبلغ والتصنيف والتكرار؛ أول استحقاق ضمن «خيارات إضافية».", "Add amount, category and frequency; the first due date is under More options."],
            ["«تم الدفع» أو «تم الاستلام» يسجل الحركة وينتقل للاستحقاق التالي.", "Mark paid / received records the transaction and moves to the next date."],
            ["«تخطي» يتجاوز استحقاقاً دون تسجيل مبلغ.", "Skip passes one date without recording money."],
            ["ألغِ تفعيل «مفعّل» لإيقافه مؤقتاً.", "Untick Active to pause it."]
        ]
    },
    {
        id: "debts", icon: "⇄",
        title: ["الديون", "Debts"],
        tip: ["«عليّ»: مال يجب أن تدفعه. «لي»: مال تنتظر استرداده.", "I owe: money you must pay. Owed to me: money you expect back."],
        steps: [
            ["اضغط «+ عليّ» أو «+ لي»، ثم المبلغ واسم الشخص.", "Press + I owe or + Owed to me, then amount and person."],
            ["سجّل السداد الجزئي أو الكامل من «⋯» ثم «دفعة».", "Record part or full repayment from ⋯ then Payment."],
            ["لا يمكن أن تتجاوز الدفعة المبلغ المتبقي.", "A payment cannot exceed what remains."]
        ]
    },
    {
        id: "cash", icon: "¤",
        title: ["أثّر على رصيدي النقدي", "This moved my cash"],
        tip: ["فعّله إذا دخل المال يدك أو خرج منها فعلاً. اتركه لدين قديم أو شراء بالأجل.", "Tick it if money actually changed hands. Leave it for an old debt or a purchase on credit."],
        steps: []
    },
    {
        id: "reminders", icon: "◷",
        title: ["التذكيرات", "Reminders"],
        tip: ["المتأخر، والاشتراكات ضمن مدة التذكير، والديون المستحقة خلال 7 أيام.", "Overdue items, recurring items within their reminder window, and debts due within 7 days."],
        steps: [
            ["تظهر في الرئيسية تحت «يحتاج انتباهك».", "They appear on the dashboard under Needs your attention."],
            ["إشعار المتصفح (من الإعدادات) يظهر مرة يومياً عند فتح التطبيق فقط.", "Browser notifications (in Settings) appear once a day, only when you open the app."]
        ]
    },
    {
        id: "categories", icon: "▦",
        title: ["التصنيفات والميزانيات", "Categories and budgets"],
        tip: ["التصنيف يوضح أين يذهب المال، والميزانية حد شهري تراقبه.", "Categories show where money goes; a budget is a monthly limit to watch."],
        steps: [
            ["أضف أو عدّل التصنيف وأيقونته من الإعدادات.", "Add or edit categories and icons in Settings."],
            ["ضع ميزانية لتصنيف مصروف ليظهر شريط التقدم في الرئيسية؛ الشريط المخطط يعني تجاوزها.", "Budget an expense category to see its progress bar; a striped bar means it is exceeded."],
            ["حذف تصنيف لا يحذف حركاته، بل تصبح دون تصنيف.", "Deleting a category keeps its transactions, now uncategorised."]
        ]
    },
    {
        id: "members", icon: "◎",
        title: ["أفراد العائلة", "Family members"],
        tip: ["لمعرفة من صرف ماذا. اختيارية تماماً.", "To see who spent what. Entirely optional."],
        steps: [["بعد إضافتهم يظهر اختيار الفرد ضمن «خيارات إضافية»، وتقرير المصاريف حسب الفرد.", "Once added, you can pick a member under More options and see spending by member."]]
    },
    {
        id: "reports", icon: "▮",
        title: ["التقارير", "Reports"],
        tip: ["صافي الشهر، ونسبة الادخار، ومتوسط الصرف، وآخر 6 أشهر.", "Monthly net, saving rate, average spend and the last 6 months."],
        steps: [["نسبة الادخار = الصافي ÷ الدخل.", "Saving rate = net ÷ income."]]
    },
    {
        id: "data", icon: "⛁",
        title: ["بياناتك والنسخ الاحتياطي", "Your data and backups"],
        tip: ["البيانات في هذا المتصفح فقط وغير مشفرة. خذ نسخة احتياطية بانتظام.", "Data stays in this browser, unencrypted. Back it up regularly."],
        steps: [
            ["من الإعدادات: «إدارة البيانات» ثم «تنزيل نسخة احتياطية».", "In Settings: Manage data, then Download backup."],
            ["«استعادة نسخة» تستبدل كل البيانات الحالية.", "Restore backup replaces all current data."],
            ["CSV لفتح الحركات في جدول، ولا يمكن استعادته.", "CSV opens transactions in a spreadsheet; it cannot be restored."]
        ]
    },
    {
        id: "install", icon: "↓",
        title: ["التثبيت والإضافة السريعة", "Install and quick add"],
        tip: ["ثبّت التطبيق ليعمل كتطبيق مستقل ودون إنترنت.", "Install it to use it like an app, also offline."],
        steps: [
            ["استخدم زر «تثبيت التطبيق» في الإعدادات، أو «إضافة إلى الشاشة الرئيسية» من المتصفح.", "Use Install the app in Settings, or Add to Home Screen in your browser."],
            ["اضغط مطولاً على الأيقونة (أو بالزر الأيمن) لإضافة مصروف أو دخل أو دين مباشرة، إن دعم نظامك ذلك.", "Long-press (or right-click) the icon to add an expense, income or debt directly, where supported."]
        ]
    }
];

export const FAQ = [
    [["هل أحتاج حساباً أو إنترنت؟", "Do I need an account or internet?"],
        ["لا حساب. بعد أول فتح يعمل دون إنترنت (يتطلب HTTPS أو التشغيل المحلي).", "No account. After the first visit it works offline (needs HTTPS or a local run)."]],
    [["هل يرى أحد بياناتي؟", "Can anyone see my data?"],
        ["لا تُرسل إلى أي خادم. لكنها غير مشفرة، فمن يستخدم متصفحك أو يملك ملف النسخة يستطيع قراءتها.", "Nothing is sent to a server. It is not encrypted, so anyone using your browser or holding a backup file can read it."]],
    [["كيف أنقل بياناتي لجهاز آخر؟", "How do I move to another device?"],
        ["نزّل نسخة احتياطية، ثم استعدها على الجهاز الآخر. لا توجد مزامنة تلقائية.", "Download a backup and restore it on the other device. There is no automatic sync."]],
    [["اختفت بياناتي، لماذا؟", "Where did my data go?"],
        ["غالباً مُسحت بيانات المتصفح، أو فتحت التطبيق من متصفح أو عنوان مختلف. الاستعادة تكون من نسخة احتياطية فقط.", "Browser data was probably cleared, or you opened another browser or address. Only a backup can restore it."]],
    [["سجلت «تم الدفع» بالخطأ، ماذا أفعل؟", "I marked something paid by mistake."],
        ["احذف الحركة من صفحة الحركات فيعود الاستحقاق.", "Delete that transaction and the due date returns."]],
    [["لماذا لا أستطيع تغيير العملة؟", "Why can't I change the currency?"],
        ["لا يمكن التبديل إلى عملة بعدد كسور مختلف بعد إدخال بيانات، حتى لا تتغير المبالغ.", "Switching to a currency with different decimals is blocked once data exists, so amounts stay correct."]],
    [["كيف أحذف البيانات التجريبية؟", "How do I remove demo data?"],
        ["«مسح كل البيانات» يحذف كل شيء، بما فيه ما أدخلته أنت. خذ نسخة قبل إضافتها.", "Erase all data removes everything, including your own entries. Back up before adding demo data."]]
];
