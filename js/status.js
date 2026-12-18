// Pure business rules: no DOM, no storage. Tested in tests/status.test.js.

// In the browser config.js is already loaded as a global script; in Node we require it.
// A separate name is used because re-declaring `const STATUS` here would clash with
// config.js in the browser's shared global scope.
const statusConfig = typeof module !== 'undefined'
  ? require('./config.js')
  : { STATUS, CLEARANCE_ITEMS };

function countCleared(employee) {
  return statusConfig.CLEARANCE_ITEMS
    .filter((item) => employee.clearances[item.key] === true)
    .length;
}

function isFullyCleared(employee) {
  return countCleared(employee) === statusConfig.CLEARANCE_ITEMS.length;
}

function isPaymentComplete(employee) {
  const pay = employee.finalPay;
  return pay.amount !== null && pay.payDate !== '' && pay.paid === true;
}

function computeStatus(employee) {
  const cleared = countCleared(employee);
  const { STATUS: S } = statusConfig;
  if (cleared === 0) return S.NOT_STARTED;
  if (cleared < statusConfig.CLEARANCE_ITEMS.length) return S.IN_PROGRESS;
  return isPaymentComplete(employee) ? S.CLOSED : S.READY;
}

function todayLocal(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Overdue only once the last working day is in the past: on the day itself they are still working.
function isOverdue(employee, today) {
  if (!employee.lastWorkingDay) return false;
  return employee.lastWorkingDay < today && computeStatus(employee) !== statusConfig.STATUS.CLOSED;
}

// '' -> null (not entered), '1,500,000' -> 1500000, negative or invalid -> NaN.
function parseAmount(text) {
  const cleaned = String(text ?? '').replace(/[,\s]/g, '');
  if (cleaned === '') return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

function summarize(employees) {
  return {
    totalExits: employees.length,
    fullyCleared: employees.filter(isFullyCleared).length,
    totalFinalPay: employees.reduce((sum, e) => sum + (e.finalPay.amount ?? 0), 0)
  };
}

if (typeof module !== 'undefined') {
  module.exports = { computeStatus, isFullyCleared, isOverdue, todayLocal, parseAmount, summarize, countCleared };
}
