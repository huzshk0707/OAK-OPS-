# Oaktown Ops V2 — Command Deck

Calm, ADHD-friendly, desktop-first property-management command center built as the next-generation evolution of **Oaktown Ops** while keeping **Oaktown Ops V1** (`huzshk0707/Oaktown-ops`) untouched and fully operational.

- **Target V2 Repository:** `https://github.com/huzshk0707/OAK-OPS-`
- **Existing V1 Repository:** `https://github.com/huzshk0707/Oaktown-ops` (stays operational)
- **Knowledge Source (Phase 2 — Inactive):** `https://github.com/huzshk0707/Oaktownbrain`

---

## Operating Modes (Phase 1.5)

Oaktown Ops V2 enforces three explicit operating modes to prevent accidental production writes or silent fictional fallbacks:

1. **Synthetic Demo (`synthetic_demo`)** — Default preview mode. Uses clearly labeled fictional properties, tasks, and interruptions persisted only in local browser storage. Zero Supabase network requests.
2. **Staging / Test Backend (`staging_readonly`)** — Authenticated, strictly **read-only** Supabase client modeled on V1 `cloud.js` and `ops-task-reader.js`:
   - Requires `VITE_SUPABASE_STAGING_URL` and `VITE_SUPABASE_STAGING_ANON_KEY` in `.env.local` (publishable client key only — never `service_role`).
   - Signs in authorized staff via `/auth/v1/token?grant_type=password`, verifies `/auth/v1/user`, and checks `public.staff_memberships` (`is_active = true`, `role in ('admin','editor','viewer')`).
   - Session tokens are held strictly in JavaScript memory (never written to `localStorage` or `sessionStorage`).
   - Reads `public.ops_tasks` (keyset paginated), `public.properties`, `public.units`, `public.renewal_cases`, `public.ops_events`, and approved SOD status via `POST /rest/v1/rpc/ops_morning_plan` (`action: "head"`).
   - **Zero Silent Fallback:** If Staging is unconfigured, unauthenticated, unauthorized, or unreachable, fictional demo data is withheld and an explicit diagnostic gate is displayed.
   - **Read-Only Guard:** All mutating actions are hard-blocked while connected to Staging during Phase 1.5 verification.
3. **Live Operations (`live_operations`)** — **Hard-disabled in code** (`LIVE_OPERATIONS_ENABLED = false`) until Staging read/write parity is verified and production cutover is explicitly approved.

---

## Quick Start

```bash
npm install
npm run dev       # http://localhost:3000
npm test          # Run unit & V1 parity test suite (Node + tsx)
npm run lint      # TypeScript check (tsc --noEmit)
npm run build     # Production static bundle (dist/)
```

### Connecting to Staging Supabase (Read-Only)

1. Copy `.env.example` to `.env.local` (never commit `.env.local`).
2. Fill in **only** your Staging project's publishable URL and anon key:

```env
VITE_SUPABASE_STAGING_URL="https://<your-staging-ref>.supabase.co"
VITE_SUPABASE_STAGING_ANON_KEY="<your-staging-publishable-anon-key>"
VITE_SUPABASE_LIVE_ENABLED="false"
```

3. Restart `npm run dev`, click **Switch mode** in the left rail footer, select **Staging / Test Backend**, and sign in with an active `staff_memberships` account.

---

## Initializing `huzshk0707/OAK-OPS-` from Downloaded Source ZIP

If pushing from your local machine using the downloadable `oaktown-ops-v2-source.zip`:

```bash
unzip oaktown-ops-v2-source.zip -d oak-ops-v2
cd oak-ops-v2
git init -b main
git add .
git commit -m "Phase 1.5: Oaktown Ops V2 Command Deck & Staging Read-Only Parity"
git remote add origin https://github.com/huzshk0707/OAK-OPS-.git
git push -u origin main
```

Before pushing, verify no `.env*` secret files exist (`git status` should list only `.env.example`, never `.env` or `.env.local`).

---

## Preserved Operational Guardrails

- **Display + Action Only:** Oaktown Ops V2 never auto-sends emails, texts, notices, or filings.
- **No Guessing:** Unknown property, unit, recipient, recorded balance, or due date remains blank and explicitly flagged.
- **No Late-Fee Calculation:** Only recorded ledger transactions are surfaced; REI Hub remains the financial posting source of truth.
- **Performer Attribution:** Personal EOD isolates Huzy's attributed work on the `America/New_York` business date and excludes Leslie and Garry entries.
- **Oaktown Brain:** Private GitHub read-only server sync into Supabase `ops_knowledge_cache` is designed in `src/services/knowledgeCache.ts` and remains **INACTIVE** pending Staging verification and an authorized audit of `huzshk0707/Oaktownbrain`.
- **Roadmap:** Retains **Property Inspections**, **Maintenance**, **Accounting & Payment Tracking (Issue #83)**, and **Secure Records Vault separation (Issue #95 / Draft PR #97)**.

See [`docs/BACKEND_AUDIT_AND_PARITY.md`](docs/BACKEND_AUDIT_AND_PARITY.md) for the full V1 Supabase audit and V1-vs-V2 Feature-Parity Matrix.
