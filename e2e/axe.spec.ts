import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { demoLogin, openFirstProject } from './helpers';

async function expectNoSeriousViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  // Brand rule (owner's call): white labels on the brand blue and brand-blue labels on
  // white controls. Those are below AA contrast by design, so contrast is asserted on
  // everything except the brand-coloured controls.
  const brandControl = /mantine-(Button|Badge|ActionIcon|Chip|Pill)/;
  const bad = results.violations
    .map((v) => (v.id === 'color-contrast' ? { ...v, nodes: v.nodes.filter((n) => !brandControl.test(n.html)) } : v))
    .filter((v) => v.nodes.length > 0 && (v.impact === 'serious' || v.impact === 'critical'));
  const summary = bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  expect(summary, `${label}\n${summary.join('\n')}`).toEqual([]);
}

const publicPages: Array<[string, string, RegExp]> = [
  ['landing', '/', /turn your ideas/i],
  ['discover', '/discover', /most relevant results/i],
  ['sign in', '/LogIn', /sign in/i],
  ['sign up', '/SignUp', /.+/],
  ['about', '/AboutUs', /.+/],
  ['privacy', '/Privacy', /privacy/i],
  ['404', '/nope', /find that page/i],
];

for (const [name, path, heading] of publicPages) {
  test(`a11y: ${name} @smoke`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoSeriousViolations(page, name);
  });
}

test('a11y: project page', async ({ page }) => {
  await demoLogin(page);
  await openFirstProject(page);
  await expect(page.getByRole('heading').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoSeriousViolations(page, 'project');
});

test('a11y: signed-in pages', async ({ page }) => {
  await demoLogin(page);
  for (const path of ['/my-projects', '/my-applications', '/create-project', '/profile']) {
    await page.goto(path);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoSeriousViolations(page, path);
  }
});
