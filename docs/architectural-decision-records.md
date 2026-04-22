# Architectural Decision Records (ADR)

> Every significant technical decision is recorded here with context and rationale.
> Format: ADR-NNN: Title — Date — Status

---

## ADR-001: Centralized Orchestrator with Single SOT Writer

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Need to coordinate dozens of concurrent agents without data inconsistency.
- **Decision**: Single Orchestrator agent is the ONLY writer to state.yaml (SOT). All other agents are read-only. Enforced by `sot_write_guard.py` hook with lock mechanism.
- **Rationale**: Eliminates race conditions structurally. Lock-based hook provides defense-in-depth beyond behavioral instructions.
- **Alternatives Rejected**: Distributed writes with conflict resolution (too complex, inconsistency risk).

## ADR-002: File-Based Inter-Agent Communication

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Agents need to share results without coupling.
- **Decision**: Agents write to isolated output files (`outputs/<phase>/output-<type>-<id>-en.md`). Orchestrator reads and merges.
- **Rationale**: Files are inspectable, debuggable, recoverable. Zero shared mutable state between agents.
- **Alternatives Rejected**: In-memory message passing (not persistent across sessions), shared database (over-engineering).

## ADR-003: English-First Execution with Korean Translation Pair

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: AI produces higher quality output in English. User needs Korean deliverables.
- **Decision**: All agents reason and produce output in English. After quality gates pass, Orchestrator spawns @translator sub-agent to produce Korean pair. Both registered in SOT.
- **Rationale**: Maximizes AI reasoning quality (English) while delivering user-needed Korean. Leverages existing translator.md + glossary.yaml + validate_translation.py.
- **Alternatives Rejected**: Bilingual agents (quality degradation), post-hoc batch translation (loses per-task context).

## ADR-004: Quality-Based Agent Type Selection

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Need to choose between sub-agent, agent-teams, and swarm for each task.
- **Decision**: Selection criterion is always "which produces higher quality output?" — never speed or token cost. Decision matrix per phase defined in §22 of workflow-coding.md.
- **Rationale**: Absolute Standard #1 (quality above all) demands this. Some tasks benefit from focused single-expert (sub-agent), others from collaboration (teams) or competing approaches (swarm).
- **Alternatives Rejected**: Always use teams (wasteful for simple tasks), always use sub-agents (misses collaboration benefits).

## ADR-005: Additive-Only Integration (Zero Modification to Existing)

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Existing infrastructure (24 hooks, 3 agents, 2 skills, RLM system) must be preserved.
- **Decision**: All new infrastructure is ADDITIVE. New hooks append to settings.json. New agents/skills/commands are new files. No existing file is modified.
- **Rationale**: Eliminates regression risk. Existing system continues to function identically. New capabilities layer on top.
- **Alternatives Rejected**: Refactoring existing hooks (breaks RLM guarantee), replacing agents (loses proven behavior).

## ADR-006: Lock-Based SOT Write Guard

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Claude Code hooks cannot identify which agent is calling. Need to enforce single-writer rule.
- **Decision**: Dual-layer enforcement: (1) behavioral — agent instructions say "never write SOT", (2) structural — Orchestrator creates `.sot-write-lock` before writing, hook checks lock existence.
- **Rationale**: Behavioral enforcement is primary (agents follow instructions). Lock is defense-in-depth for hallucination/bug scenarios. Lock auto-expires at 300s to prevent deadlock.
- **Alternatives Rejected**: Agent identity verification (not available in hook API), honor system only (insufficient for safety-critical constraint).

## ADR-007: Orchestrator-Driven Translation (Not Hook-Triggered)

- **Date**: 2026-04-21
- **Status**: Accepted
- **Context**: Claude Code hooks cannot spawn agents. Translation needs intelligent orchestration.
- **Decision**: Orchestrator drives translation: after quality gates pass, Orchestrator spawns @translator sub-agent. Hooks (translation_trigger.py, english_enforcement.py) are advisory warnings only.
- **Rationale**: Orchestrator has full context (task, phase, quality score). Hook would be "dumb trigger" — Orchestrator is "intelligent trigger". Keeps SOT write authority with Orchestrator.
- **Alternatives Rejected**: Hook-triggered translation (hooks can't spawn agents), agent self-translation (quality degradation, non-English reasoning).
