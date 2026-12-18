# Agent map

Tool: Claude Code subagents (`.claude/agents/`), dispatched in parallel from one orchestrator session.
Orchestrator session ID: ______________________

| Agent | Job | Files owned | Ran in wave | Session / agent ID |
|---|---|---|---|---|
| spec-writer | Research / Spec | docs/SPEC.md | 1 | |
| builder | Build | index.html, js/*, css (wave 1) | 1, 2, 4 | |
| qa-tester | Test / QA | tests/*, docs/TEST-PLAN.md, docs/BUG-LOG.md | 1, 3 | |
| docs-polisher | Polish / Docs | css/styles.css (wave 3), README.md | 3 | |

---

## Agent 1: spec-writer
**Brief (verbatim):** see `.claude/agents/spec-writer.md` (paste the full text here for the submission) plus the dispatch line from Prompt 1.

**What it returned:**
<!-- paste report -->

## Agent 2: builder
**Brief (verbatim):** `.claude/agents/builder.md` + Prompt 1 dispatch + Prompt 3 decision list.

**What it returned:**
<!-- paste report(s) -->

## Agent 3: qa-tester
**Brief (verbatim):** `.claude/agents/qa-tester.md` + Prompt 1 and Prompt 4 dispatch lines.

**What it returned:**
<!-- paste reports + test output -->

## Agent 4: docs-polisher
**Brief (verbatim):** `.claude/agents/docs-polisher.md` + Prompt 4 dispatch line.

**What it returned:**
<!-- paste report -->

---

## Proof (screenshots)
- [ ] `/agents` list showing all 4 agents
- [ ] Wave 1: three agents running in parallel
- [ ] Wave 3: two agents running in parallel
- [ ] `node --test` passing
- [ ] App working in the browser (desktop + mobile view)
- [ ] `~/.claude/projects/...` folder showing session `.jsonl` files
