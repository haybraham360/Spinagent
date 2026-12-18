# Offboarding Tracker

A one-page web app for HR to track employees who are leaving: clearance checklist, automatic status, final pay and a dashboard. Data is saved in the browser, so it survives a refresh.

## Run it
**Live:** https://spinagent.vercel.app (nothing to install)

Or locally:
1. Download or clone this folder.
2. Double-click `index.html` (Chrome, Edge, Safari or Firefox). No install, no server, no internet needed.
3. Optional, to run the tests: `node --test` (Node 18+). 19 unit tests.

## How to use it (for HR)
1. **Add employee:** fill in the yellow boxes on the left (name, department, exit type, last working day) and click **Add employee**.
2. **Clearance:** on the employee's card, tick each item as it is done: Handover, Manager, IT, Admin, Finance, HR. Each shows **Done** or **Pending**.
3. **Status updates by itself:**

   | Status | When |
   |---|---|
   | Not Started (grey) | nothing ticked |
   | In Progress (amber) | 1 to 5 ticked |
   | Ready for Final Pay (blue) | all 6 ticked |
   | Closed (green) | all 6 ticked, final pay amount and pay date entered, and "Final pay has been paid" ticked |

4. **Final pay:** enter the amount in naira (commas are fine, e.g. `450,000`) and the pay date. Add a management note only if Management gave a different instruction. The standard notice is always shown: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*
5. **Overdue (red):** shown when the last working day has passed and the case is not Closed.
6. **Find people:** search by name, or filter by status or department. The tiles at the top always count everyone.
7. **Edit details / Delete:** buttons at the bottom of each card. Editing never resets clearances or pay.

## How the code is organised
```
index.html          page structure
css/styles.css      styles (mobile-first; yellow = input, status colours)
js/config.js        fixed lists: departments, exit types, clearance items, status names
js/status.js        business rules (pure, tested): status, overdue, amount parsing, totals
js/storage.js       save/load localStorage; never crashes on bad or old data
js/dom.js           safe DOM helpers + naira/date formatting
js/card.js          renders one employee card
js/form.js          add/edit form: read, validate, fill
js/app.js           state, filters, dashboard, wiring
tests/              node --test unit tests (status rules, storage)
tools/              optional real-browser check (Playwright)
```
Rules and decisions: [CONTRACT.md](CONTRACT.md) and [CONFLICT-LOG.md](CONFLICT-LOG.md).

## Notes
- Data lives only in this browser on this computer. Clearing browser data deletes it.
- No sample or fake employees are included. The app starts empty.
- Plain HTML/CSS/JavaScript, no frameworks, no build step. User text is always written with `textContent`, never `innerHTML`.
