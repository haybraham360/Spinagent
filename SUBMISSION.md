# DOKITAMI Skills Assessment: Vibe / Claude Coding

| | |
|---|---|
| **Name** | Abraham |
| **Date** | 18 Dec 2026 |
| **Time started / finished** | &nbsp; |
| **Stack used** | HTML + CSS + vanilla JavaScript, localStorage, Node built-in test runner (no frameworks, no dependencies) |
| **Claude / AI tool used** | Claude Code (Claude Opus 5.5) in VS Code |
| **Live app** | https://spinagent.vercel.app |
| **Repo** | https://github.com/haybraham360/Spinagent |

---

## 1. Working app + how to run it
```
0. Live: open https://spinagent.vercel.app (nothing to install).
1. Or locally: unzip / clone the folder.
2. Double-click index.html. It opens in any browser, with no install and no server.
3. Optional: run `node --test` to run the 19 unit tests (Node 18+).
```

**All 6 required features + all 3 bonus features are done:**

| # | Feature | Where |
|---|---|---|
| 1 | Add employee (name, department, exit type, last working day) with validation | form on the left |
| 2 | Clearance checklist: Handover, Manager, IT, Admin, Finance, HR, each **Done / Pending** | each employee card |
| 3 | Automatic status: Not Started → In Progress → Ready for Final Pay → Closed | `js/status.js` → `computeStatus` |
| 4 | Final pay (NGN) + pay date + the required notice, always shown | each card |
| 5 | Dashboard: total exits, fully cleared, total final pay (+ overdue); filter by status / department | top tiles + filter bar |
| 6 | Data persists on refresh (localStorage); bad or missing data never crashes the app | `js/storage.js` |
| Bonus | Search by name · Edit employee · Overdue flag | filter bar · "Edit details" · red badge |

**Proof it runs:** 19/19 unit tests pass (`node --test`), and 35/35 real-browser checks pass in Chrome (`tools/browser-check.js`). The browser checks cover add, validation, every status change, pay, filters, search, refresh, edit, delete, reopen, mobile width, corrupt data, and zero console errors.

![Desktop view](docs/screenshots/desktop.png)

---

## 2. My key Claude prompts (in order)

**Prompt 1: set the rules before any code (`CLAUDE.md`, condensed)**
> Plain HTML + CSS + vanilla JS, no frameworks, opens by double-clicking `index.html`, so classic `<script>` tags, not ES modules. Data in localStorage. Tests with `node --test`. Small, clearly named functions, no file over ~250 lines. `textContent` for user data, never `innerHTML`. Dates are local `YYYY-MM-DD`; never use `toISOString()` to get today's date. No dead code, no `console.log`, no fake or hard-coded employee data.

*Why:* it stops the usual AI habits (React for a 1-page app, `toISOString()` date bugs that show the wrong day in Nigeria (UTC+1) around midnight, demo data, one 600-line file).

**Prompt 2: fix the data model and function names (`CONTRACT.md`, condensed)**
> Employee = { id, name, department, exitType, lastWorkingDay, clearances: { handover, manager, it, admin, finance, hr }, finalPay: { amount: number | null (null = not entered, 0 is valid), payDate, managementNote, paid } }. Status: 0 done = Not Started; 1–5 = In Progress; 6 = Ready for Final Pay; Closed = 6 done AND amount AND pay date AND paid. Overdue = lastWorkingDay < today AND not Closed. Functions: `computeStatus`, `isFullyCleared`, `isOverdue`, `todayLocal`, `parseAmount` ('1,500,000' → 1500000, '' → null, negative → NaN), `summarize`, `loadEmployees` (never throws, bad data → empty list + warning), `saveEmployees`.

*Why:* writing the edge cases down first (blank vs ₦0, overdue on the day itself) means Claude can't quietly pick a different rule.

**Prompt 3: the build request**
> "Build this new project. [DOKITAMI brief attached] … I gave you some steps on MD files. You can improve it, do it better … Work on it like a professional. Everything, please. Convert this to a PDF file."

**Prompt 4:** *(add your next follow-up prompt here)*

**Prompt 5:** *(add here)*

---

## 3. What Claude got wrong, and how I fixed it
1. **Mobile layout was broken.** On a 390px phone the page scrolled sideways (it was 482px wide). Claude's CSS used `grid-template-columns: 1fr`, and a `1fr` column can't shrink below its widest content.
2. **Caught by a test, not by eye:** I had Claude write a real-browser check (Playwright + Chrome) with the assertion "no horizontal scroll at 390px". It failed.
3. **Claude's first fix was incomplete.** `minmax(0, 1fr)` fixed the page layout, but the check still failed (446px).
4. Instead of guessing again, I had it **measure every element wider than the screen**. That showed the clearance checklist was hard-coded to 2 columns, and each "Handover · Pending" item needs about 190px when only about 144px was free.
5. Fix: `repeat(auto-fill, minmax(min(100%, 190px), 1fr))`, so the column count adapts. Verified with no overflow at 360, 390, 640, 800 and 1024px, and 35/35 checks passing.
6. **Screenshot review caught what tests didn't:** "₦1,250,000.00" broke across two lines in the mobile dashboard tile. Kobo is now shown only when the amount isn't whole, and the number scales with `clamp()`.
7. Lesson: AI code that "looks fixed" often isn't. Re-run the same check after every fix. Full log: `CONFLICT-LOG.md`.

**Rules the brief left open, which I decided** (details in `CONFLICT-LOG.md`): Closed needs the pay recorded, not just clearance · not overdue *on* the last day, only after · blank pay ≠ ₦0 · dashboard counts everyone even when filtered · unticking a clearance on a Closed case asks first · editing never resets clearances or pay · "paid" can't be ticked until cleared + amount + date.

---

## 4. What I'd add with 1 more hour
1. **Export to Excel/CSV and print a clearance certificate** per employee, since HR needs a paper trail for audits.
2. **Who and when on each clearance** (e.g. "IT: done by Tolu, 12 Dec"), plus an activity history per employee.
3. **Backup and restore** (download/upload a JSON file), because localStorage lives on one browser only. After that, a shared database (e.g. Supabase) with logins and roles so Finance only sees pay.
4. **Due dates per clearance** with reminders, and an "overdue by X days" sort so the worst cases come first.
5. **Final-pay breakdown** (salary to date, leave days owed, deductions for unreturned assets) instead of one total.

![Mobile view, top](docs/screenshots/mobile-top.png) ![Mobile view, cards](docs/screenshots/mobile-cards.png)
