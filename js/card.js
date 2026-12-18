// Renders one employee as a card: header, clearance checklist, final pay, actions.

function renderEmployeeCard(employee, today, actions) {
  const status = computeStatus(employee);
  const overdue = isOverdue(employee, today);
  const card = el('article', { className: 'employee-card' + (overdue ? ' is-overdue' : '') }, [
    renderCardHeader(employee, status, overdue),
    renderChecklist(employee, actions),
    renderFinalPay(employee, actions),
    renderCardActions(employee, actions)
  ]);
  card.dataset.id = employee.id;
  return card;
}

function renderCardHeader(employee, status, overdue) {
  const badges = el('div', { className: 'badges' }, [
    el('span', { className: 'badge ' + statusClass(status), text: status }),
    overdue ? el('span', { className: 'badge badge-overdue', text: 'Overdue' }) : null
  ]);
  const meta = el('p', { className: 'card-meta' }, [
    el('span', { text: employee.department }),
    el('span', { text: employee.exitType }),
    el('span', { text: 'Last day: ' + formatDate(employee.lastWorkingDay) })
  ]);
  return el('header', { className: 'card-header' }, [
    el('div', {}, [el('h3', { className: 'card-name', text: employee.name }), meta]),
    badges
  ]);
}

function renderChecklist(employee, actions) {
  const done = countCleared(employee);
  const total = CLEARANCE_ITEMS.length;
  const progress = el('div', { className: 'progress', attrs: { 'aria-hidden': 'true' } }, [
    el('span', { attrs: { style: `width: ${Math.round((done / total) * 100)}%` } })
  ]);
  const list = el('ul', { className: 'checklist' });
  CLEARANCE_ITEMS.forEach((item) => list.appendChild(renderClearanceItem(employee, item, actions)));
  return el('section', { className: 'card-section' }, [
    el('h4', { text: `Clearance checklist (${done} of ${total} done)` }),
    progress,
    list
  ]);
}

function renderClearanceItem(employee, item, actions) {
  const isDone = employee.clearances[item.key];
  const inputId = `clear-${item.key}-${employee.id}`;
  const checkbox = el('input', { attrs: { type: 'checkbox', id: inputId } });
  checkbox.checked = isDone;
  checkbox.addEventListener('change', () => actions.onToggleClearance(employee.id, item.key, checkbox.checked));
  return el('li', { className: isDone ? 'is-done' : 'is-pending' }, [
    el('label', { attrs: { for: inputId } }, [
      checkbox,
      el('span', { className: 'check-label', text: item.label }),
      el('span', { className: 'check-state', text: isDone ? 'Done' : 'Pending' })
    ])
  ]);
}

function renderFinalPay(employee, actions) {
  const pay = employee.finalPay;
  const error = el('p', { className: 'field-error', attrs: { role: 'alert' } });

  const amountInput = el('input', {
    className: 'input-cell',
    attrs: { id: `amount-${employee.id}`, type: 'text', inputmode: 'decimal', placeholder: 'e.g. 450,000' }
  });
  amountInput.value = pay.amount === null ? '' : pay.amount.toLocaleString('en-NG');
  amountInput.addEventListener('change', () => {
    const amount = parseAmount(amountInput.value);
    if (Number.isNaN(amount)) {
      error.textContent = 'Enter a positive amount in naira, e.g. 450000 or 450,000.';
      return;
    }
    actions.onPayChange(employee.id, { amount });
  });

  const dateInput = el('input', { className: 'input-cell', attrs: { id: `paydate-${employee.id}`, type: 'date' } });
  dateInput.value = pay.payDate;
  dateInput.addEventListener('change', () => actions.onPayChange(employee.id, { payDate: dateInput.value }));

  const noteInput = el('textarea', {
    className: 'input-cell',
    attrs: { id: `note-${employee.id}`, rows: '2', placeholder: 'Only if Management has given a different instruction' }
  });
  noteInput.value = pay.managementNote;
  noteInput.addEventListener('change', () => actions.onPayChange(employee.id, { managementNote: noteInput.value.trim() }));

  return el('section', { className: 'card-section final-pay' }, [
    el('h4', { text: 'Final pay' }),
    el('div', { className: 'pay-grid' }, [
      labelled('Final pay (NGN)', amountInput),
      labelled('Pay date', dateInput)
    ]),
    error,
    labelled('Management note (optional)', noteInput),
    renderPaidToggle(employee, actions),
    el('p', { className: 'pay-notice', text: FINAL_PAY_NOTICE })
  ]);
}

function renderPaidToggle(employee, actions) {
  const pay = employee.finalPay;
  const canMarkPaid = isFullyCleared(employee) && pay.amount !== null && pay.payDate !== '';
  const inputId = `paid-${employee.id}`;
  const checkbox = el('input', { attrs: { type: 'checkbox', id: inputId } });
  checkbox.checked = pay.paid;
  checkbox.disabled = !canMarkPaid && !pay.paid;
  checkbox.addEventListener('change', () => actions.onPayChange(employee.id, { paid: checkbox.checked }));
  const hint = canMarkPaid
    ? 'Tick when final pay has been paid. This closes the case.'
    : 'Available once all 6 clearances are done and amount + pay date are entered.';
  return el('div', { className: 'paid-toggle' }, [
    el('label', { attrs: { for: inputId } }, [checkbox, el('span', { text: 'Final pay has been paid' })]),
    el('p', { className: 'hint', text: hint })
  ]);
}

function labelled(text, input) {
  return el('div', { className: 'field' }, [
    el('label', { text, attrs: { for: input.id } }),
    input
  ]);
}

function renderCardActions(employee, actions) {
  const editButton = el('button', { className: 'btn btn-secondary', text: 'Edit details', attrs: { type: 'button' } });
  editButton.addEventListener('click', () => actions.onEdit(employee.id));
  const deleteButton = el('button', { className: 'btn btn-danger', text: 'Delete', attrs: { type: 'button' } });
  deleteButton.addEventListener('click', () => actions.onDelete(employee.id));
  return el('footer', { className: 'card-actions' }, [editButton, deleteButton]);
}
