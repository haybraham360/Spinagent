# Decision and bug log

Two kinds of entries: **open questions** the brief did not answer (I picked a rule), and **AI mistakes** I caught and fixed.

## A. Rules the brief left open: my decisions

| # | Question | Options | My decision | Why |
|---|---|---|---|---|
| 1 | When is a case **Closed**? | All 6 clearances done (brief says "based on clearance") / clearances + pay recorded | All 6 done **and** amount **and** pay date **and** "paid" ticked | "Ready for Final Pay" would be meaningless if clearance alone closed it. HR needs to see who is cleared but still unpaid. |
| 2 | Is someone **overdue on** their last working day? | On the day / from the day after | From the day after | On their last day they are still at work. Flagging them that morning would be a false alarm. |
| 3 | Blank pay vs ₦0 | Save blank as 0 / keep blank as "not entered" | Blank → `null`, 0 is valid | A ₦0 final pay (e.g. salary already settled) is real. Treating blank as 0 could let a case close with no amount. |
| 4 | Dashboard totals: all or filtered? | All / filtered | All employees, plus "Showing X of Y" next to the list | "Total exits" changing when you pick a filter confuses non-technical users. |
| 5 | Unticking a clearance on a **Closed** case | Silently reopen / block / ask | Ask first, then reopen and un-tick "paid" | Safest for HR: no accidental reopen, and no silent re-close when the box is ticked again. |
| 6 | Does **Edit** reset clearances or pay? | Reset / keep | Keep: edit only changes name, department, exit type, last day | Never lose data that HR already recorded. |
| 7 | Can "paid" be ticked before clearance is complete? | Yes / no | No: the box is disabled, with a hint saying what is missing | Stops someone being marked paid by accident. |

## B. Mistakes the AI made, and how they were caught

| # | What went wrong | How it was caught | Root cause | Fix | Confirmed by |
|---|---|---|---|---|---|
| 1 | Page scrolled sideways on a phone (390px wide): the page measured 482px | Automated browser check "no horizontal scroll on mobile" failed | CSS grid "blowout": a `1fr` column cannot shrink below its widest child's minimum content | `grid-template-columns: minmax(0, 1fr)` on the layout | Re-ran the check. **Still failed (446px)**, see #2 |
| 2 | Still overflowing after fix #1 | Measured every element wider than the screen with a small script | The checklist was hard-coded to 2 columns, but each "Handover · Pending" item needs about 190px and only about 144px was free | `repeat(auto-fill, minmax(min(100%, 190px), 1fr))`: the number of columns now adapts to the space | No overflow at 360, 390, 640, 800, 1024px. All 35 browser checks pass |
| 3 | "₦1,250,000.00" broke onto two lines in the mobile dashboard tile | My own review of the mobile screenshot (the automated checks did not catch it) | Always showing kobo makes the number too long for a half-width tile | Show kobo only when not whole (`₦1,250,000`, `₦2,500.50`), and size the number with `clamp()` | New screenshot, tests still green |

Lesson: the first "fix" for #1 looked right but wasn't. I only knew because the check was automated and re-run, not eyeballed.
