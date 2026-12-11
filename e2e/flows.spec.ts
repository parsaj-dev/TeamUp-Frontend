import { expect, test } from '@playwright/test';
import { apiAsUser, demoLogin, openFirstProject } from './helpers';

test.describe.configure({ mode: 'serial' });

test('discover, open a project and see Apply and Bookmark @smoke', async ({ page }) => {
  await demoLogin(page);
  await openFirstProject(page);
  await expect(page).toHaveURL(/\/project\//);
  await expect(page.getByRole('button', { name: 'Apply' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Bookmark(ed)?$/ })).toBeVisible();
});

test('create a project, then clean it up', async ({ page }) => {
  await demoLogin(page);
  const title = `E2E project ${Date.now()}`;
  await page.goto('/create-project');

  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByText('Project Title is required.')).toBeVisible();

  await page.getByLabel(/Project Title/).fill(title);
  await page.getByLabel(/Project Description/).fill('Created by the end-to-end suite.');
  await page.getByText('2~4', { exact: true }).click();
  await page.getByPlaceholder('Enter skills and press Enter').fill('Testing');
  await page.getByPlaceholder('Enter skills and press Enter').press('Enter');
  await page.getByLabel(/Required Roles/).fill('A tester.');
  await page.getByText('Remote', { exact: true }).click();
  await page.getByRole('button', { name: 'Create', exact: true }).click();

  await expect(page).toHaveURL(/\/my-projects/);
  await expect(page.getByText(title).first()).toBeVisible();
  await page.getByText(title).first().click();
  await expect(page).toHaveURL(/\/my-project-details\//);
  const projectId = page.url().split('/').pop()!;

  expect([200, 204]).toContain(await apiAsUser(page, 'DELETE', `/projects/${projectId}`));
});

test('edit the profile bio and restore it', async ({ page }) => {
  await demoLogin(page);
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Edit profile' }).click();
  const dialog = page.getByRole('dialog');
  const bio = dialog.getByLabel('Bio');
  const original = await bio.inputValue();
  const marker = ` (edited ${Date.now()})`;
  await bio.fill(original + marker);
  await dialog.getByRole('button', { name: /save/i }).click();
  await expect(page.getByText(marker.trim(), { exact: false })).toBeVisible();

  await page.getByRole('button', { name: 'Edit profile' }).click();
  await page.getByRole('dialog').getByLabel('Bio').fill(original);
  await page.getByRole('dialog').getByRole('button', { name: /save/i }).click();
  await expect(page.getByText(marker.trim(), { exact: false })).toHaveCount(0);
});
