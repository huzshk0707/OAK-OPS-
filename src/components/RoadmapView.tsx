import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  GitBranch,
  KeyRound,
  Layers,
  Receipt,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { KNOWLEDGE_SYNC_STATUS, PREVIEW_KNOWLEDGE_CACHE } from '../services/knowledgeCache';
import {
  FEATURE_PARITY_MATRIX,
  V1_BACKEND_AUDIT_ITEMS,
  type ParityStatus,
} from '../services/parityAudit';
import type { BackendConnectionState, OperatingMode } from '../types/ops';

interface RoadmapViewProps {
  operatingMode: OperatingMode;
  backendState: BackendConnectionState;
  onOpenBackendModal: () => void;
}

type AuditTab = 'parity' | 'audit' | 'roadmap';

const ROADMAP_PHASES = [
  {
    phase: 'Phase 1 (Complete)',
    title: 'Command Deck Evolution Preview',
    detail:
      '4-stage calm HUD (Boot, Scan, Focus, Debrief), interruption-safe Pause/Switch/Resume timer stack, reload persistence, Full List & Bulk retention, dual Eastern/IST clocks, 120s Complete/Defer/Undo, and Garry spelling fix.',
    gate: 'Verified in explicit Synthetic Demo Mode.',
  },
  {
    phase: 'Phase 1.5 (Active)',
    title: 'Backend Integration & Production Parity Preparation',
    detail:
      'Explicit 3-mode architecture (Synthetic Demo, Staging Read-Only, Live Operations locked), authenticated read-only Staging Supabase client (`staff_memberships` RLS), V1 contract & test parity, GitHub-ready V2 repo packaging, and V1-vs-V2 parity matrix.',
    gate: 'Zero production writes, zero migrations executed, zero OAuth clients enabled, zero silent demo fallback.',
  },
  {
    phase: 'Phase 2',
    title: 'Authorized Oaktownbrain Audit + Notices Evolution',
    detail:
      'Direct authorized audit of private huzshk0707/Oaktownbrain -> activate server-side read-only GitHub sync into approved Supabase ops_knowledge_cache -> evolve Notices around existing unit-UUID picker, local CSV statement importer, and untouched PDF/Firm Book output.',
    gate: 'Requires verified Staging foundation + direct authorized Oaktownbrain audit.',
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
    detail:
      'Dedicated Property Inspections module connecting inspection history, move-in/move-out and renewal inspections, maintenance findings, vendor work orders (synced with Waiting On: Vendors and Garry walkthroughs), and relational property/unit records.',
    gate: 'Discovery-grounded workflow; no automatic tenant notices or unapproved vendor dispatch.',
  },
  {
    phase: 'Phase 5 — Future Track B',
    title: 'Accounting & Payment Tracking (Issue #83)',
    detail:
      'Gmail invoice evidence capture -> REI Hub Import Feed categorization & matching workbench -> effective-dated multi-property loan splits (principal, interest, escrow, fees with exact cent reconciliation) -> explicit Preparation -> Review -> Approval -> External Booking -> Independently Verified lifecycle.',
    gate: 'REI Hub remains the financial posting source of truth; zero auto-booking or guessed splits.',
  },
];

function parityBadgeTone(status: ParityStatus): string {
  switch (status) {
    case 'Working (Ported)':
      return 'text-emerald-300';
    case 'Staging Read-Only Ready':
      return 'text-[#38BDF8]';
    case 'Simulated in Demo':
      return 'text-amber-300';
    case 'Placeholder Shell':
      return 'text-slate-300';
    case 'Future Roadmap':
      return 'text-slate-400';
  }
}

export function RoadmapView({
  operatingMode,
  backendState,
  onOpenBackendModal,
}: RoadmapViewProps) {
  const [activeTab, setActiveTab] = useState<AuditTab>('parity');

  return (
    <section aria-labelledby="roadmap-heading" className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] text-[#38BDF8]">
            OAKTOWN OPS V2 · PHASE 1.5 BACKEND PARITY &amp; EVOLUTION
          </p>
          <h1 id="roadmap-heading" className="mt-1.5 font-display text-2xl font-semibold text-slate-100">
            Production Parity Matrix, V1 Backend Audit &amp; Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            V2 target repo <code className="text-slate-200">huzshk0707/OAK-OPS-</code> · V1 <code className="text-slate-200">Oaktown-ops</code> remains untouched &amp; operational.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenBackendModal}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1524] px-3.5 text-xs font-medium text-slate-200 hover:border-[#38BDF8]/50 hover:text-white"
          >
            <Database className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>
              Mode:{' '}
              {operatingMode === 'staging_readonly'
                ? backendState.status === 'connected_readonly'
                  ? 'Staging Read-Only'
                  : 'Staging (Auth Needed)'
                : 'Synthetic Demo'}
            </span>
          </button>
          <a
            href="/oaktown-ops-v2-source.zip"
            download="oaktown-ops-v2-source.zip"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#38BDF8] px-4 text-xs font-semibold text-[#041320] transition-colors hover:bg-[#5CC3FA]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download V2 Source ZIP</span>
          </a>
        </div>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Parity and roadmap sections"
        className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#080E18] p-1 w-fit"
      >
        {(
          [
            ['parity', 'Feature-Parity Matrix (V1 vs V2)'],
            ['audit', 'V1 Supabase & Contract Audit'],
            ['roadmap', 'Roadmap & Oaktown Brain'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === id
                ? 'bg-[#38BDF8]/18 text-slate-100 ring-1 ring-[#38BDF8]/35'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Feature-Parity Matrix */}
      {activeTab === 'parity' && (
        <div className="hud-panel rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100 flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#38BDF8]" />
                <span>V1 vs. V2 Feature-Parity Matrix</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Explicit classification of working features, staging read-only readiness, simulated preview mechanics, placeholders, and future roadmap modules.
              </p>
            </div>
            <span className="font-mono-tabular text-xs text-slate-400">
              {FEATURE_PARITY_MATRIX.length} operational areas tracked
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="w-[18%] px-4 py-3">Module / Capability</th>
                  <th className="w-[17%] px-3 py-3">V1 Foundation</th>
                  <th className="w-[15%] px-3 py-3">V2 Status</th>
                  <th className="w-[26%] px-3 py-3">Current State</th>
                  <th className="w-[24%] px-4 py-3">Integration Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {FEATURE_PARITY_MATRIX.map((row) => (
                  <tr key={row.module} className="align-top">
                    <td className="px-4 py-3.5 font-medium text-slate-100 break-words">{row.module}</td>
                    <td className="px-3 py-3.5 font-mono-tabular text-[11px] text-slate-400 break-words">
                      {row.v1Foundation}
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`font-medium ${parityBadgeTone(row.v2Status)}`}>{row.v2Status}</span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-300 leading-relaxed break-words">{row.details}</td>
                    <td className="px-4 py-3.5 text-slate-400 leading-relaxed break-words">
                      {row.integrationRequirement}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: V1 Supabase & Contract Audit */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="hud-panel-accent rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-medium text-[#38BDF8] flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Direct Audit of huzshk0707/Oaktown-ops Completed
              </p>
              <p className="text-slate-300">
                Audited cloud.js, ops-task-reader.js, plan-review-api.js, 14 SQL migrations, 5 core schema files, staff_memberships RLS, and supabase/functions/oaktown-task-api/ without modifying production data or migrations.
              </p>
            </div>
            <span className="font-mono-tabular text-emerald-300 whitespace-nowrap">
              Live Operations: LOCKED · Staging: Read-Only
            </span>
          </div>

          <div className="hud-panel rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="w-[18%] px-4 py-3">Backend Surface</th>
                    <th className="w-[20%] px-3 py-3">V1 Source</th>
                    <th className="w-[14%] px-3 py-3">Status in V2</th>
                    <th className="w-[25%] px-3 py-3">Audit Finding</th>
                    <th className="w-[23%] px-4 py-3">Active Safeguard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {V1_BACKEND_AUDIT_ITEMS.map((item) => (
                    <tr key={item.surface} className="align-top">
                      <td className="px-4 py-3.5 font-medium text-slate-100 break-words">{item.surface}</td>
                      <td className="px-3 py-3.5 font-mono-tabular text-[11px] text-slate-400 break-words">
                        {item.v1Source}
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={
                            item.classification === 'Read-Only Wired'
                              ? 'text-[#38BDF8] font-medium'
                              : item.classification === 'Ported to V2' || item.classification === 'Reused Contract'
                                ? 'text-emerald-300 font-medium'
                                : 'text-amber-300 font-medium'
                          }
                        >
                          {item.classification}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-slate-300 leading-relaxed break-words">{item.summary}</td>
                      <td className="px-4 py-3.5 text-slate-400 leading-relaxed break-words">{item.safeguard}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Roadmap & Oaktown Brain Architecture */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          {/* Oaktown Brain Sync Architecture Card */}
          <div className="hud-panel-accent rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
                  <BookOpen className="h-4 w-4" />
                  <span>Oaktown Brain Knowledge Sync Interface (Phase 1.5 Inactive)</span>
                </p>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Private GitHub Read-Only Server Sync → Approved Supabase Cache
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-amber-300">
                Sync: INACTIVE · Pending Backend Verification &amp; Oaktownbrain Audit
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
        </div>
      )}
    </section>
  );
}
