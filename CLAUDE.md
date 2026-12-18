# Darbo Žurnalas — Claude Project Guide

Work-hours and materials journal for a one-person tile-laying business in
Iceland. UI in Icelandic, amounts in ISK.
Production: https://paulius3510.github.io/darbo-zurnalas/

## Rules

- **Never auto-commit or auto-push.** Wait for an explicit user request.
- **Deploy Firestore rules via CLI** (`npm run deploy:rules`), never paste
  into Firebase Console — the local file is the source of truth. Run
  `npm run test:rules` first.
- **Live data:** read Firestore only through the Firebase MCP tool
  `firestore_query_collection` (local scope, read-only) and never write
  there directly. Corrections go to the user as Import JSON (format in
  `CLAUDE_IMPORT_TEMPLATE.md`).
- **Do not split `src/WorkHoursJournal.tsx`** unless asked. It is a single
  large file on purpose.
- **Read `reports/Technologijų sprendimai.md` before changing dependencies,
  hosting, deploy, the service worker or bundling.** It holds the decisions
  and their reasons.
- **Browser floor: Safari 16.4, Chrome 111, Firefox 128.** Don't use newer
  web APIs.

## Checking work

- `npm run test:rules` starts the Firestore emulator and runs the whole
  vitest suite, not only the rules tests. It needs Java on `PATH`; on this
  Mac: `export PATH="/opt/homebrew/opt/openjdk/bin:$PATH"`.
- `npx tsc --noEmit` checks `src/` only. Its one error, in `src/main.tsx`
  (`getElementById` returns `HTMLElement | null`), is known and Vite
  ignores it. Do not fix it unless asked.

## Firestore

- Spark (no-cost) tier: watch the read count when changing query patterns.
- Every write goes through the `to*Doc` mappers in `src/api/documents.ts`.
  Their field lists must match `firestore.rules`: change both together and
  add a test. Old docs may lack newer fields, so reads must default them.
- List queries need a `where` clause that satisfies the read rules
  (`uid == <owner>` or `projectId == <public project>`), otherwise Firestore
  rejects them.
- Import saves changes and deletes in one `writeBatch` but new entries one
  by one: a batch allows only 20 rule `get()` calls and each entry write
  makes one.

## Intended, do not "fix"

- **`firebase` is pinned to `~12.14.0`.** The next version to take is
  `~13.5.0`, never 13.3.0 or 13.4.0.
- **No `npm audit fix --force`** — it overrides the version pins.
- **The bundle is not split**; ignore the Vite size warning.
- **Amounts are formatted with `de-DE`.** Chrome has no Icelandic number
  format and would fall back to the browser language; German uses the same
  `188.875` style.
- **Document IDs come from `Math.random()`.** Not crypto-secure, but
  projects are private unless the owner turns on `isPublic`. Don't switch
  to `crypto.randomUUID()` unsolicited.
- **The service worker is never unregistered on load.** In Safari that
  leaves the app without one after an offline start, and the next offline
  start fails.
