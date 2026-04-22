# Fork Manager

Manage the complete lifecycle of fork-based parallel exploration. Used by Orchestrator when a task benefits from competing approaches (quality through diversity).

## Invocation

- Called by Orchestrator when Decision Matrix selects "swarm" agent-type
- "fork this task", "parallel exploration needed", "compare approaches"

## Process

1. **CREATE**: Validate fork purpose (quality rationale required)
   - Ensure branch isolation (each branch gets isolated output files)
   - Register fork in state.yaml via Orchestrator (fork entry with branches)
   - Spawn N branch agents (typically 3-5) with DIFFERENT approach instructions
   - Each agent works on: `outputs/swarm/fork-{id}-branch-{n}-en.md`

2. **MONITOR**: Track branch progress
   - Check heartbeat files for each branch agent
   - Detect failures/timeouts (60s heartbeat threshold)
   - Log progress per branch

3. **EVALUATE**: Collect and assess all branch outputs
   - Trigger Verification Team to score each branch (L0-L2)
   - Quality score per branch (0-100)
   - Comparative analysis: which branch produced highest quality?

4. **MERGE**: Execute selected merge strategy
   - `best-of-n`: Highest quality score wins
   - `consensus`: If 2+ branches agree, synthesize common elements
   - `user-decision`: Present all options with analysis to user
   - If scores within 5 points: synthesize best elements from multiple

5. **CLEANUP**: Archive completed exploration
   - Winner output registered in SOT (Orchestrator writes)
   - Non-winner branches archived (not deleted — audit trail)
   - Fork entry updated with winner field

## Absolute Constraints

- No branch EVER writes to state.yaml (Orchestrator only)
- No branch communicates with other branches (independence)
- Selection criterion: ALWAYS quality, NEVER speed
- Failed branches logged, never silently dropped
- All branch work in ENGLISH

## Safety Rules

- Fork must have explicit quality rationale (why parallel helps)
- Maximum 5 branches per fork (diminishing returns beyond)
- Each branch must be independently verifiable
- If ALL branches fail → Level 4 escalation (user decision)
