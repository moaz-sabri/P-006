# Workflow — Pocket (P-006)

## Quick start
```bash
npm ci
npm run dev          # http://127.0.0.1:8036
```
Different port: `PORT=9000 npm start`. Without installing Node locally:
`docker compose up` (dev only — never used in production).

## Tests
```bash
npm test             # eslint + logic tests
npm run build        # dist/
```

## Docker (dev-only, renamed this pass)
| Role | Service key | Container name |
|---|---|---|
| Live-source dev server | `dev-006` | `dev-006` |

```bash
docker compose up           # starts dev-006
docker compose config       # CI validates syntax this way — no runtime service in prod
```

## Production deployment (no Docker, no server)
```bash
npm ci && npm run build
```
Upload the contents of `dist/` to any static host — shared hosting via FTP,
Apache, Nginx, GitHub Pages, Netlify, Cloudflare Pages. Works at the domain
root or inside a subfolder. Requires HTTPS (outside localhost) for offline
support, install, and notifications to work. See `docs/DEPLOY.md`.

## What this pass changed (2026-12-04)
- **Docker service renaming** to Foundation's `{service}-{project_id}`
  convention: `dev` → `dev-006` in `docker-compose.yml`, with an explicit
  `container_name` added to match. This is the only Docker service in the
  repo and it is dev-only by design (production has no Docker, no server —
  see `docs/ARCHITECTURE.md` and `docs/DEPLOY.md`).
- Added this `AI/` folder. No security, i18n, testing, or structural
  changes were needed — this project already meets Foundation's
  applicable standards (see `AI/PROJECT.md`'s comparison table).
- Flagged (not removed) an apparently-unused `api/var/` folder
  (`sync.sqlite` + `.htaccess`) that nothing in the codebase references —
  see the observation in `AI/PROJECT.md`.

## Verify on your own machine
```bash
cd C:\Users\GySab\Desktop\P-006
docker compose up            # dev-006, http://127.0.0.1:8036
npm test && npm run build
```
