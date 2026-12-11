import { expect, test } from '@playwright/test';
import { demoLogin } from './helpers';

test('logged-out visitors are redirected away from protected pages @smoke', async ({ page }) => {
  for (const path of ['/my-projects', '/create-project', '/my-applications', '/profile']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/i);
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  }
});

test('sign-in form validates before calling Cognito', async ({ page }) => {
  await page.goto('/LogIn');
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page.getByText(/required|valid/i).first()).toBeVisible();
});

test('demo login lands on discover @smoke', async ({ page }) => {
  await demoLogin(page);
  await expect(page).toHaveURL(/\/discover/);
});
