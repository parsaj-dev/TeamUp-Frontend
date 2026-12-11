import { expect, test, type Page } from '@playwright/test';
import { API_URL } from './helpers';

async function breakApi(page: Page) {
  await page.route(`${API_URL}/**`, (route) => route.abort('connectionrefused'));
}

for (const path of ['/', '/discover', '/project/00000000-0000-4000-8000-000000000000']) {
  test(`API outage on ${path} shows one calm state @smoke`, async ({ page }) => {
    await breakApi(page);
    await page.goto(path);
    const states = page.getByTestId('api-unreachable');
    await expect(states).toHaveCount(1, { timeout: 20_000 });
    await expect(page.getByText("Can't reach the TeamUp server right now")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
    await expect(page.getByText(/failed to fetch/i)).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
}

test('retry recovers once the API is back', async ({ page }) => {
  await breakApi(page);
  await page.goto('/discover');
  await expect(page.getByTestId('api-unreachable')).toBeVisible({ timeout: 20_000 });
  await page.unroute(`${API_URL}/**`);
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByTestId('api-unreachable')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /most relevant results/i })).toBeVisible();
});

test('"Try the demo" fails gracefully when sign-in is unreachable', async ({ page }) => {
  await page.route(/cognito-idp\..*\.amazonaws\.com/, (route) => route.abort('connectionrefused'));
  await page.goto('/');
  await page.getByRole('main').getByRole('button', { name: 'Try Demo' }).click();
  await expect(page.getByText(/demo login failed/i)).toBeVisible();
  await expect(page.getByText(/failed to fetch/i)).toHaveCount(0);
});
