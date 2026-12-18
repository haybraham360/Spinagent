// Saving and loading employees in localStorage. Never throws on bad data.

const storageConfig = typeof module !== 'undefined'
  ? require('./config.js')
  : { STORAGE_KEY, CLEARANCE_ITEMS };

function emptyClearances() {
  const clearances = {};
  storageConfig.CLEARANCE_ITEMS.forEach((item) => { clearances[item.key] = false; });
  return clearances;
}

function asText(value) {
  return typeof value === 'string' ? value : '';
}

function normalizeAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

// Fills any missing or wrongly typed field with its default, so older or hand-edited data still loads.
function normalizeEmployee(raw) {
  const clearances = emptyClearances();
  const rawClearances = raw.clearances || {};
  Object.keys(clearances).forEach((key) => { clearances[key] = rawClearances[key] === true; });
  const pay = raw.finalPay || {};
  return {
    id: asText(raw.id) || makeId(),
    name: asText(raw.name),
    department: asText(raw.department),
    exitType: asText(raw.exitType),
    lastWorkingDay: asText(raw.lastWorkingDay),
    clearances,
    finalPay: {
      amount: normalizeAmount(pay.amount),
      payDate: asText(pay.payDate),
      managementNote: asText(pay.managementNote),
      paid: pay.paid === true
    },
    createdAt: asText(raw.createdAt),
    updatedAt: asText(raw.updatedAt)
  };
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function createEmployee(fields) {
  const now = new Date().toISOString();
  return normalizeEmployee({ ...fields, id: makeId(), createdAt: now, updatedAt: now });
}

function loadEmployees() {
  let text;
  try {
    text = globalThis.localStorage.getItem(storageConfig.STORAGE_KEY);
  } catch (error) {
    return { employees: [], warning: 'Browser storage is not available, so changes will not be saved.' };
  }
  if (text === null) return { employees: [], warning: null };
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error('not a list');
    const employees = parsed
      .filter((item) => item && typeof item === 'object')
      .map(normalizeEmployee);
    return { employees, warning: null };
  } catch (error) {
    return { employees: [], warning: 'Saved data could not be read, so the list starts empty.' };
  }
}

function saveEmployees(employees) {
  globalThis.localStorage.setItem(storageConfig.STORAGE_KEY, JSON.stringify(employees));
}

if (typeof module !== 'undefined') {
  module.exports = { loadEmployees, saveEmployees, createEmployee, normalizeEmployee };
}
