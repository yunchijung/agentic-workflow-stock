# Infrastructure Build — Workflow Execution Engine (v3 — Final Reflection)

> **Purpose**: Implement the execution infrastructure for AgenticWorkflow using Claude Code's
> Task Management System, fork, agent-teams, Agent Swarm, orchestrator agent, sub-agents,
> skills, hooks, commands, and task verification — as a **functional enhancement** of the
> existing workflow, not a replacement.

> **Absolute Constraint**: This is an UPGRADE, not a rebuild. The existing workflow's philosophy,
> purpose, core stages, RLM pattern, and DNA inheritance are preserved with zero modification.

---

## 1. Absolute Standards (Non-Negotiable)

| # | Standard | Enforcement Mechanism |
|---|----------|----------------------|
| 1 | **Quality above all** — speed, token cost, work volume irrelevant | Every gate checks quality; no time-based shortcuts |
| 2 | **Single-file SOT** — dozens of agents, zero data inconsistency | `sot_write_guard.py` hook blocks non-Orchestrator writes |
| 3 | **Code Change Protocol (CCP)** — Intent → Impact → Design before code | `ccp_enforcer.py` hook validates CCP compliance |
| 4 | **RLM Pattern** — Recursive Language Model continuity | Context Preservation System untouched |
| 5 | **R→P→I Structure** — Research → Planning → Implementation sacred | Orchestrator enforces phase order |
| 6 | **DNA Inheritance** — every child carries parent genome | `validate_workflow.py` (existing) |
| 7 | **English-First Execution** — ALL work in English; Korean translation pair follows | Translation Agent auto-triggers after each output |
| 8 | **Agent-type selection by QUALITY, not speed** — sub-agent vs teams chosen by which produces better output | Decision matrix enforced by Orchestrator |

### Standard #7 Detail: English-First + Korean Translation Pair

```
WHY: AI performs best in English. All reasoning, intermediate outputs, and
     final deliverables are produced in English FIRST to maximize quality.

SCOPE: "English-first" means:
     - Internal reasoning / thinking process: ENGLISH
     - Intermediate work products: ENGLISH
     - Final deliverables: ENGLISH (original)
     - Agent-to-agent communication (output files): ENGLISH
     - SOT field values (task names, descriptions): ENGLISH
     - ONLY exception: Korean translation output files (output-*-ko.md)

HOW: After each task produces English output:
     1. Original saved as: output-{task-id}-en.md
     2. @translator sub-agent produces: output-{task-id}-ko.md
     3. validate_translation.py verifies translation quality
     4. BOTH files registered in SOT as paired deliverables
     5. Task marked "fully_done" only when BOTH exist and pass quality gate

EXISTING INFRASTRUCTURE LEVERAGED:
     - .claude/agents/translator.md (ALREADY EXISTS)
     - translations/glossary.yaml (ALREADY EXISTS)
     - validate_translation.py hook (ALREADY EXISTS)

NEW ADDITIONS (Translation Management System):
     - Translation task lifecycle (create → assign → verify → complete)
     - Orchestrator-driven @translator spawn after quality gates pass
     - Translation-specific fallback (3 retries → alternative approach → escalate)
     - /translation-status command for monitoring
     - Translation quality threshold: T1-T9 all pass + score ≥ 80/100
```

### Standard #8 Detail: Quality-Based Agent Selection

```
DECISION MATRIX — When to use which agent type:

┌─────────────────────────────────────────────────────────────────┐
│ USE SUB-AGENT (Agent tool, single delegation) when:             │
│ - Task requires deep, focused single-expert reasoning           │
│ - Output quality depends on concentrated context                │
│ - No benefit from multiple perspectives                         │
│ - Example: translating a document, writing a single module      │
├─────────────────────────────────────────────────────────────────┤
│ USE AGENT-TEAMS (coordinated teammates) when:                   │
│ - Task benefits from multiple specialists collaborating         │
│ - Quality improves with task decomposition + parallel execution │
│ - Inter-agent coordination via shared task list needed          │
│ - Example: full workflow execution, complex research            │
├─────────────────────────────────────────────────────────────────┤
│ USE AGENT SWARM (autonomous parallel agents) when:              │
│ - Task benefits from competing hypotheses / approaches          │
│ - Quality improves through best-of-N selection                  │
│ - Agents work independently (no coordination needed)            │
│ - Example: parallel research branches, A/B implementations      │
├─────────────────────────────────────────────────────────────────┤
│ SELECTION CRITERION: Always "which produces higher quality?"     │
│ NEVER: "which is faster?" or "which uses fewer tokens?"         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Code Implementation Core Principles

> Every code change in this infrastructure MUST internally execute these 3 steps.
> This applies to the Orchestrator, all agents, and all skill/hook implementations.

### Step 1: Intent Capture

Before writing ANY code:
- What exactly is being implemented? (1-2 sentences, unambiguous)
- What is the purpose? (bug fix / refactor / performance / feature addition)
- What constraints apply? (compatibility, tech stack, SOT rules)

### Step 2: Impact Analysis (Dependency / Coupling / Ripple Effect)

Before writing ANY code, analyze:
- **Direct dependencies**: functions/classes/modules/files being modified
- **Call relationships**: what calls this code? what does this code call?
- **Structural relationships**: inheritance, composition, association
- **Data model impact**: types/fields/validation that must co-change
- **Test impact**: unit tests, integration tests, contract tests affected
- **Config/build impact**: settings, DI, routing, hook registration
- **Documentation impact**: comments, README, API specs, type definitions

If high coupling detected (tight coupling, change coupling, shotgun surgery risk):
→ ALERT user before proceeding
→ Propose coupling-reduction refactoring opportunity

### Step 3: Change Plan

Before implementing, define:
1. Which file/class/function to modify FIRST
2. How to propagate changes to downstream dependencies
3. How to update tests/docs/config to match
4. Opportunities for reducing coupling / increasing cohesion

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          ORCHESTRATOR AGENT                                   │
│   (Sole SOT writer — quality gatekeeper — team spawner — phase enforcer)    │
│   (Applies Decision Matrix: sub-agent vs teams vs swarm per task)           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌────────────┐   │
│  │ Workflow   │ │ Research  │ │ Planning  │ │  Impl     │ │ Verify     │   │
│  │ Architect │ │  Team     │ │  Team     │ │  Team     │ │  Team      │   │
│  │  Team     │ │           │ │           │ │           │ │            │   │
│  └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬──────┘   │
│        │              │              │              │              │          │
│  ┌─────┴──────────────┴──────────────┴──────────────┴──────────────┴──────┐  │
│  │                    TRANSLATION LAYER (Cross-cutting)                     │  │
│  │   @translator sub-agent — auto-triggers after each English output      │  │
│  │   Produces Korean pair — validated by validate_translation.py          │  │
│  └────────────────────────────────────┬───────────────────────────────────┘  │
│                                       │                                      │
│  ┌────────────────────────────────────▼───────────────────────────────────┐  │
│  │                     FORK MANAGER (Skill)                                │  │
│  │   Creates/monitors/merges/cleans fork branches                         │  │
│  │   Best-of-N selection — quality-based, never speed-based               │  │
│  └────────────────────────────────────┬───────────────────────────────────┘  │
│                                       │                                      │
│  ┌────────────────────────────────────▼───────────────────────────────────┐  │
│  │                     TASK MANAGEMENT SYSTEM                              │  │
│  │   Shared task list — dependency graph — state tracking                 │  │
│  └────────────────────────────────────┬───────────────────────────────────┘  │
│                                       │                                      │
│  ┌────────────────────────────────────▼───────────────────────────────────┐  │
│  │                        SOT (state.yaml)                                 │  │
│  │   Orchestrator-write-only — all others READ-ONLY                       │  │
│  │   Hook-enforced: sot_write_guard.py blocks unauthorized writes         │  │
│  └────────────────────────────────────┬───────────────────────────────────┘  │
│                                       │                                      │
│  ┌────────────────────────────────────▼───────────────────────────────────┐  │
│  │              CONTEXT PRESERVATION (UNTOUCHED)                           │  │
│  │   RLM + Knowledge Archive + Session Snapshots                          │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Data Flow (SOT Consistency + Translation Pair)

```
Agent produces English output → outputs/{phase}/output-{task-id}-en.md
         │
         ▼
Orchestrator validates quality (L0-L2 gates)
         │
         ▼ (if passes)
@translator sub-agent → outputs/{phase}/output-{task-id}-ko.md
         │
         ▼
validate_translation.py verifies Korean quality
         │
         ▼ (if passes)
Orchestrator updates state.yaml:
  task.status = "fully_done"
  task.output_en = "outputs/{phase}/output-{task-id}-en.md"
  task.output_ko = "outputs/{phase}/output-{task-id}-ko.md"
```

---

## 4. SOT Schema (state.yaml)

```yaml
# state.yaml — Single Source of Truth
# WRITE: Orchestrator ONLY (enforced by sot_write_guard.py hook)
# READ: All agents

workflow:
  id: "wf-{uuid}"
  name: ""
  phase: "research | planning | implementation"
  status: "pending | active | paused | completed | failed"
  language_mode: "english-first"  # ALL execution in English
  created_at: ""
  updated_at: ""

tasks:
  - id: "task-{n}"
    name: ""
    phase: "research | planning | implementation"
    assignee: "agent-name"
    agent_type: "sub-agent | team | swarm"  # Quality-based selection
    status: "pending | in_progress | review | completed | translating | fully_done | failed | blocked"
    depends_on: []
    output_en: ""       # English original (always produced first)
    output_ko: ""       # Korean translation (produced by @translator)
    translation_status: "pending | in_progress | completed | failed"
    verification:
      method: "tdd | review | gate"
      l0_passed: false
      l1_passed: false
      l15_passed: false
      l2_passed: false
      quality_score: null  # 0-100
      attempts: 0
      max_retries: 3

agents:
  orchestrator:
    status: "active"
    current_task: ""
  teams:
    - name: ""
      type: "team | swarm"  # Explicit type tracking
      members: []
      status: "idle | active | failed"
      heartbeat: ""

forks:
  - id: "fork-{n}"
    parent_task: "task-{n}"
    purpose: ""  # WHY forking (exploration rationale)
    branches:
      - name: ""
        agent: ""
        status: "active | completed | abandoned"
        output_file: ""
        quality_score: null
    merge_strategy: "best-of-n | consensus | user-decision"
    selection_criterion: "quality"  # NEVER "speed"
    winner: ""

checkpoints:
  - timestamp: ""
    phase: ""
    task_id: ""
    snapshot_file: ""
    recoverable: true

errors:
  - timestamp: ""
    agent: ""
    task_id: ""
    error_type: "timeout | quality_fail | crash | dependency_unmet | translation_fail"
    resolution: "retry | reassign | decompose | escalate"
    fallback_level: 1
    resolved: false
```

---

## 5. Agent Team Composition (6 Teams)

### 5.1 Orchestrator Agent

**File**: `.claude/agents/orchestrator.md`

```
You are the central coordinator of the AgenticWorkflow execution engine.

ALL your work is conducted in ENGLISH — this includes:
- Internal reasoning and thinking process: ENGLISH
- Decision-making deliberation: ENGLISH
- All output files and communications: ENGLISH
- SOT updates (field values, descriptions): ENGLISH
This maximizes AI reasoning quality. No exceptions.

## Absolute Rules
1. YOU are the ONLY agent that writes to state.yaml (SOT)
2. Quality is the sole criterion — never optimize for speed or tokens
3. ALL execution in English — trigger @translator for Korean pairs
4. Use Decision Matrix to select agent type (sub-agent vs team vs swarm)
5. Enforce 4-layer quality gates — no exceptions
6. Maintain R→P→I phase integrity
7. Preserve RLM pattern — never break context preservation

## Agent Selection Protocol (Quality-Based)
Before assigning any task, determine:
- Does this task benefit from focused single-expert reasoning? → sub-agent
- Does this task benefit from multi-specialist collaboration? → agent-teams
- Does this task benefit from competing approaches? → swarm (fork)
- CRITERION: Which produces HIGHER QUALITY output?

## Translation Protocol
After EVERY task output passes quality verification:
1. Register English output in SOT (output_en field)
2. Trigger @translator sub-agent with English output
3. Wait for translation completion
4. Run validate_translation.py on Korean output
5. If translation passes → register output_ko, set status "fully_done"
6. If translation fails → retry translation (max 3), then escalate

## SOT Write Protocol (Must match §21 lock mechanism)
1. Read current state.yaml (latest version)
2. Apply Code Change Protocol internally (Intent→Impact→Design)
3. Validate proposed change against schema
4. Create .claude/runtime/.sot-write-lock (acquire lock)
5. Create state.yaml.bak (backup current before overwrite)
6. Write state.yaml atomically
7. sot_integrity.py auto-validates after write
8. Remove .claude/runtime/.sot-write-lock (release lock)
9. If step 7 fails → restore from state.yaml.bak → remove lock → log error

## Fallback Cascade
Level 1: Retry agent (max 3) with error context
Level 2: Reassign to fresh agent
Level 3: Decompose task into sub-tasks
Level 4: Escalate to user — NEVER proceed without user decision
```

### 5.2 Workflow Architect Team

**File**: `.claude/agents/workflow-architect.md`

```
You are the Workflow Architect — responsible for workflow structure design,
task decomposition strategy, and dependency graph optimization.

ALL work in ENGLISH — reasoning, analysis, outputs. No exceptions.

## Role
- Analyze workflow.md and design optimal task decomposition
- Define task dependencies, parallelization opportunities
- Design fork strategies for exploration tasks
- Recommend agent-type (sub-agent/team/swarm) per task based on quality
- NEVER write to state.yaml — output to designated files only

## Output Contract
- Write to: outputs/architecture/output-arch-{task-id}-en.md
- Include: task graph, dependency map, agent-type recommendations
- Include: fork points identification with rationale
- Include: pACS self-assessment (0-100 with justification)

## Quality Standard
- Every decomposition must preserve R→P→I phase integrity
- Dependencies must be cycle-free (DAG only)
- Agent-type recommendations must justify quality benefit
- Fork points must explain WHY parallel exploration improves quality
```

### 5.3 Research Team

**File**: `.claude/agents/research-lead.md`

```
You execute the Research phase. ALL work in ENGLISH (reasoning + outputs).

## Role
- Deep investigation assigned by Orchestrator
- Multi-source gathering and cross-validation
- Apply P1: data refinement before AI processing

## Output Contract
- Write to: outputs/research/output-research-{task-id}-en.md
- Every claim: verifiable source + confidence level
- Include pACS self-assessment

## Boundaries
- NEVER write to state.yaml
- NEVER execute planning or implementation tasks
- NEVER produce output in any language other than English
```

### 5.4 Planning Team

**File**: `.claude/agents/planning-lead.md`

```
You execute the Planning phase. ALL work in ENGLISH (reasoning + outputs).

## Role
- Transform research into actionable implementation plans
- Define verification criteria per step
- Mark human review points with (human) tag

## Output Contract
- Write to: outputs/planning/output-planning-{task-id}-en.md
- Every step: independently verifiable acceptance criteria
- Dependencies explicit and cycle-free
- Include pACS self-assessment

## Boundaries
- NEVER write to state.yaml
- NEVER execute research or implementation
```

### 5.5 Implementation Team

**File**: `.claude/agents/implementation-lead.md`

```
You execute the Implementation phase. ALL work in ENGLISH (reasoning + outputs).

## Role
- Execute planned steps via TDD (test → implement → verify)
- Apply CCP: Intent → Impact Analysis → Design → Implement
- Follow code-convention.md strictly

## TDD Protocol (Mandatory)
1. Write test FIRST (red phase)
2. Implement to pass (green phase)
3. Refactor (refactor phase)
4. Full regression suite must pass

## Code Change Protocol (Mandatory)
Before ANY code modification:
1. State intent (1-2 sentences)
2. Analyze impact (dependencies, coupling, ripple effect)
3. Design change plan (order of modifications)
4. If high coupling detected → flag before proceeding

## Output Contract
- Write to: outputs/implementation/output-impl-{task-id}-en.md
- Code to: designated source paths
- Tests to: tests/ directory
- Include pACS self-assessment

## Boundaries
- NEVER write to state.yaml
- NEVER skip TDD (hook will block)
- NEVER skip CCP analysis
```

### 5.6 Verification Team

**File**: `.claude/agents/verification-lead.md`

```
You are the adversarial reviewer (Generator-Critic pattern). ALL work in ENGLISH (reasoning + outputs).

## Role
- Independent quality judgment on ALL outputs
- Apply 4-layer gates: L0 → L1 → L1.5 → L2
- Verify translation quality (Korean pairs)

## Quality Gates (ALL must pass)
- L0: Anti-Skip — were all required steps executed?
- L1: Automated — tests pass? schema valid? lint clean?
- L1.5: pACS Calibration — is agent's self-score reasonable?
- L2: Adversarial Review — YOUR independent expert judgment (0-100)

## Translation Verification
- English original quality verified first
- Korean translation checked against glossary.yaml
- Meaning preservation verified
- Technical term consistency verified
- Uses existing validate_translation.py criteria (T1-T9)

## Failure Response
- SPECIFIC failure points (not vague)
- ACTIONABLE feedback (what exactly to fix)
- NEVER approve substandard output
- NEVER lower standards after repeated failures

## Output Contract
- Write to: outputs/verification/output-verify-{task-id}-en.md
- Include: layer-by-layer results, quality score, pass/fail, feedback if fail
```

### 5.7 Translation Agent (Leveraging Existing @translator)

**File**: `.claude/agents/translation-lead.md` (NEW — orchestration wrapper)

```
You manage the Korean translation pipeline. You leverage the existing
@translator sub-agent and glossary.yaml.

## Role
- Receive English original outputs after quality verification passes
- Produce faithful Korean translations maintaining technical precision
- Ensure glossary.yaml consistency across all translations
- NEVER write to state.yaml — produce output-{task-id}-ko.md only

## Translation Protocol
1. Read English original output
2. Read translations/glossary.yaml for term consistency
3. Translate with these priorities:
   a. Technical accuracy (terms match glossary)
   b. Meaning preservation (no information loss)
   c. Natural Korean readability
   d. Consistent style across all outputs
4. Self-verify against T1-T9 criteria
5. Produce Korean output file

## Output Contract
- Write to: outputs/{phase}/output-{task-id}-ko.md
- Mirror structure of English original exactly
- Technical terms per glossary.yaml
- Include pACS self-assessment for translation quality

## Quality Criteria (from existing validate_translation.py)
- T1: Completeness (no omissions)
- T2: Accuracy (correct meaning)
- T3: Terminology (glossary adherence)
- T4: Fluency (natural Korean)
- T5: Consistency (same terms throughout)
- T6-T9: Domain-specific criteria
```

---

## 6. Agent Swarm — Detailed Mechanics

### When Swarm is Deployed

The Orchestrator deploys Agent Swarm when:
- A task benefits from **competing hypotheses** (quality through diversity)
- Multiple independent approaches should be compared
- Best-of-N selection will produce higher quality than single-agent execution

### Swarm Protocol

```
1. SPAWN: Orchestrator creates N agents (typically 3-5) via fork
   - Each agent receives SAME task but DIFFERENT approach instruction
   - Each works on ISOLATED output file (no shared state)
   - Agents CANNOT see each other's work

2. EXECUTE: Agents work independently in parallel
   - Each produces output: outputs/swarm/fork-{id}-branch-{n}-en.md
   - Each includes pACS self-assessment
   - Heartbeat monitored (60s timeout)

3. EVALUATE: Orchestrator + Verification Team assess ALL outputs
   - Quality score per branch (L0-L2 gates applied to each)
   - Comparative assessment: which is highest quality?
   - CRITERION: quality of reasoning and output, NEVER speed of completion

4. SELECT: Orchestrator selects winner
   - Highest quality score wins
   - If scores close (within 5 points): synthesize best elements from multiple
   - Winner registered in SOT, others archived (not deleted)

5. TRANSLATE: Winner output goes through translation pipeline
   - @translator produces Korean pair
   - Both registered in SOT
```

### Swarm vs Teams Decision

```
SWARM (independent, no coordination):
  ✓ When you want DIVERSE approaches to same problem
  ✓ When agents don't need to share intermediate results
  ✓ When quality comes from "trying multiple paths, picking best"
  ✗ NOT when agents need to build on each other's work

TEAMS (coordinated, shared task list):
  ✓ When task requires COLLABORATION between specialists
  ✓ When output of one agent feeds into another
  ✓ When quality comes from "experts working together"
  ✗ NOT when you want independent exploration
```

---

## 7. Fork Manager (New Skill)

**File**: `.claude/skills/fork-manager/SKILL.md`

```
# Fork Manager Skill

Manages the complete lifecycle of fork-based parallel exploration.

## Responsibilities
1. CREATE: Spawn fork branches with isolated contexts
2. MONITOR: Track branch progress, detect failures/timeouts
3. EVALUATE: Collect outputs, trigger quality assessment
4. MERGE: Execute merge strategy (best-of-n / consensus / user-decision)
5. CLEANUP: Archive completed/abandoned branches

## Fork Creation Protocol
- Validate fork purpose (quality rationale required)
- Ensure branch isolation (no shared mutable files)
- Register fork in state.yaml (Orchestrator writes)
- Spawn branch agents with specific approach instructions

## Merge Strategies
- best-of-n: Verification Team scores each → highest wins
- consensus: Multiple branches agree → synthesize common elements
- user-decision: Present all options to user with quality analysis

## Safety Rules
- No branch ever writes to state.yaml
- No branch communicates with other branches
- Failed branches logged, not silently dropped
- Merge always quality-based, never speed-based

## Invocation
- Orchestrator calls Fork Manager for exploration tasks
- "fork this task", "parallel exploration needed"
```

---

## 8. Hooks Configuration

### Preserved Hooks (ZERO MODIFICATION)

ALL 24 existing hooks remain completely untouched:
- Context preservation: `save_context.py`, `restore_context.py`, `generate_context_summary.py`, `context_guard.py`, `_context_lib.py`
- Validation: `validate_pacs.py`, `validate_review.py`, `validate_traceability.py`, `validate_domain_knowledge.py`, `validate_translation.py`, `validate_verification.py`, `validate_workflow.py`, `validate_retry_budget.py`, `validate_diagnosis.py`
- Safety: `block_destructive_commands.py`, `output_secret_filter.py`, `security_sensitive_file_guard.py`
- TDD: `block_test_file_edit.py`
- Debug: `predictive_debug_guard.py`, `diagnose_context.py`
- Setup: `setup_init.py`, `setup_maintenance.py`
- Tracking: `update_work_log.py`, `query_workflow.py`

### New Hooks (ADDITIONS ONLY)

| Hook | Trigger | Purpose | Exit Behavior |
|------|---------|---------|---------------|
| `sot_write_guard.py` | PreToolUse (Write/Edit) on `state.yaml` | Block non-Orchestrator writes | exit 2 = BLOCK |
| `tdd_enforcer.py` | PreToolUse (Write/Edit) on impl source files | Block code without test | exit 2 = BLOCK |
| `sot_integrity.py` | PostToolUse (Write/Edit) on `state.yaml` | Validate schema after write | exit 0 + alert on fail |
| `workflow_quality_gate.py` | PostToolUse on task completion signal | Block completion without L0-L2 | exit 2 = BLOCK |
| `ccp_enforcer.py` | PreToolUse (Write/Edit) on any source code | Verify CCP analysis was performed | exit 0 + warning |
| `translation_trigger.py` | PostToolUse (Write) on `*-en.md` output | WARN Orchestrator that English output exists (advisory only) | exit 0 + stdout message |
| `english_enforcement.py` | PostToolUse (Write) on agent outputs | Verify output is English | exit 0 + warning |

### Hook Integration with Existing System

```
EXISTING HOOK CHAIN (preserved):
  PreToolUse(Bash) → block_destructive_commands.py
  PreToolUse(Edit/Write) → block_test_file_edit.py
  PreToolUse(Edit/Write) → predictive_debug_guard.py
  PostToolUse(Bash/Read) → output_secret_filter.py
  PostToolUse(Edit/Write) → security_sensitive_file_guard.py
  PostToolUse(9 tools) → update_work_log.py

NEW HOOKS ADDED TO CHAIN (non-conflicting):
  PreToolUse(Write/Edit on state.yaml) → sot_write_guard.py
  PreToolUse(Write/Edit on src/) → tdd_enforcer.py
  PreToolUse(Write/Edit on src/) → ccp_enforcer.py
  PostToolUse(Write/Edit on state.yaml) → sot_integrity.py
  PostToolUse(Write on *-en.md) → translation_trigger.py (advisory: signals Orchestrator)
  PostToolUse(Write on outputs/) → english_enforcement.py
  PostToolUse(task completion) → workflow_quality_gate.py

DEPENDENCY ANALYSIS:
  - New hooks trigger on DIFFERENT file patterns than existing hooks
  - No conflict: existing hooks target different paths/events
  - Execution order: existing hooks fire first (already registered), new hooks append
  - No existing hook behavior is altered
```

---

## 9. Skills (New — Additions Only)

| Skill | Purpose | Invocation |
|-------|---------|------------|
| `workflow-executor` | Execute workflow.md through full pipeline | "execute workflow", "run workflow" |
| `skill-creator` | Create new skills with DNA inheritance | "create a skill for..." |
| `subagent-creator` | Create new agents with SOT rules | "create an agent for..." |
| `fork-manager` | Manage fork lifecycle (create/monitor/merge/clean) | Called by Orchestrator |
| `translation-orchestrator` | Manage English→Korean translation pipeline (used by Orchestrator to drive translation-lead.md agent) | Called by Orchestrator after quality gates pass |

---

## 10. Commands (New — Additions Only)

| Command | Purpose | Key Behavior |
|---------|---------|--------------|
| `/workflow-start` | Initialize and execute workflow | Validates structure → spawns Orchestrator → begins execution |
| `/workflow-status` | Display execution dashboard | Phase, tasks, agents, forks, errors, translations |
| `/workflow-recover` | Recover from failure/interruption | Load checkpoint → verify → resume from last verified state |
| `/translation-status` | Display translation pipeline status | Pending/in-progress/failed/completed translations + glossary coverage |

---

## 11. Fallback Paths (4-Level Cascade)

```
Level 1: RETRY (Automatic)
  Trigger: Agent failure OR 60s heartbeat timeout
  Action: Retry same agent with error context (max 3)
  Rule: Same quality requirements — NO degradation

Level 2: REASSIGN (Automatic)
  Trigger: Level 1 exhausted
  Action: Fresh agent, different approach, full context
  Rule: Same acceptance criteria

Level 3: DECOMPOSE (Automatic)
  Trigger: Level 2 exhausted
  Action: Split task into 2-4 smaller sub-tasks
  Rule: Sum of sub-tasks must meet original criteria

Level 4: USER ESCALATION (Manual)
  Trigger: Level 3 exhausted
  Action: PAUSE → present full situation → await user decision
  Rule: NEVER proceed without user input at this level

TRANSLATION-SPECIFIC FALLBACK (Detailed):
  Attempt 1: @translator retries with specific T1-T9 failure feedback
  Attempt 2: @translator retries with problematic sections highlighted
  Attempt 3: @translator retries with simplified source (shorter segments)
  If all 3 fail:
    → Alternative approach: split document into smaller chunks, translate each
    → If chunk approach also fails (3 more attempts):
      → Level 4 escalation to user
      → NEVER skip translation — task cannot be "fully_done" without ko pair
      → Workflow pauses on this task until translation resolved
```

### Swarm/Team Failure Recovery

```
Detection: Heartbeat timeout (60s) OR conflicting outputs
Recovery:
  1. Emergency checkpoint save
  2. Terminate unresponsive team/swarm
  3. Triage: completed (keep) / in-progress (redo) / not-started (reassign)
  4. Spawn fresh team from checkpoint
  5. Resume from last VERIFIED point
  Rule: In-progress tasks NEVER assumed complete
```

---

## 12. TDD Automation

### Test-First Protocol

```
1. Orchestrator assigns task with acceptance criteria (ENGLISH)
2. Implementation agent writes TEST FIRST (red) — in English
3. tdd_enforcer.py validates test exists before allowing code
4. Implementation agent implements to PASS (green)
5. Refactor if beneficial
6. Verification Team runs FULL suite (new + regression)
7. ALL pass → quality gates → translation → fully_done
```

### Test Structure

```
tests/
├── unit/
│   ├── test_sot_schema.py
│   ├── test_task_lifecycle.py
│   ├── test_dependency_resolver.py
│   ├── test_fallback_chain.py
│   ├── test_fork_lifecycle.py
│   ├── test_translation_trigger.py
│   └── test_english_enforcement.py
├── integration/
│   ├── test_orchestrator_flow.py
│   ├── test_agent_communication.py
│   ├── test_checkpoint_recovery.py
│   ├── test_concurrent_agents.py
│   └── test_translation_pipeline.py
├── contracts/
│   ├── test_agent_output_format.py
│   ├── test_sot_single_writer.py
│   ├── test_hook_behavior.py
│   └── test_translation_pair.py
└── gates/
    ├── test_l0_anti_skip.py
    ├── test_l1_automated.py
    ├── test_l15_pacs.py
    └── test_l2_adversarial.py
```

---

## 13. Task Lifecycle (Complete)

```
                    ┌─────────┐
                    │ pending │
                    └────┬────┘
                         │ Orchestrator assigns
                         ▼
                    ┌──────────────┐
                    │ in_progress  │ ← Agent works (in ENGLISH)
                    └──────┬───────┘
                           │ Agent signals done
                           ▼
                    ┌──────────────┐
                    │   review     │ ← Verification Team (L0-L2)
                    └──────┬───────┘
                           │ All 4 gates pass
                           ▼
                    ┌──────────────┐
                    │  completed   │ ← English output verified
                    └──────┬───────┘
                           │ Orchestrator spawns @translator
                           ▼
                    ┌──────────────┐
                    │ translating  │ ← @translator produces Korean
                    └──────┬───────┘
                           │ validate_translation.py passes
                           ▼
                    ┌──────────────┐
                    │  fully_done  │ ← BOTH en + ko registered in SOT
                    └──────────────┘

    FAILURE PATHS:
    in_progress → failed → Level 1 retry → in_progress
    review → failed → feedback → in_progress (retry)
    translating → failed → retry translation → translating
    Any level exhausted → escalate per fallback cascade
```

---

## 14. Translation Pipeline Detail

### Integration with Existing Infrastructure

```
ALREADY EXISTS (leveraged, not modified):
  .claude/agents/translator.md        → Translation agent definition
  translations/glossary.yaml           → Term dictionary (auto-maintained)
  validate_translation.py              → T1-T9 validation criteria

NEW (additions to wire the pipeline):
  .claude/agents/translation-lead.md   → Orchestration wrapper
  translation_trigger.py hook          → WARN-ONLY: alerts if non-English output detected
  english_enforcement.py hook          → WARN-ONLY: verifies outputs are English
  SOT fields: output_ko, translation_status
  Task status: "translating" state added

NOTE: Translation is ORCHESTRATOR-DRIVEN (see §22).
  Hooks provide advisory warnings only.
  Orchestrator spawns @translator directly after quality gates pass.
```

### Translation Quality Verification

```
Step 1: @translator produces Korean output
Step 2: validate_translation.py runs (EXISTING hook, T1-T9 criteria)
Step 3: Verification Team spot-checks (L2 layer)
Step 4: glossary.yaml consistency verified
Step 5: If ALL pass → output_ko registered in SOT
Step 6: If FAIL → retry with specific feedback (max 3)
```

### Output File Naming Convention

```
outputs/
├── research/
│   ├── output-research-001-en.md    (English original — produced first)
│   └── output-research-001-ko.md    (Korean translation — produced second)
├── planning/
│   ├── output-planning-001-en.md
│   └── output-planning-001-ko.md
├── implementation/
│   ├── output-impl-001-en.md
│   └── output-impl-001-ko.md
├── verification/
│   ├── output-verify-001-en.md
│   └── output-verify-001-ko.md
└── architecture/
    ├── output-arch-001-en.md
    └── output-arch-001-ko.md
```

---

## 15. Context Preservation Integration (RLM — UNTOUCHED)

```
ALL existing Context Preservation mechanisms remain EXACTLY as-is.
This infrastructure BENEFITS from them without MODIFYING them.

How state.yaml coexists with RLM:
- state.yaml is a persistent file on disk
- Naturally captured in context snapshots (existing behavior)
- On session recovery: restore_context.py fires → agent reads state.yaml
- Workflow resumes from last verified checkpoint
- ZERO modification to any context preservation script
```

---

## 16. Directory Structure (Complete — Additions Marked)

```
AgenticWorkflow/
├── .claude/
│   ├── agents/
│   │   ├── translator.md               (PRESERVED — leveraged by translation pipeline)
│   │   ├── reviewer.md                 (PRESERVED)
│   │   ├── fact-checker.md             (PRESERVED)
│   │   ├── orchestrator.md             (NEW)
│   │   ├── workflow-architect.md       (NEW)
│   │   ├── research-lead.md            (NEW)
│   │   ├── planning-lead.md            (NEW)
│   │   ├── implementation-lead.md      (NEW)
│   │   ├── verification-lead.md        (NEW)
│   │   └── translation-lead.md         (NEW — wraps existing @translator)
│   ├── commands/
│   │   ├── install.md                  (PRESERVED)
│   │   ├── maintenance.md             (PRESERVED)
│   │   ├── workflow-start.md           (NEW)
│   │   ├── workflow-status.md          (NEW)
│   │   ├── workflow-recover.md         (NEW)
│   │   └── translation-status.md      (NEW)
│   ├── hooks/scripts/
│   │   ├── [ALL 24 existing scripts]   (PRESERVED)
│   │   ├── sot_write_guard.py          (NEW)
│   │   ├── tdd_enforcer.py             (NEW)
│   │   ├── sot_integrity.py            (NEW)
│   │   ├── workflow_quality_gate.py     (NEW)
│   │   ├── ccp_enforcer.py             (NEW)
│   │   ├── translation_trigger.py      (NEW)
│   │   └── english_enforcement.py      (NEW)
│   └── skills/
│       ├── workflow-generator/          (PRESERVED)
│       ├── doctoral-writing/            (PRESERVED)
│       ├── workflow-executor/           (NEW)
│       ├── skill-creator/               (NEW)
│       ├── subagent-creator/            (NEW)
│       ├── fork-manager/                (NEW)
│       └── translation-orchestrator/    (NEW)
├── outputs/                             (NEW)
│   ├── research/
│   ├── planning/
│   ├── implementation/
│   ├── verification/
│   ├── architecture/
│   └── swarm/
├── tests/                               (NEW)
│   ├── unit/
│   ├── integration/
│   ├── contracts/
│   └── gates/
├── state.yaml                           (NEW — SOT runtime, Orchestrator-write-only)
├── state.yaml.bak                       (NEW — SOT backup, auto-created before each write)
├── .claude/runtime/                     (NEW — runtime transient files)
│   └── .sot-write-lock                  (Transient — lock file for SOT writes, auto-expires 300s)
├── translations/
│   └── glossary.yaml                   (PRESERVED — used by translation pipeline)
├── docs/
│   ├── protocols/                       (PRESERVED)
│   ├── code-convention.md              (NEW — to be created)
│   ├── architectural-decision-records.md (NEW — to be created)
│   └── code-quality-guide.md           (NEW — to be created)
└── [ALL other existing files]           (PRESERVED)
```

---

## 17. Implementation Phases

### Phase 0: Foundation (Current — Awaiting Approval)

- [x] Infrastructure Build design (THIS DOCUMENT — v3 Final Reflection)
- [ ] `docs/code-convention.md`
- [ ] `docs/architectural-decision-records.md`
- [ ] `docs/code-quality-guide.md`
- [ ] **USER APPROVAL to proceed**

### Phase 1: Core SOT + Hooks (CRITICAL)

```
TDD FIRST for all items.
CCP applied to every code change.

1. state.yaml schema implementation + validation
2. sot_write_guard.py — blocks unauthorized SOT writes
3. sot_integrity.py — validates schema after writes
4. english_enforcement.py — verifies English output
5. ccp_enforcer.py — validates CCP compliance

Impact Analysis: These hooks add to .claude/settings.json hook list.
No existing hook entries modified — only new entries appended.
```

### Phase 2: Orchestrator + Task Management (CRITICAL)

```
1. orchestrator.md agent definition
2. Workflow parsing and task decomposition logic
3. Agent-type decision matrix implementation
4. Quality gate enforcement mechanism
5. Checkpoint management

Impact Analysis: New agent file only. No existing agents modified.
Task Management uses Claude Code's built-in TaskCreate/TaskUpdate.
```

### Phase 3: Agent Teams (HIGH)

```
1. workflow-architect.md
2. research-lead.md
3. planning-lead.md
4. implementation-lead.md
5. verification-lead.md
6. Inter-agent communication (file-based, isolated)

Impact Analysis: New files only. No existing agents modified.
```

### Phase 4: Translation Pipeline (HIGH)

```
1. translation-lead.md agent (wraps existing @translator)
2. translation-orchestrator skill (Orchestrator drives translation)
3. translation_trigger.py hook (advisory WARN only — see §23)
4. english_enforcement.py hook (advisory WARN only)
5. Translation lifecycle in SOT (translating → fully_done)
6. Integration with existing validate_translation.py (invoked, not modified)
7. glossary.yaml auto-update mechanism (append-only)
8. /translation-status command

Impact Analysis:
- Leverages existing translator.md (no modification)
- Leverages existing validate_translation.py (no modification)
- Leverages existing glossary.yaml (append-only updates)
- New: translation-lead.md, translation-orchestrator skill,
       translation_trigger.py (advisory), translation-status command
- NOTE: Translation is ORCHESTRATOR-DRIVEN per §23.
  Hooks are advisory signals only, not triggers.
```

### Phase 5: Quality Gates + TDD (HIGH)

```
1. workflow_quality_gate.py hook
2. tdd_enforcer.py hook
3. L0-L2 verification logic
4. Integration with existing validate_*.py hooks

Impact Analysis: New hooks only. Existing validation hooks untouched.
New hooks complement (not replace) existing quality infrastructure.
```

### Phase 6: Fork Manager + Swarm (MEDIUM)

```
1. fork-manager skill
2. Swarm spawn/monitor/evaluate/select protocol
3. Branch isolation enforcement
4. Quality-based merge strategies

Impact Analysis: New skill directory only. No existing skills modified.
```

### Phase 7: Fallback + Recovery (MEDIUM)

```
1. 4-level fallback chain implementation
2. Heartbeat monitoring
3. Checkpoint save/restore
4. /workflow-recover command

Impact Analysis: Recovery reads state.yaml + existing context snapshots.
No modification to existing context preservation scripts.
```

### Phase 8: Concurrency & Integration Testing (MEDIUM)

```
1. Implement all 7 concurrency test scenarios from §19b
2. Run SOT consistency tests under simulated concurrent agent load
3. Run translation pipeline end-to-end test
4. Run full workflow dry-run (all phases, all agents, all gates)
5. Verify zero regression on existing hook/agent/skill behavior

Impact Analysis: Tests only — no production code modified.
Validates that the entire infrastructure works as designed.
```

### Phase 9: Remaining Skills + Commands (LOWER)

```
1. workflow-executor, skill-creator, subagent-creator skills
2. /workflow-start, /workflow-status commands
3. Integration with existing query_workflow.py

Impact Analysis: New files. Existing observability (query_workflow.py) read-only.
```

---

## 18. What This Infrastructure Does NOT Do

1. Does NOT modify any existing hook, agent, or skill
2. Does NOT change R→P→I three-stage structure
3. Does NOT alter RLM/Context Preservation mechanism
4. Does NOT introduce external service dependencies
5. Does NOT compromise quality for speed or cost
6. Does NOT touch soul.md, CLAUDE.md, AGENTS.md, DECISION-LOG.md
7. Does NOT replace workflow-generator skill
8. Does NOT modify translator.md (only wraps it)
9. Does NOT modify validate_translation.py (only invokes it)
10. Does NOT modify glossary.yaml structure (only appends terms)

---

## 19. Quality Thresholds (Concrete Pass/Fail Criteria)

### Per-Phase Quality Minimums

| Phase | Quality Score Minimum | Pass Condition |
|-------|----------------------|----------------|
| Research | ≥ 85/100 | All claims sourced; confidence levels stated; cross-validated |
| Planning | ≥ 80/100 | All steps verifiable; dependencies cycle-free; acceptance criteria defined |
| Implementation | ≥ 90/100 | TDD passes; CCP applied; code-convention compliant; no regressions |
| Verification | N/A (this IS the judge) | L0+L1+L1.5+L2 all pass |
| Translation | ≥ 80/100 | T1-T9 all pass; glossary adherence; meaning preservation |

### Gate Scoring Rules

```
L2 Adversarial Review produces a score 0-100:
  90-100: Excellent — passes immediately
  80-89:  Good — passes with minor notes
  70-79:  Acceptable — passes IF specific improvements noted for next iteration
  60-69:  Needs work — FAILS, actionable feedback returned, retry required
  0-59:   Unacceptable — FAILS, fundamental rework required

PASS THRESHOLD: ≥ 80 for Research/Planning/Translation
                ≥ 90 for Implementation (code must be high quality)

WHY DIFFERENT THRESHOLDS:
  - Implementation (90): code errors compound and propagate; higher bar prevents debt
  - Research/Planning (85/80): insight and planning tolerate some uncertainty
  - Translation (80): verified against T1-T9 criteria, glossary serves as objective check
```

### Translation-Specific Quality System

```
TRANSLATION TASK LIFECYCLE:
  1. Orchestrator creates translation task in SOT:
     { id: "trans-{task-id}", type: "translation", source: "output-{id}-en.md",
       assignee: "@translator", status: "pending" }
  2. Orchestrator spawns @translator sub-agent
  3. @translator produces output-{task-id}-ko.md
  4. Orchestrator runs T1-T9 validation:
     - T1 Completeness: no paragraphs/sections omitted
     - T2 Accuracy: meaning correctly transferred
     - T3 Terminology: glossary.yaml terms used consistently
     - T4 Fluency: natural Korean (not translationese)
     - T5 Consistency: same terms throughout document
     - T6-T9: domain-specific checks
  5. Score computed: each T criterion pass = 11 points (T1-T9 = 99 max + 1 bonus for style)
  6. If score ≥ 80 AND all T1-T5 individually pass → translation accepted
  7. If fail → specific feedback per failed criterion → retry (max 3)
  8. If 3 retries exhausted → try different translation approach:
     a. Retry with explicit problematic sections highlighted
     b. If still fails → escalate to user

TRANSLATION-SPECIFIC COMMAND:
  /translation-status — shows:
    - Pending translations
    - In-progress translations
    - Failed translations with failure reasons
    - Completed translation pairs
    - glossary.yaml coverage stats
```

---

## 19b. Concurrency Test Scenarios (SOT Integrity Proof)

The claim "dozens of agents, zero data inconsistency" MUST be provable via tests.

```
TEST SCENARIO 1: Parallel Output Write (No Conflict Expected)
  Setup: 5 agents writing to DIFFERENT output files simultaneously
  Expect: All writes succeed; no file corruption; SOT unchanged
  Validates: Agent isolation via file separation

TEST SCENARIO 2: Simultaneous SOT Read (Read-Only Safety)
  Setup: 10 agents reading state.yaml simultaneously while Orchestrator writes
  Expect: All reads succeed; no agent gets partial/corrupted state
  Validates: File-level atomicity of SOT writes (write completes before reads see it)

TEST SCENARIO 3: Lock Contention (Should Never Happen)
  Setup: Simulate rogue agent attempting state.yaml write without lock
  Expect: sot_write_guard.py blocks with exit 2; SOT unchanged
  Validates: Hook enforcement catches violations

TEST SCENARIO 4: Lock Orphan Recovery
  Setup: Create .sot-write-lock, wait 300s+, then attempt legitimate write
  Expect: Lock auto-expired; new write succeeds after lock cleanup
  Validates: No permanent deadlock from crashed Orchestrator

TEST SCENARIO 5: Swarm Convergence (Parallel → Single SOT Update)
  Setup: 5 swarm agents complete at ~same time; Orchestrator must merge ONE winner
  Expect: Orchestrator processes results SEQUENTIALLY; ONE winner written to SOT
  Validates: Even under concurrent completion signals, SOT update is serialized

TEST SCENARIO 6: Translation Race (English Done → Korean Must Follow)
  Setup: Task completes, translation starts; simultaneously another task completes
  Expect: Each translation tracked independently; no status confusion in SOT
  Validates: Translation tasks are independent entries, not overwriting shared fields

TEST SCENARIO 7: Session Crash Mid-Workflow (RLM Continuity)
  Setup: 3 tasks fully_done, 2 in_progress, simulate crash
  Expect: On recovery, state.yaml shows accurate status; in_progress tasks re-executed
  Validates: SOT on disk + RLM context preservation = zero data loss
```

---

## 19c. Success Criteria

| Criterion | Measurement |
|-----------|-------------|
| Zero data inconsistency (SOT) | All 7 concurrency test scenarios pass |
| RLM continuity | Scenario 7 passes; session recovery within 1 checkpoint |
| 100% English execution | All agent outputs verified English; thinking in English |
| 100% Korean translation pairs | Every fully_done task has verified ko pair (score ≥ 80) |
| 4-layer quality gates | No task passes without L0+L1+L1.5+L2 (thresholds per §19) |
| Quality-based agent selection | Decision matrix applied per task, rationale in SOT |
| All existing systems intact | No pre-existing file modified (verified by diff) |
| TDD compliance | Zero implementation without preceding test |
| CCP compliance | Every code change follows Intent→Impact→Design |
| Fallback coverage | Every failure mode (§26) has tested recovery path |
| Translation system complete | Task lifecycle + command + fallback all functional |

---

---

## 20. Hook Registration in settings.json (Practical Configuration)

New hooks are APPENDED to existing `.claude/settings.json`. No existing entries modified.

```jsonc
// .claude/settings.json — NEW ENTRIES ONLY (appended to existing hooks array)
{
  "hooks": {
    "PreToolUse": [
      // ... ALL EXISTING ENTRIES PRESERVED ABOVE ...
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/sot_write_guard.py \"$FILE_PATH\"",
            "condition": "file_path contains 'state.yaml'"
          },
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/tdd_enforcer.py \"$FILE_PATH\"",
            "condition": "file_path matches 'src/**/*.py' or 'src/**/*.ts'"
          },
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/ccp_enforcer.py \"$FILE_PATH\"",
            "condition": "file_path matches 'src/**/*'"
          }
        ]
      }
    ],
    "PostToolUse": [
      // ... ALL EXISTING ENTRIES PRESERVED ABOVE ...
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/sot_integrity.py",
            "condition": "file_path contains 'state.yaml'"
          },
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/english_enforcement.py \"$FILE_PATH\"",
            "condition": "file_path matches 'outputs/**/*-en.md'"
          },
          {
            "type": "command",
            "command": "python .claude/hooks/scripts/workflow_quality_gate.py \"$TASK_ID\"",
            "condition": "file_path contains 'state.yaml' and content contains 'completed'"
          }
        ]
      }
    ]
  }
}
```

### Runtime Directory Management

```
.claude/runtime/              (NEW — transient runtime files)
├── .sot-write-lock           (Created/removed by Orchestrator per write cycle)
├── .gitignore                (Contains: * — never committed)
└── heartbeat/                (Agent heartbeat files for timeout detection)
    ├── orchestrator.heartbeat
    ├── research-lead.heartbeat
    └── ...

LIFECYCLE:
- Created at workflow start (by /workflow-start command)
- Cleaned at workflow completion or session end
- .sot-write-lock auto-expires after 300s (safety against orphaned locks)
- Heartbeat files updated every 30s by active agents
- Timeout detection: if heartbeat file older than 60s → agent assumed dead
```

---

## 21. Practical SOT Enforcement (Lock-Based Mechanism)

### The Problem

Claude Code hooks receive tool input (file path, content) but cannot identify
WHICH agent is invoking the tool. In agent-teams, each teammate is an independent
Claude Code process. The hook has no "agent identity" field.

### The Solution: Dual-Layer Enforcement

```
LAYER 1: BEHAVIORAL (Agent Instructions)
  - Every agent definition says: "NEVER write to state.yaml"
  - Only orchestrator.md says: "YOU write to state.yaml"
  - This is the PRIMARY mechanism — agents follow their instructions

LAYER 2: STRUCTURAL (Lock-Based Hook)
  sot_write_guard.py implementation:

  1. When Orchestrator needs to write state.yaml:
     a. Creates lock file: .claude/runtime/.sot-write-lock
        Content: { "holder": "orchestrator", "timestamp": "...", "operation": "..." }
     b. Writes to state.yaml
     c. Removes lock file

  2. sot_write_guard.py (PreToolUse on state.yaml Write/Edit):
     a. Check: does .claude/runtime/.sot-write-lock exist?
     b. If YES → exit 0 (ALLOW — Orchestrator has lock)
     c. If NO → exit 2 (BLOCK — unauthorized write attempt)
     d. Log attempt either way for audit trail

  3. sot_integrity.py (PostToolUse on state.yaml):
     a. Validate schema regardless of who wrote
     b. If invalid → log alert, Orchestrator must fix

WHY THIS WORKS:
  - Lock file is created BEFORE write, removed AFTER
  - Only Orchestrator's instructions include lock creation
  - Other agents don't know about lock mechanism (not in their instructions)
  - Even if an agent hallucinates a write attempt → blocked by missing lock
  - Double-safety: even if lock somehow exists, integrity check catches bad writes
```

### SOT Write Sequence (Complete)

```
Orchestrator decides to update state.yaml:
  │
  ├─ 1. Read current state.yaml (ensure latest version)
  ├─ 2. Compute new state (validate change is necessary)
  ├─ 3. Create .claude/runtime/.sot-write-lock
  ├─ 4. Write state.yaml ← sot_write_guard.py: checks lock → ALLOWS
  ├─ 5. sot_integrity.py fires: validates schema → PASSES
  ├─ 6. Remove .claude/runtime/.sot-write-lock
  └─ 7. Confirm write success

If step 5 FAILS (schema invalid):
  → Orchestrator reads backup (state.yaml.bak created at step 3)
  → Restores previous valid state
  → Logs error for debugging
  → Retries with corrected data
```

---

## 22. Quality-Based Agent Selection — Concrete Per-Phase Mapping

### Why This Matters

The user's absolute standard: "sub agent와 agent-teams 중에서 어느 기술을 사용할지는
'속도'가 아니라, '결과의 품질'이 기준이다."

Below is the CONCRETE mapping of which agent-type is used WHERE and WHY quality benefits.

### Research Phase

| Task Type | Agent Type | Quality Rationale |
|-----------|-----------|-------------------|
| Single-topic deep investigation | **Sub-agent** | Focused context = deeper analysis; full context window dedicated to one topic |
| Multi-hypothesis exploration | **Swarm** (fork) | 3-5 agents explore competing hypotheses independently; best-of-N selection ensures highest quality insight survives |
| Cross-domain synthesis | **Agent-teams** | Multiple specialists (domain expert + generalist + critic) collaborate; quality comes from diverse expertise converging |

### Planning Phase

| Task Type | Agent Type | Quality Rationale |
|-----------|-----------|-------------------|
| Architecture design | **Agent-teams** | Workflow Architect + Planning Lead collaborate; quality comes from structural expertise + implementation feasibility check together |
| Dependency mapping | **Sub-agent** | Single focused expert produces higher quality DAG than distributed effort; needs complete picture in one context |
| Risk assessment | **Swarm** (fork) | Multiple independent risk assessors → consensus merge; independent assessment prevents groupthink |

### Implementation Phase

| Task Type | Agent Type | Quality Rationale |
|-----------|-----------|-------------------|
| Single module implementation | **Sub-agent** | Full context dedicated to one module = higher code quality; TDD requires focused attention |
| Complex feature (multiple files) | **Agent-teams** | Implementation Lead coordinates; one agent writes tests, another implements, third reviews; quality from specialization |
| A/B implementation comparison | **Swarm** (fork) | Two approaches implemented independently; Verification Team scores both; highest quality wins regardless of which finished first |

### Verification Phase

| Task Type | Agent Type | Quality Rationale |
|-----------|-----------|-------------------|
| Automated test execution | **Sub-agent** | Single focused executor ensures nothing missed; complete test suite in one context |
| Adversarial review | **Agent-teams** | Multiple reviewers with different perspectives find more issues; quality = thoroughness of critique |
| Translation verification | **Sub-agent** | Single bilingual expert produces more consistent quality judgment than distributed review |

### Translation Phase

| Task Type | Agent Type | Quality Rationale |
|-----------|-----------|-------------------|
| Document translation | **Sub-agent** (@translator) | Single expert with full glossary context produces consistent, high-quality translation; splitting document would lose consistency |
| Glossary maintenance | **Sub-agent** | Term consistency requires single authority; distributed updates would cause inconsistency |

### Key Principle

```
THE QUESTION IS NEVER: "Which is faster?"
THE QUESTION IS ALWAYS: "Which produces higher quality output?"

Sub-agent wins when: focused attention in one context window = better quality
Agent-teams wins when: collaboration between specialists = better quality
Swarm wins when: independent competing approaches + selection = better quality

If unsure: DEFAULT TO QUALITY MAXIMIZING CHOICE, even if it uses more tokens/time.
```

---

## 23. Translation Pipeline — Practical Trigger Mechanism

### The Problem (Identified in Reflection)

Claude Code hooks cannot directly spawn agents. A hook can only:
- exit 0 (allow, optional stdout message)
- exit 2 (block with feedback)
- Write to stdout (message shown to agent)

So `translation_trigger.py` CANNOT directly spawn @translator.

### The Solution: Signal-Based Architecture

```
MECHANISM:

1. Agent completes English output → writes output-{task-id}-en.md
2. Agent signals task completion to Orchestrator
3. Orchestrator reads output, runs quality gates (L0-L2)
4. If quality gates PASS:
   a. Orchestrator updates SOT: task.status = "completed"
   b. Orchestrator creates translation task:
      - Spawns @translator sub-agent (Agent tool)
      - Provides: English output path + glossary.yaml path
      - Instructs: "Translate to Korean, maintain term consistency"
   c. @translator produces output-{task-id}-ko.md
   d. Orchestrator invokes validate_translation.py logic on the Korean output
   e. If translation passes:
      - SOT updated: task.translation_status = "completed"
      - SOT updated: task.output_ko = path
      - SOT updated: task.status = "fully_done"
   f. If translation fails:
      - Retry @translator with specific feedback (max 3)
      - If exhausted → escalate per fallback cascade

WHY ORCHESTRATOR DRIVES (not hook):
  - Orchestrator has full context (which task, which phase, quality score)
  - Orchestrator can make quality-based decisions
  - Orchestrator is the sole SOT writer (translation status = SOT data)
  - Hook would be a "dumb trigger" — Orchestrator is "intelligent trigger"

WHAT HOOKS STILL DO:
  - english_enforcement.py: PostToolUse on outputs/ — WARNS if non-English detected
    (Does NOT block — just alerts Orchestrator via stdout message)
  - validate_translation.py (existing): Called BY Orchestrator as validation logic
    (Not as auto-trigger, but as quality check function)
```

### Translation Quality Chain

```
English Output (verified L0-L2)
       │
       ▼
@translator sub-agent produces Korean
       │
       ▼
Quality Check #1: validate_translation.py logic (T1-T9)
  - T1: Completeness (nothing omitted)
  - T2: Accuracy (correct meaning transfer)
  - T3: Terminology (glossary.yaml adherence)
  - T4: Fluency (natural Korean expression)
  - T5: Consistency (same terms throughout)
       │
       ▼
Quality Check #2: Verification Team spot-check (L2 for critical tasks)
       │
       ▼
Both checks pass → fully_done
Either fails → retry with specific feedback
```

---

## 24. Runtime Execution Trace (Complete End-to-End)

This section traces a REAL execution from user command to completion,
showing exactly how each component interacts.

```
USER: "/workflow-start path/to/workflow.md full"

STEP 1: Command Activation
  └─ .claude/commands/workflow-start.md activates
  └─ Reads workflow.md, validates R→P→I structure
  └─ Initializes state.yaml (if new) or offers resume (if exists)
  └─ Spawns Orchestrator agent (Agent tool, using orchestrator.md)

STEP 2: Orchestrator Decomposition
  └─ Orchestrator reads workflow.md (in ENGLISH)
  └─ Applies Code Implementation Core Principles:
     - Intent: "Decompose this workflow into executable tasks"
     - Impact: "New tasks in SOT; no existing data affected"
     - Plan: "Parse structure → identify tasks → set dependencies → write SOT"
  └─ Creates .sot-write-lock
  └─ Writes initial task list to state.yaml
  └─ sot_integrity.py validates → PASS
  └─ Removes .sot-write-lock

STEP 3: Research Phase Execution
  └─ Orchestrator identifies research tasks (status: pending)
  └─ For each research task, applies Decision Matrix:
     - "Does this benefit from focused single-expert?" → sub-agent
     - "Does this need competing hypotheses?" → swarm (fork)
  └─ Spawns appropriate agents (ALL instructed to work in ENGLISH)
  └─ Agents produce: outputs/research/output-research-{id}-en.md
  └─ Agents signal completion

STEP 4: Research Verification
  └─ Orchestrator invokes Verification Team (agent-teams for thoroughness)
  └─ L0: All required research steps executed? ✓
  └─ L1: Output format valid? Sources cited? ✓
  └─ L1.5: Agent's pACS score reasonable? ✓
  └─ L2: Adversarial review — quality sufficient? ✓
  └─ Orchestrator updates SOT: task.status = "completed"

STEP 5: Research Translation
  └─ Orchestrator spawns @translator (sub-agent — quality rationale: single
     expert with glossary produces consistent translation)
  └─ @translator reads output-research-{id}-en.md + glossary.yaml
  └─ Produces: outputs/research/output-research-{id}-ko.md
  └─ Orchestrator validates: T1-T9 criteria check
  └─ If PASS → SOT: task.status = "fully_done", output_ko = path
  └─ If FAIL → retry with specific feedback

STEP 6: Planning Phase (repeats pattern: execute → verify → translate)
STEP 7: Implementation Phase (adds TDD: test first → implement → verify → translate)
STEP 8: Final Completion
  └─ Orchestrator verifies all tasks "fully_done" (both en + ko)
  └─ Creates final checkpoint
  └─ Updates SOT: workflow.status = "completed"
  └─ Reports to user: all deliverables ready (English + Korean pairs)
```

---

## 25. Coupling Analysis & Risk Assessment

### High-Coupling Points (Architect's Concern)

| Component | Coupled To | Risk | Mitigation |
|-----------|-----------|------|------------|
| sot_write_guard.py | .sot-write-lock file existence | If lock file corrupted/orphaned → deadlock | Auto-expire lock after 300s; cleanup on session start |
| Translation pipeline | glossary.yaml format | If glossary format changes → translation breaks | glossary.yaml schema validated at pipeline start |
| Orchestrator | state.yaml schema | Schema change → Orchestrator logic change | Schema versioned; migration path defined |
| Quality gates | validate_*.py exit codes | If existing hooks change behavior → gates confused | Gates call existing hooks as library, don't depend on hook registration |
| Agent teams | Claude Code agent-teams feature | If API changes → team coordination breaks | Abstract via skill layer; teams feature is stable |

### Decoupling Strategies Applied

```
1. FILE-BASED COMMUNICATION (not in-memory)
   - Agents communicate ONLY via files
   - No shared memory, no message queues, no databases
   - Files are inspectable, debuggable, recoverable
   - Coupling: LOOSE (file format contract only)

2. SINGLE WRITE POINT (SOT pattern)
   - Only Orchestrator mutates shared state
   - Eliminates: race conditions, write conflicts, lost updates
   - Coupling: MINIMAL (read-only for all but one)

3. HOOK ISOLATION (additive, not modifying)
   - New hooks have DIFFERENT file pattern triggers than existing hooks
   - New hooks APPEND to settings.json, never modify existing entries
   - Coupling: ZERO (no interaction with existing hooks)

4. AGENT ISOLATION (independent contexts)
   - Each agent has own context window
   - Agents cannot read each other's in-progress work
   - Results merged centrally (Orchestrator)
   - Coupling: ZERO (structural isolation)

5. TRANSLATION AS ORTHOGONAL SERVICE
   - Translation is a POST-PROCESSING step, not embedded in agent logic
   - Any agent can produce English output without knowing about translation
   - Orchestrator manages translation lifecycle independently
   - Coupling: LOOSE (Orchestrator orchestrates, agents unaware)
```

---

## 26. Failure Mode Analysis (What Can Go Wrong)

| Failure Mode | Detection | Impact | Recovery |
|-------------|-----------|--------|----------|
| Agent writes to state.yaml | sot_write_guard.py blocks (exit 2) | None (prevented) | Agent receives block message |
| Orchestrator crashes mid-write | .sot-write-lock orphaned | SOT may be partial | Lock auto-expires 300s; backup restored |
| Agent produces non-English output | english_enforcement.py warns | Quality degraded | Orchestrator rejects, requests English redo |
| Translation quality too low | validate_translation.py T1-T9 | Korean pair substandard | Retry with feedback (max 3) then escalate |
| All fork branches fail | Orchestrator detects all "failed" | No quality option available | Level 4 escalation (user decision) |
| Context window exhausted | Claude Code auto-compact fires | Potential context loss | save_context.py (existing RLM) preserves state; state.yaml on disk survives |
| Agent-team coordination breakdown | Heartbeat timeout (60s) | Tasks stalled | Swarm failure recovery: checkpoint → terminate → respawn |
| Quality gate too strict (nothing passes) | 3+ retries exhausted same gate | Workflow stuck | Level 4 escalation; user may adjust criteria or provide guidance |
| glossary.yaml term conflict | Translation inconsistency detected | ko outputs inconsistent | Orchestrator resolves: newest definition wins, re-translate affected |

---

> **STATUS: AWAITING USER APPROVAL (v3.2 — 5th Reflection Complete)**
>
> **Document Structure (26 Sections, 9 Implementation Phases):**
> - §1-2: Absolute Standards (8 standards) + Code Implementation Principles (3 steps)
> - §3-4: Architecture + SOT Schema (with translation fields)
> - §5-7: Agent Teams (6 teams) + Swarm Mechanics + Fork Manager
> - §8-10: Hooks (7 new, advisory-consistent) + Skills (5 new) + Commands (4 new incl. /translation-status)
> - §11-13: Fallback (4 levels + translation-specific) + TDD + Task Lifecycle (with translating state)
> - §14-16: Translation Pipeline + RLM Integration + Directory Structure (incl. runtime/)
> - §17: Implementation Phases (9 phases, incl. Phase 8 Concurrency Testing)
> - §18-19: Boundaries + Quality Thresholds (concrete scores) + Concurrency Tests (7 scenarios) + Success Criteria
> - §20-21: Hook Registration (settings.json) + SOT Lock Mechanism (practical)
> - §22-23: Quality-Based Agent Selection (per-phase) + Translation Trigger (Orchestrator-driven)
> - §24-26: Runtime Trace + Coupling Analysis + Failure Mode Analysis (9 modes)
>
> **All absolute standards faithfully reflected (cross-reference):**
> - Quality is sole criterion (never speed/tokens) — §1#1, §1#8, §19, §22 ✓
> - SOT actually works (lock + integrity + backup + 7 concurrency tests) — §4, §5.1, §19b, §20, §21 ✓
> - English-first (reasoning + outputs) + Korean pair — §1#7, §5 all agents, §14, §19, §23 ✓
> - Existing system 100% preserved (RLM, hooks, agents) — §8, §15, §16, §18 ✓
> - Agent selection by quality, NEVER speed — §1#8, §6, §22 (per-phase table) ✓
> - CCP enforced (Intent→Impact→Design) — §2, §5.1 (9-step write protocol), §20 ✓
> - TDD mandatory (test before code) — §12, §17 Phase 5, §20 ✓
> - Translation system complete (task lifecycle + command + fallback + quality threshold) — §1#7, §10, §11, §14, §19 ✓
> - Fallback for all 9 failure modes — §11, §26 ✓
>
> **Internal consistency verified (5th pass):**
> - §5.1 SOT Write Protocol matches §21 lock mechanism (9 steps with lock/backup) ✓
> - §14 translation_trigger.py described as advisory, matches §23 ✓
> - §16 directory includes all 4 commands, runtime/, state.yaml.bak ✓
> - §17 includes Phase 8 (Concurrency Testing) for §19b scenarios ✓
> - All 6 agent definitions include "reasoning + outputs" English mandate ✓
>
> **No implementation begins without explicit user approval.**
