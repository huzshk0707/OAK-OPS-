import {
  BookOpen,
  ClipboardCheck,
  Database,
  GitBranch,
  KeyRound,
  Receipt,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { KNOWLEDGE_SYNC_STATUS, PREVIEW_KNOWLEDGE_CACHE } from '../services/knowledgeCache';

const ROADMAP_PHASES = [
  {
    phase: 'Phase 1 (Active Preview)',
    title: 'Command Deck Evolution Preview',
    detail:
      '4-stage calm HUD (Boot, Scan, Focus, Debrief), interruption-safe Pause/Switch/Resume timer stack, reload persistence, Full List & Bulk retention, dual Eastern/IST clocks, 120s Complete/Defer/Undo, Garry spelling fix, and versioned Oaktown Brain cache contract.',
    gate: 'Explicit Synthetic Demo Mode · Zero production writes, merges, or migrations.',
  },
  {
    phase: 'Phase 2',
    title: 'Authorized Oaktownbrain Audit + Notices Evolution',
    detail:
      'Direct authorized audit of private huzshk0707/Oaktownbrain -> activate server-side read-only GitHub sync into approved Supabase ops_knowledge_cache -> evolve Notices around existing unit-UUID picker, local CSV statement importer, and untouched PDF/Firm Book output.',
    gate: 'Requires direct authorized Oaktownbrain audit & explicit operator sign-off.',
  },
  {
    phase: 'Phase 3',
    title: 'Leases, Renewals & New Lease Prep Evolution',
    detail:
      'Bind Renewal Watch, 5-page unsigned renewal PDF generator, Page 8 room-condition editor, and holding-deposit DOCX packet to Command Deck Focus tasks with versioned SOP checkpoints.',
    gate: 'Staged Page 8 SQL migration (20261116060547) activated only via separate approval.',
  },
  {
    phase: 'Phase 4',
    title: 'Listings/Leads/Applications & Secure Records Vault',
    detail:
      'Connect versioned SOPs to guided leasing workflows and integrate masked lookup links into the separate authorized Ops Secure Records encrypted store & private Storage bucket (Issue #95 / Draft PR #97).',
    gate: 'Zero confidential secrets in Oaktown Brain, public bundles, URLs, or ChatGPT responses.',
  },
  {
    phase: 'Phase 5 — Future Track A',
    title: 'Property Inspections & Maintenance Integration',
    icon: ClipboardCheck,
    detail:
      'Dedicated Property Inspections module connecting inspection history, move-in/move-out and renewal inspections, maintenance findings, vendor work orders (synced with Waiting On: Vendors and Garry walkthroughs), and relational property/unit records.',
    gate: 'Discovery-grounded workflow; no automatic tenant notices or unapproved vendor dispatch.',
  },
  {
    phase: 'Phase 5 — Future Track B',
    title: 'Accounting & Payment Tracking (Issue #83)',
    icon: Receipt,
    detail:
      'Gmail invoice evidence capture -> REI Hub Import Feed categorization & matching workbench -> effective-dated multi-property loan splits (principal, interest, escrow, fees with exact cent reconciliation) -> explicit Preparation -> Review -> Approval -> External Booking -> Independently Verified lifecycle.',
    gate: 'REI Hub remains the financial posting source of truth; zero auto-booking or guessed splits.',
  },
];

const REUSE_VS_NEW = [
  {
    area: 'Focus Lane Ordering & Dependency Rules',
    status: 'Reused Contract',
    notes: 'Preserves overdue -> today -> urgent -> high_actionable -> undated tie-breaker and strict recorded-only waiting/blocked semantics (PR #89).',
  },
  {
    area: 'Personal EOD Attribution (Midnight-Safe)',
    status: 'Reused Contract',
    notes: 'Ports OpsEodModel Eastern date filtering, Huzy performer isolation (excluding Leslie & Garry), and reported/estimated/unprovided time accounting.',
  },
  {
    area: 'SOD Review Proof & 120s Safe Undo',
    status: 'Reused Contract',
    notes: 'Preserves oaktown.sod-review.v1 native approval contract, expected_updated_at concurrency checks, and 120-second Complete/Defer/Undo.',
  },
  {
    area: 'Dual Eastern (Louisville) & IST Clocks',
    status: 'Reused Contract',
    notes: 'Live 1-second America/New_York (DST-aware) and Asia/Kolkata clocks ported cleanly with tabular numerals.',
  },
  {
    area: 'Full List & Bulk Operations View',
    status: 'Preserved & Evolved',
    notes: 'Retained 1 click away from Command Deck with search, filters, multi-select checkboxes, and reviewed bulk actions.',
  },
  {
    area: 'Interruption-Friendly Pause/Switch/Resume Stack',
    status: 'Newly Built',
    notes: 'Freezes active task elapsed seconds on interruption, switches to urgent work, and restores exact timer progress across refreshes.',
  },
  {
    area: 'Arc-Reactor Focus Cockpit, Park It & Low-Stim Mode',
    status: 'Newly Built',
    notes: 'Calm obsidian slate + Arc Cyan single-accent HUD, one-line [START]/[STOP] timesheet string copier, Next-2 dimmed queue, and zero-motion Low-Stim toggle.',
  },
  {
    area: 'Oaktown Brain Knowledge Cache Contract',
    status: 'Newly Designed (Inactive)',
    notes: 'Private GitHub read-only server sync -> Supabase ops_knowledge_cache interface ready for Phase 2 after direct Oaktownbrain audit.',
  },
];

export function RoadmapView() {
  return (
    <section aria-labelledby="roadmap-heading" className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.14em] text-[#38BDF8]">
          EVOLUTION ARCHITECTURE · GOVERNANCE &amp; ROADMAP
        </p>
        <h1 id="roadmap-heading" className="mt-1.5 font-display text-2xl font-semibold text-slate-100">
          Oaktown Brain Knowledge Cache, Future Modules &amp; Reuse Map
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Non-destructive evolution roadmap preserving existing Oaktown Ops foundations while expanding step by step.
        </p>
      </div>

      {/* Oaktown Brain Sync Architecture Card */}
      <div className="hud-panel-accent rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
              <BookOpen className="h-4 w-4" />
              <span>Oaktown Brain Knowledge Sync Interface (Phase 1 Inactive)</span>
            </p>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Private GitHub Read-Only Server Sync → Approved Supabase Cache
            </h2>
          </div>
          <span className="font-mono-tabular text-xs text-amber-300">
            Sync: INACTIVE · Pending Authorized Audit
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#080E18] p-4 space-y-1">
            <p className="flex items-center gap-1.5 font-medium text-slate-200">
              <GitBranch className="h-3.5 w-3.5 text-[#38BDF8]" />
              1. Source Repository
            </p>
            <p className="font-mono-tabular text-slate-300">{KNOWLEDGE_SYNC_STATUS.sourceRepo}</p>
            <p className="text-slate-400">
              Server-side read-only pull via private GitHub credentials. Zero tokens in browser client.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#080E18] p-4 space-y-1">
            <p className="flex items-center gap-1.5 font-medium text-slate-200">
              <Database className="h-3.5 w-3.5 text-[#38BDF8]" />
              2. Approved Versioned Cache
            </p>
            <p className="font-mono-tabular text-slate-300">Supabase · {KNOWLEDGE_SYNC_STATUS.cacheTable}</p>
            <p className="text-slate-400">
              Stores pinned commit SHA, SOP version, step checklists, exceptions, and staff approval metadata ({PREVIEW_KNOWLEDGE_CACHE.length} contracts modeled).
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#080E18] p-4 space-y-1">
            <p className="flex items-center gap-1.5 font-medium text-slate-200">
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              3. Confidential Records Excluded
            </p>
            <p className="font-mono-tabular text-slate-300">Ops Secure Vault Only</p>
            <p className="text-slate-400">
              Lockbox codes, LG&amp;E last-4, and restricted PDFs stay in Secure Records (Issue #95 / PR #97), never in Oaktown Brain.
            </p>
          </div>
        </div>
      </div>

      {/* Phased Roadmap including Property Inspections, Maintenance & Accounting */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ROADMAP_PHASES.map((item) => (
          <article key={item.title} className="hud-panel rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono-tabular font-medium text-[#38BDF8]">{item.phase}</span>
              {item.title.includes('Inspections') && <ClipboardCheck className="h-4 w-4 text-slate-400" />}
              {item.title.includes('Accounting') && <Receipt className="h-4 w-4 text-slate-400" />}
              {item.title.includes('Notices') && <Wrench className="h-4 w-4 text-slate-400" />}
            </div>
            <h3 className="font-display text-base font-semibold text-slate-100">{item.title}</h3>
            <p className="text-xs leading-relaxed text-slate-300">{item.detail}</p>
            <p className="border-t border-slate-800/80 pt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{item.gate}</span>
            </p>
          </article>
        ))}
      </div>

      {/* Reused vs Newly Implemented Summary Table */}
      <div className="hud-panel rounded-xl overflow-hidden">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Reused Oaktown Ops Contracts vs. Newly Implemented Phase 1 Components
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-5 py-3">Component / Capability</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-5 py-3">Implementation Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {REUSE_VS_NEW.map((row) => (
                <tr key={row.area}>
                  <td className="px-5 py-3 font-medium text-slate-100 whitespace-nowrap">{row.area}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={
                        row.status.startsWith('Reused') || row.status.startsWith('Preserved')
                          ? 'text-emerald-300'
                          : 'text-[#38BDF8]'
                      }
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-300 leading-relaxed">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
