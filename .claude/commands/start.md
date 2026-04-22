# /start

Smart router — detects start intent and launches Product Execution Mode.

## Trigger Detection

This command activates when user inputs any start-related phrase:
- "시작하자", "시작", "start", "워크플로우를 시작하자", "작업을 시작하자"
- "begin", "go", "let's go", "실행", "run"

## Behavior

When triggered, present the **Product Execution Mode** selection interface in Korean (user-facing).

DO NOT show "Infrastructure Build" or any system rebuild options.
This is PRODUCT MODE ONLY — the infrastructure is already built.

### Step 1: Welcome & Mode Selection

Display the following to the user:

```
══════════════════════════════════════════════════════════════
   AgenticWorkflow — 제품 실행 모드
══════════════════════════════════════════════════════════════

워크플로우 실행 엔진이 준비되었습니다.
어떤 작업을 시작하시겠습니까?

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Then use AskUserQuestion with these options:

1. **새 워크플로우 실행** — "새로운 프로젝트/작업을 R→P→I 파이프라인으로 실행합니다. 주제를 알려주세요."
2. **기존 워크플로우 재개** — "중단된 워크플로우를 마지막 체크포인트에서 재개합니다."
3. **워크플로우 상태 확인** — "현재 state.yaml의 진행 상황을 대시보드로 표시합니다."
4. **스킬 도구 사용** — "개별 스킬(번역, 리뷰, 팩트체크, 학술 글쓰기 등)을 단독 실행합니다."

### Step 2: Route Based on Selection

**Option 1 (새 워크플로우 실행):**
- Ask: "어떤 주제/프로젝트를 워크플로우로 실행하시겠습니까?"
- After user provides topic:
  1. Orchestrator decomposes into R→P→I steps
  2. Populates state.yaml + step-registry.yaml
  3. Begins execution from Step R-1
  4. ALL work in English internally; Korean translation pairs produced per step

**Option 2 (기존 워크플로우 재개):**
- Read state.yaml → find current_task
- Read step-registry.yaml → determine agent and config
- Resume from last pending/in_progress task
- Equivalent to `/workflow-recover --latest`

**Option 3 (워크플로우 상태 확인):**
- Execute `/workflow-status` logic
- Display dashboard in Korean

**Option 4 (스킬 도구 사용):**
- Present available skills:
  - @translator (영→한 번역)
  - @reviewer (적대적 리뷰)
  - @fact-checker (사실 검증)
  - workflow-generator (워크플로우 설계)
  - doctoral-writing (학술 글쓰기)
- User selects skill → invoke directly

## Critical Rules

- NEVER show "Infrastructure Build" or system rebuild options
- NEVER show internal technical details (hooks, SOT mechanics) in this interface
- User-facing output is KOREAN
- Internal execution is ENGLISH
- If state.yaml is corrupted → auto-recover before showing options
- If no workflow exists → default to Option 1 (새 워크플로우 실행)

## Language

- This interface: Korean (user-facing)
- All subsequent agent work: English (quality maximization)
- Results delivered: English original + Korean translation pair
