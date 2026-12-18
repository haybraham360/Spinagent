const test = require('node:test');
const assert = require('node:assert/strict');
const { STATUS } = require('../js/config.js');
const {
  computeStatus, isFullyCleared, isOverdue, todayLocal, parseAmount, summarize
} = require('../js/status.js');

const ALL_KEYS = ['handover', 'manager', 'it', 'admin', 'finance', 'hr'];

function makeEmployee({ done = [], amount = null, payDate = '', paid = false, lastWorkingDay = '2026-12-31' } = {}) {
  const clearances = {};
  ALL_KEYS.forEach((key) => { clearances[key] = done.includes(key); });
  return { lastWorkingDay, clearances, finalPay: { amount, payDate, managementNote: '', paid } };
}

const fullyPaid = { done: ALL_KEYS, amount: 500000, payDate: '2027-01-25', paid: true };

test('no clearances done is Not Started', () => {
  assert.equal(computeStatus(makeEmployee()), STATUS.NOT_STARTED);
});

test('some clearances done is In Progress', () => {
  assert.equal(computeStatus(makeEmployee({ done: ['handover'] })), STATUS.IN_PROGRESS);
  assert.equal(computeStatus(makeEmployee({ done: ALL_KEYS.slice(0, 5) })), STATUS.IN_PROGRESS);
});

test('all six done but not paid is Ready for Final Pay', () => {
  assert.equal(computeStatus(makeEmployee({ done: ALL_KEYS })), STATUS.READY);
  assert.equal(computeStatus(makeEmployee({ done: ALL_KEYS, amount: 1000, payDate: '2027-01-25' })), STATUS.READY);
});

test('Closed needs all clearances, amount, pay date and paid', () => {
  assert.equal(computeStatus(makeEmployee(fullyPaid)), STATUS.CLOSED);
  assert.equal(computeStatus(makeEmployee({ ...fullyPaid, payDate: '' })), STATUS.READY);
  assert.equal(computeStatus(makeEmployee({ ...fullyPaid, amount: null })), STATUS.READY);
  assert.equal(computeStatus(makeEmployee({ ...fullyPaid, done: ALL_KEYS.slice(1) })), STATUS.IN_PROGRESS);
});

test('a final pay of 0 is valid and can close a case', () => {
  assert.equal(computeStatus(makeEmployee({ ...fullyPaid, amount: 0 })), STATUS.CLOSED);
});

test('isFullyCleared is true only when all six are done', () => {
  assert.equal(isFullyCleared(makeEmployee({ done: ALL_KEYS })), true);
  assert.equal(isFullyCleared(makeEmployee({ done: ALL_KEYS.slice(0, 5) })), false);
});

test('overdue only after the last working day, never on it', () => {
  const employee = makeEmployee({ lastWorkingDay: '2026-12-18' });
  assert.equal(isOverdue(employee, '2026-12-17'), false);
  assert.equal(isOverdue(employee, '2026-12-18'), false);
  assert.equal(isOverdue(employee, '2026-12-19'), true);
});

test('a Closed case is never overdue', () => {
  assert.equal(isOverdue(makeEmployee({ ...fullyPaid, lastWorkingDay: '2020-01-01' }), '2026-12-18'), false);
});

test('todayLocal uses the local calendar date, padded', () => {
  assert.equal(todayLocal(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(todayLocal(new Date(2026, 11, 18, 0, 1)), '2026-12-18');
});

test('parseAmount handles blank, commas, decimals and bad input', () => {
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('   '), null);
  assert.equal(parseAmount('1,500,000'), 1500000);
  assert.equal(parseAmount('0'), 0);
  assert.equal(parseAmount('2500.50'), 2500.5);
  assert.ok(Number.isNaN(parseAmount('-500')));
  assert.ok(Number.isNaN(parseAmount('abc')));
  assert.ok(Number.isNaN(parseAmount('12.345')));
});

test('summarize counts exits, fully cleared and total pay', () => {
  const employees = [
    makeEmployee(),
    makeEmployee({ done: ALL_KEYS, amount: 250000 }),
    makeEmployee({ ...fullyPaid, amount: 750000.5 })
  ];
  assert.deepEqual(summarize(employees), { totalExits: 3, fullyCleared: 2, totalFinalPay: 1000000.5 });
});

test('summarize of an empty list is all zeros', () => {
  assert.deepEqual(summarize([]), { totalExits: 0, fullyCleared: 0, totalFinalPay: 0 });
});
