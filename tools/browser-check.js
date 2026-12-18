// Optional end-to-end check in real Chrome (35 checks: add, clearances, pay, filters, refresh, edit, mobile, bad data).
// Not part of `node --test`: needs `npm i playwright-core` in some other folder, then:
//   NODE_PATH=<that folder>/node_modules node tools/browser-check.js . <screenshot-folder>
const { chromium } = require('playwright-core');
const path = require('path');

const APP = 'file://' + path.resolve(process.argv[2], 'index.html');
const SHOTS = process.argv[3];
const ymd = (offset) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const results = [];
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`);

(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', (d) => d.accept());

  await page.goto(APP);
  check('empty state shown on first load', await page.isVisible('#empty-state'));
  check('stats start at zero', (await page.textContent('#stat-total')) === '0');

  await page.click('#form-submit');
  check('empty form shows validation errors', (await page.textContent('#error-name')).length > 0);

  const add = async (name, dept, type, day) => {
    await page.fill('#field-name', name);
    await page.selectOption('#field-department', dept);
    await page.selectOption('#field-exitType', type);
    await page.fill('#field-lastWorkingDay', day);
    await page.click('#form-submit');
  };
  await add('Amaka Obi', 'IT', 'Resignation', ymd(-3));
  await add('Tunde Bello', 'Finance', 'End of Contract', ymd(10));
  check('two employees added', (await page.textContent('#stat-total')) === '2');
  check('form reset after add', (await page.inputValue('#field-name')) === '');

  const card = (name) => page.locator('.employee-card', { hasText: name });
  const status = async (name) => (await card(name).locator('.badge').first().textContent());
  check('new employee is Not Started', (await status('Amaka Obi')) === 'Not Started');
  check('past last day is flagged Overdue', await card('Amaka Obi').locator('.badge-overdue').isVisible());
  check('future last day is not overdue', (await card('Tunde Bello').locator('.badge-overdue').count()) === 0);
  check('overdue tile counts 1', (await page.textContent('#stat-overdue')) === '1');

  await card('Amaka Obi').locator('.checklist input').nth(0).check();
  check('one clearance -> In Progress', (await status('Amaka Obi')) === 'In Progress');
  for (let i = 1; i < 6; i++) await card('Amaka Obi').locator('.checklist input').nth(i).check();
  check('six clearances -> Ready for Final Pay', (await status('Amaka Obi')) === 'Ready for Final Pay');
  check('fully cleared tile = 1', (await page.textContent('#stat-cleared')) === '1');
  check('paid box locked before pay entered', await card('Amaka Obi').locator('.paid-toggle input').isDisabled());

  await card('Amaka Obi').locator('input[id^=amount]').fill('abc');
  await card('Amaka Obi').locator('input[id^=amount]').press('Tab');
  check('invalid amount shows an error', ((await card('Amaka Obi').locator('.field-error').textContent()) || '').length > 0);

  await card('Amaka Obi').locator('input[id^=amount]').fill('1,250,000');
  await card('Amaka Obi').locator('input[id^=amount]').press('Tab');
  await card('Amaka Obi').locator('input[id^=paydate]').fill(ymd(20));
  await card('Amaka Obi').locator('input[id^=paydate]').press('Tab');
  check('total final pay updates', (await page.textContent('#stat-pay')).includes('₦1,250,000'), await page.textContent('#stat-pay'));
  check('paid box unlocked once amount + date set', await card('Amaka Obi').locator('.paid-toggle input').isEnabled());
  await card('Amaka Obi').locator('.paid-toggle input').check();
  check('paid -> Closed', (await status('Amaka Obi')) === 'Closed');
  check('Closed case no longer overdue', (await card('Amaka Obi').locator('.badge-overdue').count()) === 0);
  check('final pay notice shown', (await card('Amaka Obi').textContent()).includes('except where stated otherwise by Management'));

  await page.selectOption('#filter-status', 'Closed');
  check('status filter shows only Closed', (await page.locator('.employee-card').count()) === 1);
  await page.selectOption('#filter-status', '');
  await page.selectOption('#filter-department', 'Finance');
  check('department filter works', (await page.locator('.employee-card').count()) === 1 && await card('Tunde Bello').isVisible());
  await page.click('#filter-clear');
  await page.fill('#filter-search', 'amaka');
  check('search by name works', (await page.locator('.employee-card').count()) === 1);
  await page.fill('#filter-search', 'zzz');
  check('no-match message shown', (await page.textContent('#empty-state')).includes('No employees match'));
  await page.click('#filter-clear');

  await page.screenshot({ path: SHOTS + '/desktop.png', fullPage: true });

  await page.reload();
  check('data persists after refresh', (await page.textContent('#stat-total')) === '2');
  check('status persists after refresh', (await status('Amaka Obi')) === 'Closed');

  await card('Tunde Bello').locator('.checklist input').nth(0).check();
  await card('Tunde Bello').locator('button', { hasText: 'Edit' }).click();
  check('edit fills the form', (await page.inputValue('#field-name')) === 'Tunde Bello');
  await page.fill('#field-name', 'Tunde Bello-Ade');
  await page.click('#form-submit');
  check('edit saves the new name', await card('Tunde Bello-Ade').isVisible());
  check('edit keeps clearances', (await status('Tunde Bello-Ade')) === 'In Progress');

  await card('Amaka Obi').locator('.checklist input').nth(2).uncheck();
  check('untick on Closed reopens (after confirm)', (await status('Amaka Obi')) === 'In Progress');
  await card('Amaka Obi').locator('.checklist input').nth(2).check();
  check('re-tick does not silently re-close', (await status('Amaka Obi')) === 'Ready for Final Pay');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: SHOTS + '/mobile.png', fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check('no horizontal scroll on mobile', !overflow);
  await page.setViewportSize({ width: 1280, height: 900 });

  await card('Tunde Bello-Ade').locator('button', { hasText: 'Delete' }).click();
  check('delete removes employee', (await page.textContent('#stat-total')) === '1');

  await page.evaluate(() => localStorage.setItem('dokitami.offboarding.v1', '{broken'));
  await page.reload();
  check('corrupt storage shows warning, no crash', await page.isVisible('#banner'));
  check('corrupt storage -> empty list', (await page.textContent('#stat-total')) === '0');

  check('no JS errors in console', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  await browser.close();
})();
