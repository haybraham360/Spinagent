# CONTRACT: shared by all agents (written by the orchestrator)

This is the fixed interface. It lets agents work in parallel without waiting for each other. Agents may not change it. If an agent disagrees, it reports the disagreement and the orchestrator decides.

## 1. Product brief (from DOKITAMI)
A single-page web app for HR to track employees who are leaving. 6 features:
1. **Add employee:** Name, Department, Exit Type (Resignation / Termination / End of Contract / Other), Last Working Day.
2. **Clearance checklist:** Handover + Manager, IT, Admin, Finance, HR. Each is Done or Pending.
3. **Auto status:** Not Started → In Progress → Ready for Final Pay → Closed, based on clearance.
4. **Final pay:** Final Pay (NGN) + Pay Date + Management note. Always show: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*
5. **Dashboard:** total exits, fully cleared count, total final pay. Filter by Status or Department.
6. **Persistence:** refresh does not lose data (localStorage).

Also required: overdue flag, edit employee, works on mobile.

## 2. Data model
```js
Employee = {
  id: string,
  name: string,
  department: string,          // one of DEPARTMENTS
  exitType: string,            // one of EXIT_TYPES
  lastWorkingDay: string,      // 'YYYY-MM-DD'
  clearances: { handover: bool, manager: bool, it: bool, admin: bool, finance: bool, hr: bool },
  finalPay: {
    amount: number | null,     // null = not entered. 0 is valid.
    payDate: string,           // 'YYYY-MM-DD' or ''
    managementNote: string,    // '' by default
    paid: boolean              // false by default
  },
  createdAt: string,
  updatedAt: string
}
```

## 3. Status rules (baseline; spec-writer refines edge cases)
- **Not Started:** 0 of 6 clearances done
- **In Progress:** 1–5 done
- **Ready for Final Pay:** 6 of 6 done, not yet paid
- **Closed:** 6 of 6 done AND amount entered AND pay date entered AND paid === true
- **Overdue:** lastWorkingDay < today (local date) AND status is not Closed. Not overdue ON the last working day itself.

### Decided rules (final, see CONFLICT-LOG.md)
- "Paid" can only be ticked when all 6 clearances are done AND amount AND pay date are entered. Clearing the amount or date un-ticks it.
- Unticking a clearance on a Closed case asks for confirmation, then reopens it and resets `paid` to false (re-ticking gives Ready for Final Pay, never a silent re-close).
- Blank pay is saved as `null`; `0` is a valid amount. Commas are allowed when typing (`1,500,000`).
- Dashboard tiles always count ALL employees; filters only change the list (with a "Showing X of Y" line).
- Editing an employee changes only name, department, exit type and last working day. Clearances and final pay are kept.

## 4. Fixed function names
`js/config.js` (globals):
`DEPARTMENTS`, `EXIT_TYPES`, `CLEARANCE_ITEMS` (array of `{ key, label }` in order Handover, Manager, IT, Admin, Finance, HR), `STATUS` (`NOT_STARTED`, `IN_PROGRESS`, `READY`, `CLOSED` → display strings), `STORAGE_KEY = 'dokitami.offboarding.v1'`, `FINAL_PAY_NOTICE` (the exact sentence from the brief)

`js/status.js` (pure, no DOM):
- `computeStatus(employee) → string` (one of STATUS values)
- `isFullyCleared(employee) → boolean`
- `isOverdue(employee, today) → boolean` (today is 'YYYY-MM-DD')
- `todayLocal() → 'YYYY-MM-DD'`
- `parseAmount(text) → number | null` ('' → null, '1,500,000' → 1500000, negative or invalid → NaN)
- `summarize(employees) → { totalExits, fullyCleared, totalFinalPay }`
- `countCleared(employee) → number` (0–6)

`js/storage.js`:
- `loadEmployees() → { employees: Employee[], warning: string | null }` (never throws; bad data → empty list + warning; missing fields filled with defaults)
- `saveEmployees(employees) → void` (may throw if storage is full; the UI catches it and shows a banner)
- `createEmployee(fields) → Employee` (new id, nothing cleared, no pay)
- `normalizeEmployee(raw) → Employee` (fills missing / wrong-typed fields with defaults)

UI scripts (browser only, loaded in this order after the three above):
- `js/dom.js`: `el()`, `fillSelect()`, `formatNaira()`, `formatDate()`, `statusClass()`
- `js/card.js`: `renderEmployeeCard(employee, today, actions)` (checklist, final pay, edit/delete)
- `js/form.js`: Add/Edit form: `setupEmployeeForm`, `readEmployeeForm`, `showFormErrors`, `fillEmployeeForm`, `resetEmployeeForm`
- `js/app.js`: state, saving, filters, dashboard, list rendering, event wiring

`status.js` and `storage.js` end with:
```js
if (typeof module !== 'undefined') module.exports = { ... };
```
`status.js` and `storage.js` read the constants they need from `config.js`. In Node, they `require('./config.js')`. So `config.js` must also export with the same pattern.
**Gotcha:** classic scripts share one global scope, so `status.js` must NOT write `const { STATUS } = require(...)` at top level (it would re-declare `STATUS` in the browser and crash). Use a differently named holder, e.g. `const statusConfig = ...`.

## 5. File ownership (no two agents edit the same file)
| File | Owner |
|---|---|
| `docs/SPEC.md` | spec-writer |
| `index.html`, `js/*.js` | builder |
| `css/styles.css` | builder creates a basic version in wave 1 → docs-polisher owns it in wave 3 |
| `tests/*`, `docs/TEST-PLAN.md`, `docs/BUG-LOG.md` | qa-tester |
| `README.md` | docs-polisher |
| `CONTRACT.md`, `CONFLICT-LOG.md`, `AGENT-MAP.md` | orchestrator (me) only |
