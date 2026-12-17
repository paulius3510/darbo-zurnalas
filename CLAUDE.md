# Darbo Žurnalas — Claude Project Guide

## TL;DR

- **Domain:** solo dev, tile-laying business in Iceland. UI in Icelandic
  (Verkefnaskrá, Vinnustundir, Efni); currency ISK (Islandic kronur).
- **Stack:** React 19 + TypeScript + Vite + Firebase 12 PWA, deployed to
  GitHub Pages.
- **Production:** https://paulius3510.github.io/darbo-zurnalas/
- **Firebase project ID:** `darbo-zurnalas-59881` (Spark / no-cost tier)
- **`isPublic` is opt-in:** projects are private by default; the public
  invoice link (`?v=<id>`) only resolves when the owner enables `isPublic`
  via the Edit Project modal.
- **Deploy Firestore rules via CLI** (`npm run deploy:rules`), never paste
  into Firebase Console — the local file is the source of truth.
- **Never auto-commit or auto-push.** Wait for an explicit user request.

## Stack

- React 19, TypeScript 7, Vite 8, Tailwind 4 (`@tailwindcss/vite`, no config
  file), lucide-react icons
- Browser floor: Safari 16.4, Chrome 111, Firefox 128
- Firebase 12: Auth (Google provider only), Firestore configured with
  `persistentLocalCache` + `persistentMultipleTabManager` (multi-tab
  offline support)
- `gh-pages` for the frontend deploy, `firebase-tools` (devDep) for
  Firestore rules and indexes deploy

## Architecture

```
src/main.tsx              bootstrap + service-worker registration
public/sw.js              hand-written network-first service worker
src/WorkHoursJournal.tsx  ~1000-line monolith: list view, project detail,
                          public invoice view, all modals. Intentionally
                          single-file for now; do NOT split unless asked.
src/firebase.ts           Firebase init + Firestore cache configuration
src/api/firebaseAPI.ts    sole CRUD wrapper around Firestore
src/api/documents.ts      the three Firestore document types plus pure
                          mappers (toProjectDoc / toWorkEntryDoc /
                          toMaterialDoc) that every save goes through;
                          field lists mirror firestore.rules
src/importPlan.ts         pure Import planner: pasted JSON -> entries to
                          add / change / delete; also calculateHours
tests/                    vitest: firestore.rules.test.ts (emulator) +
                          documents.test.ts, importPlan.test.ts (pure)
```

Three top-level Firestore collections: `projects`, `workEntries`,
`materials`. Document IDs come from `Math.random().toString(36).slice(2, 11)`
— not crypto-secure; accepted tradeoff (private-by-default mitigates
ID-guessing risk).

## Commands

- `npm run dev` — Vite dev server at `http://localhost:5173/darbo-zurnalas/`
- `npm run build` — production bundle into `dist/`
- `npm run preview` — serve the built bundle locally
- `npm run deploy` — build + push `dist/` to the `gh-pages` branch (frontend)
- `npm run deploy:rules` — push `firestore.rules` to the live project
- `npm run deploy:indexes` — push `firestore.indexes.json`
- `npm run deploy:firestore` — both rules and indexes
- `npm run emulators` — local Firestore + Auth + UI on ports 8080 / 9099 / 4000
- `npm run test:rules` — starts the Firestore emulator and runs the whole
  vitest suite (`tests/`). Needs Java on `PATH`; on this Mac it is the
  Homebrew keg: `export PATH="/opt/homebrew/opt/openjdk/bin:$PATH"`.
  Run this before every `npm run deploy:rules`.

## Firebase Specifics

- Project ID `darbo-zurnalas-59881` (set in `.firebaserc`)
- Spark (no-cost) tier — watch read budget when changing query patterns
- Auth: Google provider only (`signInWithPopup`)
- Firestore rules (`firestore.rules`) — single-owner model:
  - `ownerUid()` hard-codes the one Auth UID allowed to write. Every
    `create`/`update`/`delete` requires `isOwnerAccount()`; a different
    Google account is denied even with its own `uid` in the data.
  - `ownsExisting()` / `writesOwnUid()` — `resource.data.uid` and
    `request.resource.data.uid` must equal the caller's uid.
  - `validProject` / `validWorkEntry` / `validMaterial` — `keys().hasOnly`
    field allow-lists + `is <type>` checks. **Field lists must match
    `src/api/documents.ts`**; change both together and add a test.
  - `ownsProject(projectId)` — `get()` on create/update of entries and
    materials: `projectId` must point at the owner's project.
  - `isProjectPublic(projectId)` — `get()` lookup; true only if the parent
    project's `isPublic == true`
  - Tests in `tests/firestore.rules.test.ts` read `ownerUid()` out of the
    rules file, so the suite works with any uid.
- Public invoice: `?v=<projectId>` (handled in `WorkHoursJournal.tsx`);
  the owner toggles `isPublic` in the Edit Project modal.
- Import corrections: an item with `id` changes only the fields given,
  `eyda` lists ids to delete; every id must belong to the open project or
  nothing is saved. Changes and deletes go in one `writeBatch`, so a merge
  never half-applies; new entries are saved one by one, because a batch
  allows only 20 rule `get()` calls and each entry write makes one.
- Live data: Claude reads Firestore only through the Firebase MCP tool
  `firestore_query_collection` (local scope, read-only) and never writes
  there directly; corrections go to the user as Import JSON (format in
  `CLAUDE_IMPORT_TEMPLATE.md`).

## Known Quirks & Tradeoffs

- **`src/main.tsx` has one known TS error** (`getElementById` returns
  `HTMLElement | null`). Vite ignores it for the build. Do NOT fix unless
  explicitly asked.
- **Never unregister the service worker on load.** In Safari that leaves the
  app without one after an offline start, and the next offline start fails.
- **`WorkHoursJournal.tsx` is ~1000 lines** and intentionally monolithic.
  A refactor sits on the backlog; do NOT split it unless explicitly asked.
- **Project docs in Firestore may still carry legacy `workEntries: []` /
  `materials: []` arrays** written before `src/api/documents.ts` existed.
  Reads tolerate them; the next save strips them. Never bypass the
  `to*Doc` mappers when writing, or the rules reject the write.
- **Math.random IDs are not crypto-secure** but accepted. The
  private-by-default `isPublic` flag mitigates ID-guessing risk. Don't
  switch to `crypto.randomUUID()` unsolicited.
- **`npm audit` findings** all come from `firebase-tools` and Node-only
  `@grpc/grpc-js`; none ship in the browser bundle. Do NOT run
  `npm audit fix --force` — it overrides the version pins.
- **Bundle is ~662 KB / ~197 KB gzip**, mostly Firebase. It is not split on
  purpose; ignore the Vite size warning.
- **`firebase` is pinned to `~12.14.0` on purpose.** From 12.15.0 on, the
  Firestore SDK adds ~220 KB (+62 KB gzip) with no opt-out. The next version
  to take is `~13.5.0`, never 13.3.0 or 13.4.0; the steps are in
  `reports/Technologijų sprendimai.md`.
- **Amounts are formatted with `de-DE` on purpose.** Chrome has no Icelandic
  number format and would fall back to the browser language; German uses the
  same `188.875` style.
- **Do NOT reintroduce `enableIndexedDbPersistence`** — migrated to
  `persistentLocalCache` for Firebase v12 deprecation. The new API is
  synchronous and applied at init.
- **Firestore `read` rules combine owner + public path with `||`.** List
  queries must include a `where` clause that satisfies one branch
  (`where('uid', '==', uid)` for the owner, or
  `where('projectId', '==', publicId)` for a public viewer) — otherwise
  Firestore rejects the query.
