import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { BootStage } from './components/BootStage';
import { CommandPalette } from './components/CommandPalette';
import { DebriefStage } from './components/DebriefStage';
import { FocusStage } from './components/FocusStage';
import { FullListView } from './components/FullListView';
import { LeftRail } from './components/LeftRail';
import { LinkedModuleShell } from './components/LinkedModuleShell';
import { ParkItModal } from './components/ParkItModal';
import { RoadmapView } from './components/RoadmapView';
import { ScanStage } from './components/ScanStage';
import { TopBar } from './components/TopBar';
import {
  buildSodApprovalProof,
  createUndoSnapshot,
  formatDualClocks,
  getEffectiveElapsedSeconds,
  hasRecordedDependency,
  isTaskActive,
  pauseAndSwitchToUrgent,
  resumePausedTask,
  sortFocusQueue,
} from './domain/opsEngine';
import { createInitialSyntheticDemoState, DEMO_INTERRUPTIONS } from './services/demoData';
import {
  clearPersistedDeckState,
  loadPersistedDeckState,
  savePersistedDeckState,
} from './services/persistence';
import type {
  CommandDeckState,
  LinkedToolModule,
  OpsModuleId,
  OpsTask,
  ShiftStage,
  WaitingParty,
  WorkspaceMode,
} from './types/ops';

export default function App() {
  const [state, setState] = useState<CommandDeckState>(() => {
    const loaded = loadPersistedDeckState();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const requestedStage = params.get('stage');
      if (requestedStage === 'boot' || requestedStage === 'scan' || requestedStage === 'focus' || requestedStage === 'debrief') {
        return { ...loaded, activeModule: 'command-deck', workspaceMode: 'deck', stage: requestedStage };
      }
      if (params.get('autostart') === '1') {
        return { ...loaded, activeModule: 'command-deck', workspaceMode: 'deck', stage: 'focus' };
      }
      if (params.get('view') === 'full-list') {
        return { ...loaded, activeModule: 'command-deck', workspaceMode: 'full-list' };
      }
    }
    return loaded;
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [parkItOpen, setParkItOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Live 1-second clock + timer tick
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist every shift state update across refreshes and accidental browser closures
  useEffect(() => {
    savePersistedDeckState(state);
  }, [state]);

  // Sync Low-Stimulation mode onto document root
  useEffect(() => {
    document.documentElement.dataset.lowStim = String(state.lowStim);
  }, [state.lowStim]);

  // Global keyboard shortcuts: Cmd/Ctrl+K (Palette), P (Park It), Escape (Close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setParkItOpen(false);
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setParkItOpen(false);
        setMobileNavOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPaletteOpen(false);
        setParkItOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const clocks = useMemo(() => formatDualClocks(new Date(nowMs)), [nowMs]);
  const easternDay = clocks.eastern.isoDate;

  const activeTask = useMemo(
    () => state.tasks.find((t) => t.id === state.activeTaskId && isTaskActive(t) && !hasRecordedDependency(t)) ?? null,
    [state.tasks, state.activeTaskId],
  );

  const effectiveElapsedSeconds = useMemo(() => {
    if (!activeTask) return 0;
    return getEffectiveElapsedSeconds(
      activeTask.elapsedSeconds,
      state.timerRunning,
      state.timerStartedAtMs,
      nowMs,
    );
  }, [activeTask, state.timerRunning, state.timerStartedAtMs, nowMs]);

  const orderedFocusQueue = useMemo(() => {
    const activeActionable = sortFocusQueue(state.tasks, easternDay);
    const prioritized = state.approvedQueueIds
      .map((id) => activeActionable.find((t) => t.id === id))
      .filter((t): t is OpsTask => Boolean(t));
    const remainder = activeActionable.filter((t) => !state.approvedQueueIds.includes(t.id));
    return [...prioritized, ...remainder];
  }, [state.tasks, state.approvedQueueIds, easternDay]);

  const nextTwoTasks = useMemo(
    () => orderedFocusQueue.filter((t) => t.id !== activeTask?.id).slice(0, 2),
    [orderedFocusQueue, activeTask?.id],
  );

  const pausedEntries = useMemo(
    () =>
      state.pausedStack
        .map((entry) => {
          const task = state.tasks.find((t) => t.id === entry.taskId);
          return task ? { entry, task } : null;
        })
        .filter((item): item is { entry: (typeof state.pausedStack)[number]; task: OpsTask } => Boolean(item)),
    [state.pausedStack, state.tasks],
  );

  const metrics = useMemo(() => {
    const active = state.tasks.filter((t) => isTaskActive(t));
    const urgentCount = active.filter((t) => !hasRecordedDependency(t) && (t.priorityLevel === 1 || (t.dueDate && t.dueDate <= easternDay))).length;
    const waitingLeslieCount = active.filter((t) => t.waitingOn === 'Leslie').length;
    const waitingGarryCount = active.filter((t) => t.waitingOn === 'Garry').length;
    const pendingIntakeCount = state.intakeProposals.filter((p) => p.status === 'pending_review').length;
    const completedTonightCount = state.tasks.filter(
      (t) => t.status === 'completed' && t.eodCompletion?.completedBy === 'Huzy' && t.eodCompletion.workDate === easternDay,
    ).length;
    const openParkedCount = state.parkedItems.filter((p) => !p.resolved).length;
    return {
      urgentCount,
      waitingLeslieCount,
      waitingGarryCount,
      pendingIntakeCount,
      completedTonightCount,
      openParkedCount,
    };
  }, [state.tasks, state.intakeProposals, state.parkedItems, easternDay]);

  // --- Handlers ---

  const freezeCurrentTimerIntoTasks = (prev: CommandDeckState, atMs: number): OpsTask[] => {
    if (!prev.activeTaskId || !prev.timerRunning) return prev.tasks;
    return prev.tasks.map((t) =>
      t.id === prev.activeTaskId
        ? {
            ...t,
            elapsedSeconds: getEffectiveElapsedSeconds(t.elapsedSeconds, prev.timerRunning, prev.timerStartedAtMs, atMs),
          }
        : t,
    );
  };

  const handleSelectStage = (stage: ShiftStage) => {
    setMobileNavOpen(false);
    setState((prev) => ({
      ...prev,
      activeModule: 'command-deck',
      workspaceMode: 'deck',
      stage,
    }));
  };

  const handleSelectWorkspaceMode = (mode: WorkspaceMode) => {
    setMobileNavOpen(false);
    setState((prev) => ({
      ...prev,
      activeModule: 'command-deck',
      workspaceMode: mode,
    }));
  };

  const handleSelectModule = (mod: OpsModuleId) => {
    setMobileNavOpen(false);
    setState((prev) => ({
      ...prev,
      activeModule: mod,
    }));
  };

  const handleToggleTimer = () => {
    const atMs = Date.now();
    setState((prev) => {
      if (!prev.activeTaskId) return prev;
      if (prev.timerRunning) {
        return {
          ...prev,
          tasks: freezeCurrentTimerIntoTasks(prev, atMs),
          timerRunning: false,
          timerStartedAtMs: null,
        };
      }
      return {
        ...prev,
        timerRunning: true,
        timerStartedAtMs: atMs,
        tasks: prev.tasks.map((t) =>
          t.id === prev.activeTaskId && t.status === 'pending' ? { ...t, status: 'in_progress' } : t,
        ),
      };
    });
  };

  const handleSwitchToTask = (targetTaskId: string, reason = 'Switched task manually') => {
    const atMs = Date.now();
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === targetTaskId);
      if (!target) return prev;
      if (prev.activeTaskId === targetTaskId) {
        return { ...prev, activeModule: 'command-deck', workspaceMode: 'deck', stage: 'focus' };
      }
      const switched = pauseAndSwitchToUrgent({
        tasks: prev.tasks,
        activeTaskId: prev.activeTaskId,
        timerRunning: prev.timerRunning,
        timerStartedAtMs: prev.timerStartedAtMs,
        pausedStack: prev.pausedStack,
        urgentTask: { ...target, status: 'in_progress', waitingOn: null, blockedReason: null },
        reason,
        nowMs: atMs,
      });
      return {
        ...prev,
        ...switched,
        activeModule: 'command-deck',
        workspaceMode: 'deck',
        stage: 'focus',
        approvedQueueIds: prev.approvedQueueIds.includes(targetTaskId)
          ? prev.approvedQueueIds
          : [targetTaskId, ...prev.approvedQueueIds],
      };
    });
  };

  const handleSimulateInterruption = () => {
    setState((prev) => {
      const next = DEMO_INTERRUPTIONS[prev.interruptionDemoIndex % DEMO_INTERRUPTIONS.length];
      return {
        ...prev,
        activeModule: 'command-deck',
        workspaceMode: 'deck',
        stage: 'focus',
        pendingInterruption: { ...next, id: `${next.id}-${Date.now()}` },
        interruptionDemoIndex: prev.interruptionDemoIndex + 1,
      };
    });
  };

  const handlePauseAndSwitchInterruption = () => {
    const atMs = Date.now();
    setState((prev) => {
      const incoming = prev.pendingInterruption;
      if (!incoming) return prev;
      const newTaskId = `task-int-${atMs}`;
      const urgentTask: OpsTask = {
        id: newTaskId,
        code: `URG-${String(atMs).slice(-3)}`,
        title: incoming.taskTitle,
        nextAction: incoming.nextAction,
        priorityLevel: 1,
        status: 'in_progress',
        workflowModule: incoming.workflowModule,
        propertyLabel: incoming.propertyLabel,
        unitLabel: incoming.unitLabel,
        recipientLabel: null,
        recordedAmountCents: null,
        dueDate: easternDay,
        waitingOn: null,
        waitingSinceHours: null,
        blockedReason: null,
        updatedAt: new Date(atMs).toISOString(),
        elapsedSeconds: 0,
        externalLinks: [{ label: 'REI Hub', system: 'REI Hub', url: 'https://app.reihub.net/' }],
        sourceNote: `Urgent interruption from ${incoming.sender}`,
        sopId: incoming.sopId,
      };

      const switched = pauseAndSwitchToUrgent({
        tasks: prev.tasks,
        activeTaskId: prev.activeTaskId,
        timerRunning: prev.timerRunning,
        timerStartedAtMs: prev.timerStartedAtMs,
        pausedStack: prev.pausedStack,
        urgentTask,
        reason: incoming.headline,
        nowMs: atMs,
      });

      return {
        ...prev,
        ...switched,
        pendingInterruption: null,
        approvedQueueIds: [newTaskId, ...prev.approvedQueueIds],
      };
    });
  };

  const handleQueueInterruption = () => {
    const atMs = Date.now();
    setState((prev) => {
      const incoming = prev.pendingInterruption;
      if (!incoming) return prev;
      const newTaskId = `task-int-${atMs}`;
      const queuedTask: OpsTask = {
        id: newTaskId,
        code: `URG-${String(atMs).slice(-3)}`,
        title: incoming.taskTitle,
        nextAction: incoming.nextAction,
        priorityLevel: 1,
        status: 'pending',
        workflowModule: incoming.workflowModule,
        propertyLabel: incoming.propertyLabel,
        unitLabel: incoming.unitLabel,
        recipientLabel: null,
        recordedAmountCents: null,
        dueDate: easternDay,
        waitingOn: null,
        waitingSinceHours: null,
        blockedReason: null,
        updatedAt: new Date(atMs).toISOString(),
        elapsedSeconds: 0,
        externalLinks: [],
        sourceNote: `Queued from ${incoming.sender} interruption`,
        sopId: incoming.sopId,
      };
      return {
        ...prev,
        tasks: [queuedTask, ...prev.tasks],
        approvedQueueIds: [...prev.approvedQueueIds, newTaskId],
        pendingInterruption: null,
      };
    });
  };

  const handleParkInterruption = () => {
    setState((prev) => {
      const incoming = prev.pendingInterruption;
      if (!incoming) return prev;
      return {
        ...prev,
        pendingInterruption: null,
        parkedItems: [
          {
            id: `park-${Date.now()}`,
            text: `${incoming.headline}: ${incoming.detail}`,
            sourceStage: 'focus',
            linkedTaskCode: activeTask?.code ?? null,
            capturedAt: new Date().toISOString(),
            persistenceStatus: 'saved_local_preview',
            resolved: false,
          },
          ...prev.parkedItems,
        ],
      };
    });
  };

  const handleResumePaused = (targetTaskId?: string) => {
    const atMs = Date.now();
    setState((prev) => {
      const resumed = resumePausedTask({
        tasks: prev.tasks,
        activeTaskId: prev.activeTaskId,
        timerRunning: prev.timerRunning,
        timerStartedAtMs: prev.timerStartedAtMs,
        pausedStack: prev.pausedStack,
        targetTaskId,
        nowMs: atMs,
      });
      return {
        ...prev,
        ...resumed,
        activeModule: 'command-deck',
        workspaceMode: 'deck',
        stage: 'focus',
      };
    });
  };

  const advanceToNextTaskId = (tasks: OpsTask[], approvedQueueIds: string[], excludeId: string): string | null => {
    const active = sortFocusQueue(tasks, easternDay).filter((t) => t.id !== excludeId);
    for (const qId of approvedQueueIds) {
      if (qId !== excludeId && active.some((t) => t.id === qId)) return qId;
    }
    return active[0]?.id ?? null;
  };

  const handleCompleteTask = (summary: string) => {
    const atMs = Date.now();
    const atIso = new Date(atMs).toISOString();
    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === prev.activeTaskId);
      if (!current) return prev;
      const finalElapsed = getEffectiveElapsedSeconds(
        current.elapsedSeconds,
        prev.timerRunning,
        prev.timerStartedAtMs,
        atMs,
      );
      const minutes = Math.max(1, Math.round(finalElapsed / 60));
      const activityId = `act-huzy-${atMs}`;

      const updatedTasks = prev.tasks.map((t) =>
        t.id === current.id
          ? {
              ...t,
              status: 'completed' as const,
              elapsedSeconds: finalElapsed,
              updatedAt: atIso,
              eodCompletion: {
                completedBy: 'Huzy',
                workDate: easternDay,
                summary,
                completedAt: atIso,
              },
            }
          : t,
      );

      const undoSnapshot = createUndoSnapshot(current, 'complete', activityId, atMs);

      // If a paused task was waiting underneath an urgent interruption, keep it ready to resume
      const nextActiveId =
        prev.pausedStack.length > 0
          ? prev.pausedStack[0].taskId
          : advanceToNextTaskId(updatedTasks, prev.approvedQueueIds, current.id);

      const nextPausedStack =
        prev.pausedStack.length > 0 && nextActiveId === prev.pausedStack[0].taskId
          ? prev.pausedStack.slice(1)
          : prev.pausedStack;

      return {
        ...prev,
        tasks: updatedTasks,
        activeTaskId: nextActiveId,
        timerRunning: false,
        timerStartedAtMs: null,
        pausedStack: nextPausedStack,
        undoSnapshot,
        activities: [
          {
            id: activityId,
            taskId: current.id,
            taskCode: current.code,
            performer: 'Huzy',
            workDate: easternDay,
            label: `${[current.propertyLabel, current.unitLabel].filter(Boolean).join(' ') || current.code} · ${current.title}`,
            summary,
            minutes: finalElapsed > 0 ? minutes : null,
            durationBasis: finalElapsed > 0 ? 'reported' : 'not_provided',
            occurredAt: atIso,
          },
          ...prev.activities,
        ],
      };
    });
  };

  const handleSetWaitingOn = (party: WaitingParty, reason: string) => {
    const atMs = Date.now();
    const atIso = new Date(atMs).toISOString();
    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === prev.activeTaskId);
      if (!current) return prev;
      const frozenElapsed = getEffectiveElapsedSeconds(
        current.elapsedSeconds,
        prev.timerRunning,
        prev.timerStartedAtMs,
        atMs,
      );
      const updatedTasks = prev.tasks.map((t) =>
        t.id === current.id
          ? {
              ...t,
              status: 'waiting' as const,
              waitingOn: party,
              waitingSinceHours: 0,
              blockedReason: reason,
              elapsedSeconds: frozenElapsed,
              updatedAt: atIso,
            }
          : t,
      );
      return {
        ...prev,
        tasks: updatedTasks,
        activeTaskId: advanceToNextTaskId(updatedTasks, prev.approvedQueueIds, current.id),
        timerRunning: false,
        timerStartedAtMs: null,
        undoSnapshot: createUndoSnapshot(current, 'waiting', null, atMs),
      };
    });
  };

  const handleDeferTask = () => {
    const atMs = Date.now();
    const atIso = new Date(atMs).toISOString();
    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === prev.activeTaskId);
      if (!current) return prev;
      const frozenElapsed = getEffectiveElapsedSeconds(
        current.elapsedSeconds,
        prev.timerRunning,
        prev.timerStartedAtMs,
        atMs,
      );
      const updatedTasks = prev.tasks.map((t) =>
        t.id === current.id
          ? {
              ...t,
              status: 'deferred' as const,
              elapsedSeconds: frozenElapsed,
              updatedAt: atIso,
            }
          : t,
      );
      return {
        ...prev,
        tasks: updatedTasks,
        activeTaskId: advanceToNextTaskId(updatedTasks, prev.approvedQueueIds, current.id),
        timerRunning: false,
        timerStartedAtMs: null,
        undoSnapshot: createUndoSnapshot(current, 'defer', null, atMs),
      };
    });
  };

  const handleUndoLastAction = () => {
    setState((prev) => {
      const snap = prev.undoSnapshot;
      if (!snap || Date.now() >= snap.expiresAtMs) return { ...prev, undoSnapshot: null };
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === snap.taskId ? snap.previousTask : t)),
        activities: snap.addedActivityId
          ? prev.activities.filter((a) => a.id !== snap.addedActivityId)
          : prev.activities,
        activeTaskId: snap.taskId,
        timerRunning: false,
        timerStartedAtMs: null,
        undoSnapshot: null,
      };
    });
  };

  const handleNextTask = () => {
    if (!activeTask) return;
    const next = nextTwoTasks[0];
    if (next) handleSwitchToTask(next.id, 'Moved to next queued task');
  };

  const handleApproveIntake = (proposalId: string, mode: 'merge' | 'create') => {
    const atIso = new Date().toISOString();
    setState((prev) => {
      const prop = prev.intakeProposals.find((p) => p.id === proposalId);
      if (!prop) return prev;

      const updatedProposals = prev.intakeProposals.map((p) =>
        p.id === proposalId ? { ...p, status: mode === 'merge' ? ('merged' as const) : ('approved' as const) } : p,
      );

      if (mode === 'merge' && prop.matchedTaskId) {
        return {
          ...prev,
          intakeProposals: updatedProposals,
          tasks: prev.tasks.map((t) =>
            t.id === prop.matchedTaskId
              ? {
                  ...t,
                  nextAction: `${t.nextAction} [${prop.code}: ${prop.proposedAction}]`,
                  updatedAt: atIso,
                }
              : t,
          ),
        };
      }

      const newId = `task-in-${Date.now()}`;
      const newTask: OpsTask = {
        id: newId,
        code: `OPS-${String(Date.now()).slice(-4)}`,
        title: prop.title,
        nextAction: prop.proposedAction,
        priorityLevel: prop.priorityLevel,
        status: 'pending',
        workflowModule:
          prop.category === 'Notice'
            ? 'notices'
            : prop.category === 'Renewal'
              ? 'renewals'
              : 'portfolio',
        propertyLabel: prop.propertyLabel,
        unitLabel: prop.unitLabel,
        recipientLabel: prop.recipientLabel,
        recordedAmountCents: prop.depositUnverified ? null : prop.reportedAmountCents,
        dueDate: prop.requestedDueDate,
        waitingOn: null,
        waitingSinceHours: null,
        blockedReason: null,
        updatedAt: atIso,
        elapsedSeconds: 0,
        externalLinks: [],
        sourceNote: `Approved from ${prop.source} (${prop.code})`,
        sopId: prop.category === 'Notice' ? 'sop-notices-delinquency' : 'sop-portfolio-ops',
      };

      return {
        ...prev,
        intakeProposals: updatedProposals,
        tasks: [newTask, ...prev.tasks],
        approvedQueueIds: [newId, ...prev.approvedQueueIds],
      };
    });
  };

  const handleParkIntake = (proposalId: string) => {
    setState((prev) => {
      const prop = prev.intakeProposals.find((p) => p.id === proposalId);
      if (!prop) return prev;
      return {
        ...prev,
        intakeProposals: prev.intakeProposals.map((p) =>
          p.id === proposalId ? { ...p, status: 'parked' as const } : p,
        ),
        parkedItems: [
          {
            id: `park-${Date.now()}`,
            text: `${prop.code}: ${prop.title} — ${prop.proposedAction}`,
            sourceStage: 'scan',
            linkedTaskCode: null,
            capturedAt: new Date().toISOString(),
            persistenceStatus: 'saved_local_preview',
            resolved: false,
          },
          ...prev.parkedItems,
        ],
      };
    });
  };

  const handleDismissIntake = (proposalId: string) => {
    setState((prev) => ({
      ...prev,
      intakeProposals: prev.intakeProposals.map((p) =>
        p.id === proposalId ? { ...p, status: 'dismissed' as const } : p,
      ),
    }));
  };

  const handleApproveSodAndFocus = () => {
    setState((prev) => {
      const reviewedCount = prev.intakeProposals.filter((p) => p.status !== 'pending_review').length;
      const proof = buildSodApprovalProof({
        workDate: easternDay,
        approvedQueueIds: prev.approvedQueueIds,
        intakeReviewedCount: reviewedCount,
      });
      const firstActive =
        prev.activeTaskId && prev.tasks.some((t) => t.id === prev.activeTaskId && isTaskActive(t) && !hasRecordedDependency(t))
          ? prev.activeTaskId
          : orderedFocusQueue[0]?.id ?? null;

      return {
        ...prev,
        sodApproval: proof,
        activeTaskId: firstActive,
        activeModule: 'command-deck',
        workspaceMode: 'deck',
        stage: 'focus',
      };
    });
  };

  const handleAddParked = (text: string) => {
    setState((prev) => ({
      ...prev,
      parkedItems: [
        {
          id: `park-${Date.now()}`,
          text,
          sourceStage: prev.activeModule === 'command-deck' ? prev.stage : prev.activeModule,
          linkedTaskCode: activeTask?.code ?? null,
          capturedAt: new Date().toISOString(),
          persistenceStatus: 'saved_local_preview',
          resolved: false,
        },
        ...prev.parkedItems,
      ],
    }));
  };

  const handleToggleResolveParked = (id: string) => {
    setState((prev) => ({
      ...prev,
      parkedItems: prev.parkedItems.map((item) =>
        item.id === id ? { ...item, resolved: !item.resolved } : item,
      ),
    }));
  };

  const handleRecordModuleProgress = (note: string) => {
    const atIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: `act-mod-${Date.now()}`,
          taskId: activeTask?.id ?? null,
          taskCode: activeTask?.code ?? 'OPS',
          performer: 'Huzy',
          workDate: easternDay,
          label: activeTask ? `${activeTask.code} · Verification Checkpoint` : 'Module Checkpoint',
          summary: note,
          minutes: null,
          durationBasis: 'not_provided',
          occurredAt: atIso,
        },
        ...prev.activities,
      ],
    }));
  };

  const handleResetDemo = () => {
    clearPersistedDeckState();
    setState(createInitialSyntheticDemoState(new Date()));
  };

  return (
    <div className="flex min-h-screen bg-[#060A11] text-[#F1F5F9]">
      {/* Desktop Left Rail */}
      <div className="hidden lg:flex">
        <LeftRail
          stage={state.stage}
          workspaceMode={state.workspaceMode}
          activeModule={state.activeModule}
          activeTaskCode={activeTask?.code ?? null}
          pausedCount={pausedEntries.length}
          parkedCount={metrics.openParkedCount}
          pendingIntakeCount={metrics.pendingIntakeCount}
          onSelectStage={handleSelectStage}
          onSelectFullList={() => handleSelectWorkspaceMode('full-list')}
          onSelectModule={handleSelectModule}
          onResetDemo={handleResetDemo}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div className="relative flex" onClick={(e) => e.stopPropagation()}>
            <LeftRail
              stage={state.stage}
              workspaceMode={state.workspaceMode}
              activeModule={state.activeModule}
              activeTaskCode={activeTask?.code ?? null}
              pausedCount={pausedEntries.length}
              parkedCount={metrics.openParkedCount}
              pendingIntakeCount={metrics.pendingIntakeCount}
              onSelectStage={handleSelectStage}
              onSelectFullList={() => handleSelectWorkspaceMode('full-list')}
              onSelectModule={handleSelectModule}
              onResetDemo={handleResetDemo}
            />
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="m-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0A111D] text-slate-200 border border-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          clocks={clocks}
          stage={state.stage}
          workspaceMode={state.workspaceMode}
          activeModule={state.activeModule}
          lowStim={state.lowStim}
          parkedCount={metrics.openParkedCount}
          hasPendingInterruption={Boolean(state.pendingInterruption)}
          onToggleWorkspaceMode={handleSelectWorkspaceMode}
          onToggleLowStim={() => setState((prev) => ({ ...prev, lowStim: !prev.lowStim }))}
          onOpenParkIt={() => setParkItOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onSimulateInterruption={handleSimulateInterruption}
          onToggleMobileNav={() => setMobileNavOpen((v) => !v)}
        />

        <main className="hud-ambient-grid flex-1 overflow-x-hidden overflow-y-auto">
          {state.activeModule === 'roadmap' ? (
            <RoadmapView />
          ) : state.activeModule !== 'command-deck' ? (
            <LinkedModuleShell
              moduleId={state.activeModule as LinkedToolModule}
              boundTask={activeTask}
              onReturnToFocus={() => handleSelectStage('focus')}
              onRecordModuleProgress={handleRecordModuleProgress}
            />
          ) : state.workspaceMode === 'full-list' ? (
            <FullListView
              tasks={state.tasks}
              approvedQueueIds={state.approvedQueueIds}
              activeTaskId={state.activeTaskId}
              onFocusTask={(id) => handleSwitchToTask(id, 'Focused from Full List')}
              onBulkAddToQueue={(ids) =>
                setState((prev) => ({
                  ...prev,
                  approvedQueueIds: Array.from(new Set([...ids, ...prev.approvedQueueIds])),
                }))
              }
              onBulkSetWaiting={(ids, party) =>
                setState((prev) => ({
                  ...prev,
                  tasks: prev.tasks.map((t) =>
                    ids.includes(t.id)
                      ? {
                          ...t,
                          status: 'waiting',
                          waitingOn: party,
                          waitingSinceHours: 0,
                          blockedReason: `Marked Waiting on ${party} via Bulk Mode`,
                        }
                      : t,
                  ),
                }))
              }
              onBulkDefer={(ids) =>
                setState((prev) => ({
                  ...prev,
                  tasks: prev.tasks.map((t) =>
                    ids.includes(t.id) ? { ...t, status: 'deferred' } : t,
                  ),
                }))
              }
              onReturnToDeck={() => handleSelectWorkspaceMode('deck')}
            />
          ) : state.stage === 'boot' ? (
            <BootStage
              clocks={clocks}
              urgentCount={metrics.urgentCount}
              waitingLeslieCount={metrics.waitingLeslieCount}
              waitingGarryCount={metrics.waitingGarryCount}
              renewalDueCount={state.renewals.length}
              pendingIntakeCount={metrics.pendingIntakeCount}
              completedTonightCount={metrics.completedTonightCount}
              parkedCount={metrics.openParkedCount}
              shiftStreak={state.shiftStreak}
              activeTask={activeTask}
              pausedTop={pausedEntries[0] ?? null}
              onBeginScan={() => handleSelectStage('scan')}
              onResumeFocus={() => handleSelectStage('focus')}
              onOpenFullList={() => handleSelectWorkspaceMode('full-list')}
            />
          ) : state.stage === 'scan' ? (
            <ScanStage
              easternDay={easternDay}
              tasks={state.tasks}
              approvedQueueIds={state.approvedQueueIds}
              intakeProposals={state.intakeProposals}
              renewals={state.renewals}
              sodApproval={state.sodApproval}
              onApproveIntake={handleApproveIntake}
              onParkIntake={handleParkIntake}
              onDismissIntake={handleDismissIntake}
              onToggleQueueMembership={(taskId) =>
                setState((prev) => ({
                  ...prev,
                  approvedQueueIds: prev.approvedQueueIds.includes(taskId)
                    ? prev.approvedQueueIds.filter((id) => id !== taskId)
                    : [taskId, ...prev.approvedQueueIds],
                }))
              }
              onJumpToFocusTask={(id) => handleSwitchToTask(id, 'Focused directly from Scan')}
              onResolveWaiting={(taskId) =>
                setState((prev) => ({
                  ...prev,
                  tasks: prev.tasks.map((t) =>
                    t.id === taskId
                      ? { ...t, status: 'pending', waitingOn: null, waitingSinceHours: null, blockedReason: null }
                      : t,
                  ),
                  approvedQueueIds: prev.approvedQueueIds.includes(taskId)
                    ? prev.approvedQueueIds
                    : [taskId, ...prev.approvedQueueIds],
                }))
              }
              onOpenModuleForTask={(mod, taskId) => {
                setState((prev) => ({
                  ...prev,
                  activeTaskId: taskId ?? prev.activeTaskId,
                  activeModule: mod,
                }));
              }}
              onApproveSodAndFocus={handleApproveSodAndFocus}
            />
          ) : state.stage === 'focus' ? (
            <FocusStage
              nowMs={nowMs}
              activeTask={activeTask}
              effectiveElapsedSeconds={effectiveElapsedSeconds}
              timerRunning={state.timerRunning}
              focusBlockMinutes={state.focusBlockMinutes}
              pausedEntries={pausedEntries}
              pendingInterruption={state.pendingInterruption}
              nextTwoTasks={nextTwoTasks}
              completedTonightCount={metrics.completedTonightCount}
              shiftStreak={state.shiftStreak}
              undoSnapshot={state.undoSnapshot}
              onToggleTimer={handleToggleTimer}
              onChangeFocusBlock={(mins) => setState((prev) => ({ ...prev, focusBlockMinutes: mins }))}
              onCompleteTask={handleCompleteTask}
              onSetWaitingOn={handleSetWaitingOn}
              onDeferTask={handleDeferTask}
              onParkCurrent={() => setParkItOpen(true)}
              onNextTask={handleNextTask}
              onSwitchToTask={(id) => handleSwitchToTask(id, 'Paused to handle upcoming task')}
              onPauseAndSwitchInterruption={handlePauseAndSwitchInterruption}
              onQueueInterruption={handleQueueInterruption}
              onParkInterruption={handleParkInterruption}
              onResumePaused={handleResumePaused}
              onUndoLastAction={handleUndoLastAction}
              onOpenLinkedModule={handleSelectModule}
              onOpenDebrief={() => handleSelectStage('debrief')}
            />
          ) : (
            <DebriefStage
              easternDay={easternDay}
              tasks={state.tasks}
              activities={state.activities}
              parkedItems={state.parkedItems}
              tomorrowPriorities={state.tomorrowPriorities}
              onAddTomorrowPriority={(text) =>
                setState((prev) => ({ ...prev, tomorrowPriorities: [...prev.tomorrowPriorities, text] }))
              }
              onRemoveTomorrowPriority={(idx) =>
                setState((prev) => ({
                  ...prev,
                  tomorrowPriorities: prev.tomorrowPriorities.filter((_, i) => i !== idx),
                }))
              }
              onResolveParked={handleToggleResolveParked}
            />
          )}
        </main>
      </div>

      {/* Global Overlays */}
      <CommandPalette
        open={paletteOpen}
        tasks={state.tasks}
        activeTaskCode={activeTask?.code ?? null}
        onClose={() => setPaletteOpen(false)}
        onSelectStage={handleSelectStage}
        onSelectFullList={() => handleSelectWorkspaceMode('full-list')}
        onSelectModule={handleSelectModule}
        onFocusTask={(id) => handleSwitchToTask(id, 'Focused via Command Palette')}
        onOpenParkIt={() => setParkItOpen(true)}
        onSimulateInterruption={handleSimulateInterruption}
      />

      <ParkItModal
        open={parkItOpen}
        activeTaskCode={activeTask?.code ?? null}
        parkedItems={state.parkedItems}
        onClose={() => setParkItOpen(false)}
        onAddParked={handleAddParked}
        onToggleResolved={handleToggleResolveParked}
      />
    </div>
  );
}
