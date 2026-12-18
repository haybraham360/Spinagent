// Wires everything together: state, saving, filters, dashboard and the employee list.

const state = {
  employees: [],
  editingId: null,
  filters: { search: '', status: '', department: '' }
};

function init() {
  const { employees, warning } = loadEmployees();
  state.employees = employees;
  showBanner(warning);
  setupEmployeeForm();
  setupFilters();
  document.getElementById('employee-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('form-cancel').addEventListener('click', cancelEdit);
  render();
}

function showBanner(message) {
  const banner = document.getElementById('banner');
  banner.textContent = message || '';
  banner.hidden = !message;
}

function persist() {
  try {
    saveEmployees(state.employees);
    showBanner(null);
  } catch (error) {
    showBanner('Could not save to this browser. Your latest change will be lost on refresh.');
  }
}

function findEmployee(id) {
  return state.employees.find((employee) => employee.id === id);
}

function updateEmployee(id, change) {
  const employee = findEmployee(id);
  if (!employee) return;
  change(employee);
  employee.updatedAt = new Date().toISOString();
  persist();
  render();
}

function handleFormSubmit(event) {
  event.preventDefault();
  const { values, errors } = readEmployeeForm();
  showFormErrors(errors);
  if (Object.keys(errors).length > 0) return;
  if (state.editingId) {
    // Editing only changes the basic details: clearances and final pay are kept as they are.
    updateEmployee(state.editingId, (employee) => Object.assign(employee, values));
  } else {
    state.employees.unshift(createEmployee(values));
    persist();
    render();
  }
  cancelEdit();
}

function cancelEdit() {
  state.editingId = null;
  resetEmployeeForm();
}

const cardActions = {
  onToggleClearance(id, key, checked) {
    const employee = findEmployee(id);
    const reopening = !checked && computeStatus(employee) === STATUS.CLOSED;
    const label = CLEARANCE_ITEMS.find((item) => item.key === key).label;
    if (reopening && !window.confirm(`${employee.name}'s case is Closed. Untick ${label} and reopen it?`)) {
      render();
      return;
    }
    updateEmployee(id, (target) => {
      target.clearances[key] = checked;
      if (reopening) target.finalPay.paid = false;
    });
  },
  onPayChange(id, change) {
    updateEmployee(id, (employee) => {
      Object.assign(employee.finalPay, change);
      const pay = employee.finalPay;
      // "Paid" only makes sense while the case is cleared and the amount and date are known.
      if (pay.amount === null || pay.payDate === '' || !isFullyCleared(employee)) pay.paid = false;
    });
  },
  onEdit(id) {
    state.editingId = id;
    fillEmployeeForm(findEmployee(id));
  },
  onDelete(id) {
    const employee = findEmployee(id);
    if (!window.confirm(`Delete ${employee.name}? This cannot be undone.`)) return;
    state.employees = state.employees.filter((item) => item.id !== id);
    if (state.editingId === id) cancelEdit();
    persist();
    render();
  }
};

function setupFilters() {
  fillSelect(document.getElementById('filter-status'), Object.values(STATUS), 'All statuses');
  fillSelect(document.getElementById('filter-department'), DEPARTMENTS, 'All departments');
  const bind = (id, key, eventName) => {
    document.getElementById(id).addEventListener(eventName, (event) => {
      state.filters[key] = event.target.value;
      render();
    });
  };
  bind('filter-search', 'search', 'input');
  bind('filter-status', 'status', 'change');
  bind('filter-department', 'department', 'change');
  document.getElementById('filter-clear').addEventListener('click', clearFilters);
}

function clearFilters() {
  state.filters = { search: '', status: '', department: '' };
  ['filter-search', 'filter-status', 'filter-department'].forEach((id) => {
    document.getElementById(id).value = '';
  });
  render();
}

function applyFilters(employees) {
  const { search, status, department } = state.filters;
  const query = search.trim().toLowerCase();
  return employees.filter((employee) =>
    (!status || computeStatus(employee) === status) &&
    (!department || employee.department === department) &&
    (!query || employee.name.toLowerCase().includes(query)));
}

function render() {
  const today = todayLocal();
  renderDashboard(state.employees, today);
  renderList(applyFilters(state.employees), today);
}

function renderDashboard(employees, today) {
  const totals = summarize(employees);
  document.getElementById('stat-total').textContent = totals.totalExits;
  document.getElementById('stat-cleared').textContent = totals.fullyCleared;
  document.getElementById('stat-pay').textContent = formatNaira(totals.totalFinalPay);
  document.getElementById('stat-overdue').textContent = employees.filter((e) => isOverdue(e, today)).length;
}

function renderList(visible, today) {
  const list = document.getElementById('employee-list');
  list.replaceChildren(...visible.map((employee) => renderEmployeeCard(employee, today, cardActions)));
  const total = state.employees.length;
  document.getElementById('result-count').textContent = total === 0 ? '' : `Showing ${visible.length} of ${total}`;
  const empty = document.getElementById('empty-state');
  empty.hidden = visible.length > 0;
  empty.textContent = total === 0
    ? 'No employees yet. Add the first person who is leaving using the form.'
    : 'No employees match these filters.';
}

document.addEventListener('DOMContentLoaded', init);
