const { test, expect } = require('@playwright/test');

const monthYear = (d) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const dayDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const addMonths = (date, n) => new Date(date.getFullYear(), date.getMonth() + n, 1);
const addDays = (date, n) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + n);
  return d;
};

const today = new Date();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('default monthly plan: €1,500 at €50/month', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Emergency fund reached in/ })).toBeVisible();
  await expect(page.locator('#dateOut')).toHaveText(monthYear(addMonths(today, 30)));
  await expect(page.locator('#monthsOut')).toContainText('30 months to go');
  await expect(page.locator('#whatif')).toContainText('+€25/month');
  await expect(page.locator('#whatif')).toContainText(monthYear(addMonths(today, 20)));
  await expect(page.locator('#bar')).toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('#progPct')).toHaveText('0%');
});

test('presets and manual monthly amount above the slider range', async ({ page }) => {
  await page.getByRole('button', { name: 'Laptop €600' }).click();
  await expect(page.locator('#target')).toHaveValue('600');
  await expect(page.locator('#nameOut')).toHaveText('Laptop');

  await page.locator('#target').fill('5000');
  await page.locator('#monthlyNum').fill('500');
  await expect(page.locator('#monthlyOut')).toHaveText('€500');
  await expect(page.locator('#monthsOut')).toContainText('10 months to go');
});

test('empty target shows placeholders instead of a €1 goal', async ({ page }) => {
  await page.locator('#target').fill('');
  await expect(page.locator('#dateOut')).toHaveText('—');
  await expect(page.locator('#monthsOut')).toHaveText('Enter a target amount above to see your date.');
  await expect(page.locator('#chart')).toContainText('Enter a target amount to see the plan');

  await page.locator('#target').fill('400');
  await expect(page.locator('#dateOut')).not.toHaveText('—');
});

test('already-saved balance meets or exceeds the target', async ({ page }) => {
  await page.locator('#target').fill('400');
  await page.locator('#saved').fill('450');
  await expect(page.locator('#dateOut')).toHaveText('Done!');
  await expect(page.locator('#bar')).toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('#progPct')).toHaveText('100%');
  await expect(page.locator('#whatif')).toContainText('nothing more to save');
});

test('phased daily example: €400 with 3 weeks @ €20/day, then €60/day', async ({ page }) => {
  await page.getByRole('button', { name: 'By days (phases)' }).click();
  await page.getByRole('button', { name: /Try €400 example/ }).click();

  // €20/day reaches €400 on day 20, before the €60/day phase starts.
  await expect(page.locator('#dateOut')).toHaveText(dayDate(addDays(today, 20)));
  await expect(page.locator('#monthsOut')).toContainText('day 20');
  await expect(page.locator('#breakdown')).toContainText(
    'Phase 1 · days 1–20 · €20/day → +€400 (target reached)'
  );
  await expect(page.locator('#chartNote')).toContainText('vertical dotted lines = phase changes');
});

test('phased daily plan where the second rate actually applies', async ({ page }) => {
  await page.getByRole('button', { name: 'By days (phases)' }).click();
  await page.getByRole('button', { name: /Try €400 example/ }).click();
  await page.locator('#p-rate-0').fill('10');

  // 21 days @ €10 = €210, then 4 days @ €60 = €240 → day 25.
  await expect(page.locator('#dateOut')).toHaveText(dayDate(addDays(today, 25)));
  await expect(page.locator('#breakdown')).toContainText('Phase 1 · days 1–21 · €10/day → +€210');
  await expect(page.locator('#breakdown')).toContainText(
    'Phase 2 · days 22–25 · €60/day → +€240 (target reached)'
  );
});

test('phased daily shortfall is reported clearly', async ({ page }) => {
  await page.getByRole('button', { name: 'By days (phases)' }).click();
  await page.getByRole('button', { name: /Try €400 example/ }).click();
  await page.locator('#p-rate-0').fill('10');
  await page.locator('#p-len-1').fill('1');
  await page.locator('#tailRate').fill('0');

  await expect(page.locator('#dateOut')).toHaveText('Not reached');
  await expect(page.locator('#monthsOut')).toContainText('€130 short');
  await expect(page.locator('#breakdown')).toContainText('Short by €130');
});

test('PWA manifest and service worker are served', async ({ page }) => {
  const manifest = await page.request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  expect((await manifest.json()).name).toBe('Savings Goal Planner (Demo)');

  const sw = await page.request.get('/sw.js');
  expect(sw.ok()).toBeTruthy();
  expect(await sw.text()).toContain('savings-goal-v1');
});
