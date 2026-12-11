import { expect, type Page } from '@playwright/test';

export const API_URL = (process.env.E2E_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/** Opens the landing page and signs in through the hero "Try Demo" button. */
export async function demoLogin(page: Page) {
  await page.goto('/');
  await page.getByRole('main').getByRole('button', { name: 'Try Demo' }).click();
  await expect(page).toHaveURL(/\/discover/);
  await expect(page.getByRole('heading', { name: /most relevant results/i })).toBeVisible();
}

/** Calls the API directly with the signed-in user's Cognito ID token (used for cleanup). */
export async function apiAsUser(page: Page, method: string, path: string) {
  return page.evaluate(
    async ({ method, path, api }) => {
      const key = Object.keys(localStorage).find((k) => k.endsWith('.idToken'));
      const token = key ? localStorage.getItem(key) : null;
      const res = await fetch(`${api}${path}`, { method, headers: { Authorization: `Bearer ${token}` } });
      return res.status;
    },
    { method, path, api: API_URL },
  );
}

/** Flips the first project card on the discover page (hover) and opens it. */
export async function openFirstProject(page: Page) {
  const card = page.locator('[class*="cardContainer"]').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  const open = card.getByRole('button', { name: 'Open' });
  await open.dispatchEvent('click');
  await expect(page).toHaveURL(/\/project\//);
}
