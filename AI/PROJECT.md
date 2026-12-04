# Pocket — Project Profile (Foundation ID: P-006)

## What this is
A local-first personal/family money tracker: income, expenses, debts,
subscriptions, budgets, reports. Static PWA — vanilla ES modules, IndexedDB,
Bootstrap/Sass via esbuild. No account, no server, **no backend at all, not
even in production**. Docker in this repo is dev-convenience only; the
production deployment target is "upload `dist/` to any static host" (shared
hosting, Netlify, Cloudflare Pages, GitHub Pages — see `docs/DEPLOY.md`).

Foundation's standard docs (`core/standards/*.md`) are written for a
PHP/MySQL stack with a running Docker service in production. Neither applies
here by design — there is no backend to attach Controllers/Models/migrations
to, and nothing runs server-side in production for Foundation's Docker
standard to apply to.

## Stack
- Frontend only: `ui → services → data`, `domain` pure (see
  `docs/ARCHITECTURE.md`)
- Storage: IndexedDB, versioned schema with upgrade steps
- Money as integer minor units; dates as `YYYY-MM-DD` strings; derived
  values (balance, remaining, next due) computed, never stored
- i18n: Arabic (RTL) / English
- Build: esbuild + rtlcss + sass → `dist/`
- Tests: eslint + `node --test`; CI also validates `docker compose config`
  (dev compose file syntax) even though nothing runs in production

## Foundation alignment status
| Area | Status |
|---|---|
| Docker service naming (`{service}-{project_id}`) | ✅ fixed by this pass — the dev-only `dev` service renamed to `dev-006` with matching `container_name` |
| Security headers / CSP | ✅ already compliant for what applies — a strict CSP is already set via `<meta>` in `src/index.html`. There is no server config file in this repo to add HTTP-header security headers to (production is "upload static files to any host"); `docs/DEPLOY.md` could optionally gain a short headers reference for hosts that let the user configure them, but that's advisory, not a compliance gap |
| Layered architecture | ✅ already documented and enforced: `ui → services → data`, `domain` pure |
| i18n | ✅ already implemented (ar/en) |
| Testing discipline | ✅ already strong — lint + unit tests, plus a CI job that validates the dev Docker Compose file |
| `AI/` documentation | ✅ added by this pass |
| PHP-specific items (Composer, Eloquent, SQL migrations, Slim DI) | ⛔ not applicable — no backend, not even conceptually (see `docs/ARCHITECTURE.md`'s "Adding a server later" note, which documents the extension point if one is ever added) |

## ⚠️ Observation (not a Foundation item, flagging for you)
`api/var/sync.sqlite` and `api/var/.htaccess` exist in this repo but
**nothing in the codebase references the `api/` folder at all** — no
import, no build step, no doc mentions it. This looks like a leftover from
an earlier prototype or a copy-paste from a different project (P-004/P-005
both have unrelated `api/` folders that *are* wired up). It wasn't touched
by this pass — deleting it wasn't asked for and it's not part of the
Foundation audit — but you may want to confirm whether it's still needed
and remove it if not.

## Where things live
`docs/ARCHITECTURE.md` for the layer map and extension points,
`docs/DEPLOY.md` for hosting, `docs/USER_GUIDE.md` for end-user docs.
