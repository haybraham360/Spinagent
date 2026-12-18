const test = require('node:test');
const assert = require('node:assert/strict');
const { STORAGE_KEY } = require('../js/config.js');
const { loadEmployees, saveEmployees, createEmployee } = require('../js/storage.js');

function useFakeStorage(initial = {}) {
  const data = { ...initial };
  const fake = {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); }
  };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true });
  return data;
}

const basics = { name: 'Test Person', department: 'IT', exitType: 'Resignation', lastWorkingDay: '2026-12-31' };

test('empty storage loads an empty list with no warning', () => {
  useFakeStorage();
  assert.deepEqual(loadEmployees(), { employees: [], warning: null });
});

test('saved employees load back unchanged', () => {
  useFakeStorage();
  const employee = createEmployee(basics);
  employee.clearances.it = true;
  employee.finalPay.amount = 0;
  saveEmployees([employee]);
  const { employees, warning } = loadEmployees();
  assert.equal(warning, null);
  assert.deepEqual(employees, [employee]);
});

test('createEmployee starts with nothing cleared and no pay entered', () => {
  const employee = createEmployee(basics);
  assert.equal(Object.values(employee.clearances).every((done) => done === false), true);
  assert.deepEqual(employee.finalPay, { amount: null, payDate: '', managementNote: '', paid: false });
  assert.ok(employee.id);
});

test('corrupt JSON gives an empty list and a warning, not a crash', () => {
  useFakeStorage({ [STORAGE_KEY]: '{not json' });
  const result = loadEmployees();
  assert.deepEqual(result.employees, []);
  assert.match(result.warning, /could not be read/);
});

test('a non-list value gives an empty list and a warning', () => {
  useFakeStorage({ [STORAGE_KEY]: '{"name":"x"}' });
  assert.equal(loadEmployees().employees.length, 0);
  assert.ok(loadEmployees().warning);
});

test('missing fields are filled with safe defaults', () => {
  useFakeStorage({ [STORAGE_KEY]: JSON.stringify([{ id: 'a1', name: 'Partial', clearances: { hr: true }, finalPay: { amount: -5 } }]) });
  const [employee] = loadEmployees().employees;
  assert.equal(employee.clearances.hr, true);
  assert.equal(employee.clearances.it, false);
  assert.equal(employee.finalPay.amount, null);
  assert.equal(employee.finalPay.paid, false);
  assert.equal(employee.lastWorkingDay, '');
});

test('unavailable storage is reported, not thrown', () => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: () => { throw new Error('blocked'); } }, configurable: true, writable: true
  });
  const result = loadEmployees();
  assert.deepEqual(result.employees, []);
  assert.match(result.warning, /not available/);
});
