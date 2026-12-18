# Orchestrator prompts (what I type into the main Claude Code session)

I'm the orchestrator. The main session only dispatches agents and helps me compare results. It must not write app code itself.

---

## Prompt 0: Set the main session's role
```
You are helping me orchestrate a multi-agent build. Read CLAUDE.md and CONTRACT.md.
Your role in this main session: dispatch the subagents in .claude/agents/, collect their reports, and help me compare them.
Do NOT write or edit app code, tests, spec or README yourself. Those belong to the agents.
Confirm you can see 4 agents: spec-writer, builder, qa-tester, docs-polisher.
```

## Prompt 1: Wave 1, three agents in parallel
```
Start wave 1. Run these three subagents IN PARALLEL, in a single step, not one after another:
1. spec-writer: write docs/SPEC.md as described in its brief.
2. builder: build the full app from CONTRACT.md as described in its brief. Don't wait for SPEC.md.
3. qa-tester: do the WAVE 1 part of its brief only (write the tests and TEST-PLAN.md; don't log bugs yet).

When all three finish, show me each agent's full report, unchanged, one after another.
```
📸 Screenshot while the three are running. Copy each report into AGENT-MAP.md.

## Prompt 2: Find the conflicts (merge step)
```
Compare the three wave 1 results. Don't fix anything. Give me a table of every place where they disagree:
| Topic | CONTRACT.md says | SPEC.md says | Builder did | Tests expect |
Look especially at: Closed rule, unticking a clearance on a Closed case, blank vs zero pay, overdue on the last working day itself, whether dashboard totals use all or filtered employees, edit behaviour, and the management note.
Then run `node --test` and show me which tests fail and why.
```
➡️ **I decide each conflict myself**, write it in CONFLICT-LOG.md, and if a contract rule changes, I update CONTRACT.md myself.

## Prompt 3: Wave 2, send the decisions to the builder
```
Run the builder subagent with this task:
"The orchestrator has resolved these conflicts. Apply exactly these decisions and nothing else:
1. [decision 1]
2. [decision 2]
...
Then run `node --test` and include the output in your report."
```
(If a decision means a test was wrong, I send that one to qa-tester instead. Each agent only edits its own files.)

## Prompt 4: Wave 3, QA and polish in parallel
```
Start wave 3. Run these two subagents IN PARALLEL in a single step:
1. qa-tester: do the WAVE 3 part of its brief (run all tests, go through TEST-PLAN.md, write docs/BUG-LOG.md).
2. docs-polisher: do its full brief (polish css/styles.css and write README.md).
Show me both reports unchanged.
```
📸 Screenshot while they run.

## Prompt 5: Fix remaining bugs
```
Read docs/BUG-LOG.md. Run the builder subagent with only the Open bugs of severity High or Medium, plus any HTML/class requests from docs-polisher's report. After the builder finishes, run qa-tester to re-run `node --test` and update the bug statuses in BUG-LOG.md.
```

## Final check (me, in the browser, ~5 min)
Open index.html → add 2 employees → tick clearances → enter pay → mark paid → filter → refresh → check mobile view. If anything breaks, that becomes a bug for the builder. Then commit and zip.
