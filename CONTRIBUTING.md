# Contributing

Keep Pocket small, local-first and correct. Open an issue before large changes.

```bash
npm ci
npm test
npm run dev
```

- Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- Behaviour changes come with a test.
- User-facing text goes in `src/i18n/ar.json` and `src/i18n/en.json` (same keys — `npm run check` refuses a gap).
- Check your change in RTL, LTR, dark mode and a narrow screen.
- No runtime dependencies, analytics or required network access.
- Flow: fork → branch → tests → pull request. Contributions are licensed AGPL-3.0-or-later.

Be respectful. العربية أو English كلاهما مرحب به في النقاشات.
