// Structure of the in-app guide. The texts live in src/i18n (help.<id>.*, faq.<n>.*).
// A topic's "tip" is what the "?" buttons show; "steps" is the full explanation.
export const TOPICS = [
    {"id":"start","icon":"1","title":"help.start.title","tip":"help.start.tip","steps":["help.start.step1","help.start.step2","help.start.step3","help.start.step4","help.start.step5"]},
    {"id":"balance","icon":"=","title":"help.balance.title","tip":"help.balance.tip","steps":["help.balance.step1","help.balance.step2"]},
    {"id":"transactions","icon":"↕","title":"help.transactions.title","tip":"help.transactions.tip","steps":["help.transactions.step1","help.transactions.step2","help.transactions.step3"]},
    {"id":"shopping","icon":"🛒","title":"help.shopping.title","tip":"help.shopping.tip","steps":["help.shopping.step1","help.shopping.step2","help.shopping.step3","help.shopping.step4"]},
    {"id":"recurring","icon":"↻","title":"help.recurring.title","tip":"help.recurring.tip","steps":["help.recurring.step1","help.recurring.step2","help.recurring.step3","help.recurring.step4"]},
    {"id":"debts","icon":"⇄","title":"help.debts.title","tip":"help.debts.tip","steps":["help.debts.step1","help.debts.step2","help.debts.step3"]},
    {"id":"cash","icon":"¤","title":"help.cash.title","tip":"help.cash.tip","steps":[]},
    {"id":"reminders","icon":"◷","title":"help.reminders.title","tip":"help.reminders.tip","steps":["help.reminders.step1","help.reminders.step2"]},
    {"id":"categories","icon":"▦","title":"help.categories.title","tip":"help.categories.tip","steps":["help.categories.step1","help.categories.step2","help.categories.step3"]},
    {"id":"members","icon":"◎","title":"help.members.title","tip":"help.members.tip","steps":["help.members.step1"]},
    {"id":"reports","icon":"▮","title":"help.reports.title","tip":"help.reports.tip","steps":["help.reports.step1"]},
    {"id":"data","icon":"⛁","title":"help.data.title","tip":"help.data.tip","steps":["help.data.step1","help.data.step2","help.data.step3"]},
    {"id":"install","icon":"↓","title":"help.install.title","tip":"help.install.tip","steps":["help.install.step1","help.install.step2"]}
];

export const FAQ = [
    ["faq.1.q","faq.1.a"],
    ["faq.2.q","faq.2.a"],
    ["faq.3.q","faq.3.a"],
    ["faq.4.q","faq.4.a"],
    ["faq.5.q","faq.5.a"],
    ["faq.6.q","faq.6.a"],
    ["faq.7.q","faq.7.a"]
];
