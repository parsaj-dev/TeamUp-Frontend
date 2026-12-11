import { expect, test } from '@playwright/test';

test.describe('landing @smoke', () => {
  test('explains the product and keeps Try Demo in the hero at every width', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Turn your ideas into reality');
    await expect(page).toHaveTitle(/TeamUp/);
    const hero = page.getByRole('main').getByRole('button', { name: 'Try Demo' });
    await expect(hero).toBeVisible();
    await expect(hero).toBeInViewport();
  });

  test('has no horizontal scroll', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('heading', { level: 1 }).waitFor();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });

  test('unknown routes show the in-app 404', async ({ page }) => {
    await page.goto('/definitely-not-a-page');
    await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible();
    await expect(page).toHaveTitle(/Page not found/);
  });
});
