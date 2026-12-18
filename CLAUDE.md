# Project: Mini Offboarding Tracker (multi-agent build)

This project is built by several agents working in parallel. Every agent must follow these rules.

## Rules for every agent
1. Read `CONTRACT.md` first. The data model, function names and file ownership in it are fixed. Do not change them.
2. **Only edit the files you own** (CONTRACT.md → File ownership). If you need a change in someone else's file, write it under "Requests for other agents" in your final report. Do not make the change yourself.
3. If something is unclear, make the simplest reasonable choice, and list it under "Assumptions" in your final report.
4. Finish with a report in this exact format:
   ```
   ## Report: <agent name>
   ### Files created/changed
   ### What I did
   ### Assumptions
   ### Problems / disagreements with CONTRACT.md or other agents
   ### Requests for other agents
   ```

## Stack (fixed)
- Plain HTML + CSS + vanilla JS. No frameworks, no npm dependencies, no build step.
- Opens by double-clicking `index.html`, so **classic `<script>` tags, not ES modules**.
- Data in `localStorage`.
- Tests: Node built-in runner, `node --test`.

## Code standards
- Small, clearly named functions. No file over ~250 lines.
- `const`/`let` only. `textContent` for user data, never `innerHTML` with user input.
- Dates are local `YYYY-MM-DD` strings. Never use `toISOString()` to get today's date.
- No dead code, no commented-out code, no stray `console.log`.
- No fake or hard-coded employee data anywhere in the app.
