# Skill Creator

Create new Claude Code skills following AgenticWorkflow DNA inheritance. Every created skill inherits Absolute Standards and integrates with the SOT-based execution engine.

## Invocation

- "create a skill for...", "new skill...", "build a skill that..."

## Process

1. Analyze requirement — what should this skill do? (Intent capture)
2. Impact analysis — what existing components does this interact with?
3. Design skill structure following code-convention.md:
   - SKILL.md (WHY — purpose, invocation, constraints)
   - references/ (WHAT/HOW — detailed execution instructions)
4. Inherit ALL Absolute Standards into skill definition:
   - Quality over speed
   - SOT interaction rules (read-only unless it IS the Orchestrator)
   - English-first for internal logic
   - CCP for any code generation
5. Generate TDD test definitions for skill behavior (tests FIRST)
6. Implement skill files
7. Verify via Verification Team (L0-L2 gates)

## Absolute Constraints (Inherited DNA)

Every created skill MUST include:
- Absolute Standard 1 (Quality) contextualized to skill domain
- Absolute Standard 2 (SOT) — skill never writes to shared state directly
- Absolute Standard 3 (CCP) — code changes follow protocol
- English-first directive for all internal instructions
- Conflict scenarios between standards — explicitly addressed
- Verification criteria — how to know the skill succeeded

## Output Structure

```
.claude/skills/{skill-name}/
├── SKILL.md          (Purpose, invocation, constraints, outputs)
└── references/       (Detailed instructions, examples, verification criteria)
```

## Quality Gate

Created skill must pass L2 review:
- Does it inherit all Absolute Standards?
- Is internal logic in English?
- Does it define clear success/failure criteria?
- Does it specify SOT interaction rules?
