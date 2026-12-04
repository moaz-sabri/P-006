# Architecture

Static front end only: vanilla ES modules, Bootstrap 5.3 (Sass), IndexedDB. No runtime server.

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

## Design
Monochrome only (white to black); state is shown by weight, fill and pattern, never hue. Secondary actions go in `ui/menu.js`.

## Rules
1. Money is an integer in minor units. Dates are `YYYY-MM-DD` strings.
2. Derived values (balance, remaining, next due) are computed, never stored.
3. Every write and import passes `domain/schema.js`.
4. User text reaches the DOM as text only (`ui/dom.js`); never `innerHTML`.
5. Multi-record changes go in one atomic `commit`.
6. No runtime dependencies, no network requests, no analytics.

## Changing the schema
Add the field to `SCHEMAS` with a default for old records (in `ui` form values, import, and an IndexedDB upgrade step in `repositories/idb.js`). Bump the backup `version` if old files can no longer be read.

## Adding a server later
Services depend only on the two-method storage interface, so a sync adapter or a REST repository can be added without touching domain or pages.
