# Rules for AI-assisted work on Pocket (P-006)

1. **No backend is being introduced**, not even for Docker/production.
   Production is static files on any host — see `docs/DEPLOY.md`. Docker
   here (`dev-006`) is a dev convenience only, never deployed.

2. **Respect `ui → services → data`, with `domain` pure (no I/O)** —
   dependencies point downward only, per `docs/ARCHITECTURE.md`.

3. **Money is always an integer in minor units** (cents, fils, etc.).
   **Dates are always `YYYY-MM-DD` strings.** Never introduce a float for
   currency or a `Date` object serialized a different way.

4. **Derived values are computed, never stored**: balance, remaining amount,
   next-due date, etc. Don't add a cached/stored field for something that
   can be derived from the underlying records.

5. **Every write and import passes `domain/schema.js`.** Schema changes:
   add the field to `SCHEMAS` with a default for old records, update the UI
   form values and import path, add an IndexedDB upgrade step in
   `data/idb.js`, and bump the backup `version` if old backup files can no
   longer be read — per `docs/ARCHITECTURE.md`.

6. **User text reaches the DOM as text only** (via `ui/dom.js`) — never
   `innerHTML` with interpolated data.

7. **Multi-record changes go in one atomic `commit`.** Don't split a
   logically-single change (e.g. a debt payment that also updates a
   transaction) across separate storage calls.

8. **No runtime dependencies, no network requests, no analytics** — this is
   a documented, deliberate privacy property (`SECURITY.md`, `docs/
   ARCHITECTURE.md`). Don't add a CDN script, a telemetry call, or any
   fetch to an external host.

9. **The CSP `<meta>` tag in `src/index.html` is the only security-header
   mechanism this repo controls** (no server config exists for production).
   If you change it, keep it a strict allowlist (`'self'` + the minimum
   additions actually needed) — don't loosen it for convenience.

10. **Docker service naming follows Foundation's `{service}-{project_id}`
    convention**: the dev container is `dev-006`. It is dev-only and never
    part of a production deployment — don't add a "web" production service
    here; that would contradict the documented zero-server architecture.

11. **Don't touch `api/var/` without asking the user first.** It appears
    unreferenced by any code or doc (see `AI/PROJECT.md`'s observation) —
    it may be dead weight, but removing it wasn't requested and isn't a
    Foundation-compliance item.

12. **"Never declare success without running it."** `npm test && npm run
    build` must pass before calling a change done.
