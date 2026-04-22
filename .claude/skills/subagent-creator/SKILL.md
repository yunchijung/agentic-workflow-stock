# Sub-Agent Creator

Create new sub-agent definitions following AgenticWorkflow DNA inheritance. Every created agent integrates with the Orchestrator-led, SOT-based execution model.

## Invocation

- "create an agent for...", "new sub-agent...", "define a specialist agent"

## Process

1. Define agent role — clear, bounded, single-responsibility
2. Specify tools allowlist (minimal necessary permissions)
3. Set quality standards (inherited from Absolute Standards)
4. Define output format and SOT interaction rules
5. Define failure behavior and escalation path
6. Generate TDD tests for agent behavior (tests FIRST)
7. Implement agent .md definition file
8. Verify via L2 adversarial review

## Absolute Constraints (Inherited DNA)

Every created agent MUST:
- Declare SOT access: READ-ONLY (unless it IS the Orchestrator — which is never for created agents)
- Include Language Directive: "ALL work in ENGLISH (reasoning + outputs)"
- Define output file naming: `outputs/{phase}/output-{type}-{task-id}-en.md`
- Include pACS self-assessment requirement in output contract
- Define maximum retry behavior on failure
- Specify escalation path (→ Orchestrator → user)
- State explicit boundaries (what it must NEVER do)

## Output Structure

```
.claude/agents/{agent-name}.md containing:
- Role (one line)
- Language Directive (English, reasoning + outputs)
- Role details (responsibilities)
- Absolute Rules (inherited, numbered)
- Output Contract (where, format, naming)
- Quality Standard (threshold + criteria)
- Boundaries (NEVER do list)
```

## Quality Gate

Created agent must pass L2 review:
- Is SOT interaction correctly declared (read-only)?
- Is English directive present and unambiguous?
- Are boundaries explicit and comprehensive?
- Does output contract follow naming convention?
