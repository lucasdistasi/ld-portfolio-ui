import { expect, test } from '@playwright/test';

test('portfolio dashboard loads with the mock summaries and recent activity', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('group', { name: 'Total portfolio summary' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Crypto portfolio summary' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Cedears portfolio summary' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Gold portfolio summary' })).toBeVisible();
  await expect(page.getByRole('table', { name: 'Latest portfolio transactions' })).toContainText('Bitcoin');
});
