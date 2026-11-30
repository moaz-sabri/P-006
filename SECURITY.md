# Security Policy

Report vulnerabilities privately through <https://moazsabri.org>, not in a public issue. Include steps to reproduce, version and browser.

## Model
- Data stays in the browser's IndexedDB; the app makes no external requests.
- Data and backup files are **not encrypted**. Anyone with access to your browser profile or backup file can read them.
- In scope: script injection, CSV injection, import validation, service worker caching, deployment config.
