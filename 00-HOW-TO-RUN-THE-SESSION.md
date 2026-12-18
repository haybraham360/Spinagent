# How I run the Spin Agents test (90 minutes)

## The idea in one line
I'm the orchestrator (manager). I don't write the app. I give 4 agents one job each, run them at the same time, compare what they return, settle disagreements, and merge it into one working app.

## How agents work in Claude Code
Claude Code has **subagents**. Each one is a Markdown file in `.claude/agents/` with a name, a description, the tools it may use, and its brief. When I ask the main session to "run spec-writer, builder and qa-tester in parallel", Claude Code starts them as separate agents at the same time. Each gets its own context and returns a report.

**Proof the agents ran (required, or it's an auto-fail):**
- Screenshot the terminal while the agents are running (it shows each agent working in parallel).
- Run `/agents` and screenshot the list of my 4 agents.
- Session transcripts are saved in `~/.claude/projects/<project-folder>/` as `.jsonl` files. The file name is the session ID. Subagent runs are saved there too. Copy the IDs into AGENT-MAP.md.
- Keep each agent's final report (copy-paste into AGENT-MAP.md under "What it returned").

**Backup option if subagents misbehave:** open 3 terminals, each in its own git worktree (`git worktree add ../ot-build -b build`), run `claude` in each, and paste one agent brief per terminal. Each terminal shows its own session ID with `/status`. Then I merge the branches.

## Lessons from test 1 (apply these)
- **Put the folder somewhere clean.** Not inside the Vibe project, and not under any folder that has its own `CLAUDE.md`. Claude Code loads every `CLAUDE.md` above the folder too. In test 1, an unrelated Next.js/Supabase one nearly got loaded.
- **Build from scratch.** Don't copy code from the Vibe project. The agents must write it in this session. The builder brief already says so.
- **Test command:** use `node --test` with no folder after it. `node --test tests/` fails on Node 22+.
- **Commit after every wave.** Timestamped commits were good proof in test 1.

## Before the timer starts
1. Create an empty folder `offboarding-agents` in a clean location, e.g. `~/Desktop/offboarding-agents`, and run `git init`.
2. Copy into it: `CLAUDE.md`, `CONTRACT.md`, and the whole `.claude/agents/` folder.
3. Create empty `docs/` and `tests/` folders.
4. Start `claude`, run `/agents`, and check that all 4 agents are listed. Screenshot.
5. Write down the start time.

## Timeline
| Time | Phase | Who runs |
|---|---|---|
| 0–5 min | Check setup, screenshot `/agents` | Me |
| 5–35 min | **Wave 1 (parallel):** spec-writer writes SPEC.md · builder builds the app from CONTRACT.md · qa-tester writes tests + test plan from CONTRACT.md | 3 agents at once |
| 35–50 min | **Merge 1:** I compare SPEC.md vs the app vs the tests. List conflicts. Decide. Log in CONFLICT-LOG.md. | Me |
| 50–65 min | **Wave 2:** builder fixes the conflicts I decided | builder |
| 65–80 min | **Wave 3 (parallel):** qa-tester runs all tests + checks, logs bugs · docs-polisher does UI polish + README | 2 agents at once |
| 80–85 min | Last fixes from the bug log, final check myself in the browser | builder + me |
| 85–90 min | Fill AGENT-MAP.md, SUBMISSION.md, commit, zip | Me |

## Why this split works (I need to explain this in the interview)
- **No overlap:** each agent owns different files (see CONTRACT.md → File ownership). Two agents never edit the same file at the same time.
- **No gaps:** spec, code, tests and docs/polish are all covered.
- **Parallel without waiting:** CONTRACT.md fixes the data shape and function names up front, so the builder and tester can start at the same time as the spec writer instead of waiting for the spec.
- **Conflicts are expected:** the spec writer decides detailed edge-case rules while the builder is already coding. Where they differ, I decide. That's my orchestrator job, and it's the conflict I show.
