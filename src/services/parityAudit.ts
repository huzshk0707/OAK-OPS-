export type ParityStatus =
  | 'Working (Ported)'
  | 'Staging Read-Only Ready'
  | 'Simulated in Demo'
  | 'Placeholder Shell'
  | 'Future Roadmap';

export interface ParityMatrixRow {
  module: string;
  v1Foundation: string;
  v2Status: ParityStatus;
  details: string;
  integrationRequirement: string;
}

export interface V1BackendAuditItem {
  surface: string;
  v1Source: string;
  classification: 'Reused Contract' | 'Ported to V2' | 'Read-Only Wired' | 'Simulated / Deferred';
  summary: string;
  safeguard: string;
}

export const V1_BACKEND_AUDIT_ITEMS: V1BackendAuditItem[] = [
  {
    surface: 'Staff Auth & Active Membership Check',
    v1Source: 'cloud.js (POST /auth/v1/token, GET /auth/v1/user, GET /rest/v1/staff_memberships)',
    classification: 'Read-Only Wired',
    summary:
      'V2 replicates V1 staff authentication and staff_memberships.is_active + role (admin/editor/viewer) verification against Staging Supabase.',
    safeguard:
      'V2 upgrades token handling to memory-only (zero localStorage/sessionStorage JWT persistence) and fails closed with zero fictional fallback.',
  },
  {
    surface: 'Relational Core Tables & RLS Policies',
    v1Source: 'migrations/20261026171822_oaktown_portfolio_relational_core_v05.sql',
    classification: 'Read-Only Wired',
    summary:
      'Reads public.ops_tasks, public.properties, public.units, public.renewal_cases, and public.ops_events under ops_staff_read_* RLS policies using keyset pagination (ops-task-reader.js pattern).',
    safeguard:
      'Preserves exact UUIDs, task_code, microsecond updated_at, intake_details, and relational IDs without altering schema or running migrations.',
  },
  {
    surface: 'SOD Review Authorization & Proof',
    v1Source: 'migrations/20261116012926 + 20261122064143 + plan-review-api.js (ops_morning_plan)',
    classification: 'Read-Only Wired',
    summary:
      'Reads approved SOD proof via POST /rest/v1/rpc/ops_morning_plan (action: "head") and maps oaktown.daily-plan-head.v1 / oaktown.sod-review.v1 into Command Deck.',
    safeguard:
      'Write actions (prepare, approve, consent) remain blocked in Phase 1.5 Read-Only Staging mode.',
  },
  {
    surface: 'Task Mutations, Receipts & 120s Undo',
    v1Source: 'schema/today_task_editor_v1.sql + migrations/20261104220620 + focus-actions-model.js',
    classification: 'Ported to V2',
    summary:
      'Pure domain contracts ported and unit-tested (expected_updated_at microsecond checks, oaktown.task-receipt.v1 verification, 120s Undo window, complete/defer validation).',
    safeguard:
      'Remote RPC calls (ops_task_update_v1, ops_task_intake, ops_task_set_archived) remain explicitly disabled until Phase 1.5 read-only staging parity is signed off.',
  },
  {
    surface: 'Performer Attribution & Personal EOD',
    v1Source: 'migrations/20261123030000_reviewed_activity_performer.sql + eod-model.js',
    classification: 'Ported to V2',
    summary:
      'Reads ops_events.event_metadata.activity.completed_by and intake_details.eod.completed_by on America/New_York business date; strictly excludes Leslie and Garry entries from Huzy EOD.',
    safeguard:
      'Manual copy-only draft; never auto-sends emails and never attributes unattributed completions.',
  },
  {
    surface: 'Morning Priority Snapshot & Agent Edge Function',
    v1Source: 'migrations/20261122070313 + supabase/functions/oaktown-task-api/ (Deno v3)',
    classification: 'Reused Contract',
    summary:
      'Command Deck lane ordering (overdue -> today -> urgent -> high_actionable -> undated) and recorded-only dependency rules mirror morning_priority_snapshot SQL and focus-board-model.js.',
    safeguard:
      'Edge Function oaktown-task-api and ChatGPT intake pipeline remain untouched in V1; V2 displays proposals for human approval only.',
  },
  {
    surface: 'Pending Page 8 Migration & OAuth Clients',
    v1Source: 'migrations/20261116060547_lease_preparation_page8_editor.sql + ops_agent_private.clients',
    classification: 'Simulated / Deferred',
    summary:
      'Left untouched in Phase 1.5 per directive: no pending migrations executed, no OAuth clients enabled, no production schema changes.',
    safeguard:
      'Tracked separately for Phase 3 Lease Preparation parity after Staging verification.',
  },
];

export const FEATURE_PARITY_MATRIX: ParityMatrixRow[] = [
  {
    module: 'Command Deck (Boot, Scan, Focus, Debrief)',
    v1Foundation: 'Morning Dashboard + Focus Board + Today Queue',
    v2Status: 'Working (Ported)',
    details:
      '4-stage calm HUD, 3-item Scan window, Arc-Reactor Focus timer, interruption Pause/Switch/Resume stack, reload recovery, Park It, Low-Stim mode, and Ctrl+K palette.',
    integrationRequirement: 'Staging read-only tasks/renewals/SOD wired; reviewed write RPCs queued for Phase 1.6 after staging sign-off.',
  },
  {
    module: 'Operating Modes & Auth Gate (Demo / Staging / Live Lock)',
    v1Foundation: 'cloud.js single-project auth',
    v2Status: 'Staging Read-Only Ready',
    details:
      'Three explicit modes: Synthetic Demo, Staging / Test Backend (Read-Only), and hard-disabled Live Operations. Failed Staging auth/network never falls back to fictional data.',
    integrationRequirement: 'Set VITE_SUPABASE_STAGING_URL and VITE_SUPABASE_STAGING_ANON_KEY in .env.local to test against Staging.',
  },
  {
    module: 'Dual Eastern (Louisville) & IST Clocks',
    v1Foundation: 'workspace-clocks.js',
    v2Status: 'Working (Ported)',
    details:
      '1-second DST-aware America/New_York and Asia/Kolkata clocks verified against V1 spring-forward and fall-back transition tests.',
    integrationRequirement: 'Complete — pure client logic with full unit test parity.',
  },
  {
    module: 'SOD Review Proof & Draft Composition',
    v1Foundation: 'sod-model.js + ops_morning_plan RPC',
    v2Status: 'Staging Read-Only Ready',
    details:
      'Reads ops_morning_plan (head) in Staging; V1 SOD composition contract (specific priorities above 3 constants, ID stripping, weekday closing) ported and unit-tested.',
    integrationRequirement: 'Wire native prepare/approve RPC calls only after Staging read-only verification completes.',
  },
  {
    module: 'Personal EOD Report (Huzy-Isolated)',
    v1Foundation: 'eod-model.js + ops_events performer attribution',
    v2Status: 'Working (Ported)',
    details:
      'Eastern-date attribution isolating Huzy work, excluding Leslie and Garry, separating reported vs. estimated vs. unprovided time, copy-only manual handoff.',
    integrationRequirement: 'Reads ops_events and completed ops_tasks in Staging Read-Only mode.',
  },
  {
    module: 'Full List & Bulk Mode',
    v1Foundation: 'today.js + today-editor.js',
    v2Status: 'Working (Ported)',
    details:
      '1-click switch from Command Deck with search, filters, multi-select checkboxes, and reviewed bulk actions (blocked safely in Staging Read-Only mode).',
    integrationRequirement: 'Connect bulk updates to ops_task_update_v1 with per-task expected_updated_at in Phase 1.6.',
  },
  {
    module: 'Interruption Pause/Switch/Resume & Reload Persistence',
    v1Foundation: 'New V2 Capability',
    v2Status: 'Simulated in Demo',
    details:
      'Preserves exact elapsed seconds across urgent switches and browser reloads in local preview state; non-sensitive timer state isolated from Staging DB.',
    integrationRequirement: 'Decide in Phase 1.6 whether shift timer state stays device-local or syncs to a staff session table.',
  },
  {
    module: 'Notices, PDF/ZIP & USPS Firm Book',
    v1Foundation: 'notice-picker.js + notice-statement.js + PDF generators',
    v2Status: 'Placeholder Shell',
    details:
      'Task-linked shell with SOP guardrails preserved; V1 remains operational for real notice PDF/ZIP and Firm Book generation (not redesigned in Phase 1.5).',
    integrationRequirement: 'Phase 2: wrap untouched V1 PDF/Firm Book templates, unit-UUID picker, and local CSV importer.',
  },
  {
    module: 'Leases, Renewals & Prepare New Lease (Page 8 / Deposit)',
    v1Foundation: 'renewal-rules.js + renewal-pdf + lease-template-editor.js',
    v2Status: 'Placeholder Shell',
    details:
      'Staging read-only renewal_cases populate Renewal Watch; PDF generators and Page 8 editor remain in V1 until Phase 3.',
    integrationRequirement: 'Phase 3: migrate 5-page renewal PDF, Page 8 editor (migration 20261116060547), and deposit DOCX packet.',
  },
  {
    module: 'Listings, Leads, Applications & Portfolio Directory',
    v1Foundation: 'portfolio.js + listing/lead/application guides',
    v2Status: 'Placeholder Shell',
    details:
      'Staging properties and units load read-only into Command Deck context; full directory editing and guided leasing forms stay in V1 until Phase 4.',
    integrationRequirement: 'Phase 4: connect read/write save_property RPC and Oaktown Brain leasing SOPs.',
  },
  {
    module: 'Oaktown Brain Knowledge Sync (ops_knowledge_cache)',
    v1Foundation: 'Private repo huzshk0707/Oaktownbrain',
    v2Status: 'Placeholder Shell',
    details:
      'Read-only GitHub-to-Supabase versioned cache interface designed and rendered in SOP Rail; live synchronization strictly INACTIVE in Phase 1.5.',
    integrationRequirement: 'Requires verified Staging backend + direct authorized audit of private Oaktownbrain repo before activation.',
  },
  {
    module: 'Secure Records Vault (Issue #95 / Draft PR #97)',
    v1Foundation: 'Separate authorized encrypted store proposal',
    v2Status: 'Future Roadmap',
    details:
      'Masked lookup boundary documented; zero lockbox codes, LG&E last-4, or restricted PDFs stored in V2 bundle or Oaktown Brain.',
    integrationRequirement: 'Phase 4: integrate approved encrypted store + private Supabase Storage bucket.',
  },
  {
    module: 'Property Inspections & Maintenance Integration',
    v1Foundation: 'Planned Expansion',
    v2Status: 'Future Roadmap',
    details:
      'Connects inspection history, move-in/out & renewal inspections, maintenance findings, vendor work orders, Garry walkthroughs, and property records.',
    integrationRequirement: 'Phase 5 Track A: schema design + Staging verification prior to implementation.',
  },
  {
    module: 'Accounting & Payment Tracking (Issue #83)',
    v1Foundation: 'Planned Expansion (REI Hub source of truth)',
    v2Status: 'Future Roadmap',
    details:
      'Gmail invoice evidence -> REI Hub Import Feed categorization -> effective-dated multi-property loan splits -> Preparation/Review/Approval/Booked/Verified lifecycle.',
    integrationRequirement: 'Phase 5 Track B: never auto-book or calculate new late fees; REI Hub remains posting authority.',
  },
];
