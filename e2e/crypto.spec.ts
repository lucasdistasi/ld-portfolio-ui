import { expect, test } from '@playwright/test';

test('Crypto holdings route survives reload and opens a crypto detail', async ({ page }) => {
  await page.goto('/cryptos');
  await expect(page.getByRole('heading', { name: 'Cryptos' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View Bitcoin details' })).toBeVisible();

  await page.getByRole('link', { name: 'View Bitcoin details' }).click();
  await expect(page).toHaveURL(/\/cryptos\/bitcoin$/);
  await expect(page.getByRole('heading', { name: /Bitcoin.*BTC/ })).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: /Bitcoin.*BTC/ })).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
});
