# Development — Pocket

```bash
npm install
npm run dev        # build + watch + http://127.0.0.1:8006
npm run check      # Foundation standard + translations
npm test           # eslint + node --test
npm run build      # → dist/
```
Docker: `docker compose up -d` → http://127.0.0.1:8006

## Recipes
- **Text**: add the key to both `src/i18n/ar.json` and `src/i18n/en.json`; use `t("key")`.
- **Guide topic**: add it to `src/js/ui/help-topics.js` and its `help.<id>.*` keys to both languages.
- **New field / store**: see "Changing the schema" in [ARCHITECTURE.md](ARCHITECTURE.md).
- **Service worker**: the worker is managed by Foundation; Pocket's addition (notification click) is in `src/sw.extra.js`.
