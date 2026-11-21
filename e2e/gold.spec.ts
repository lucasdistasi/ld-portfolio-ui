import { expect, test } from '@playwright/test';

test('Gold items route survives reload and opens an item transaction history', async ({ page }) => {
  await page.goto('/gold');
  await expect(page.getByRole('heading', { name: 'Items' })).toBeVisible();

  const itemDescription = 'Gold bar — 10 g';
  await expect(page.getByRole('cell', { name: itemDescription, exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('cell', { name: itemDescription, exact: true })).toBeVisible();

  await page.getByRole('button', { name: `View ${itemDescription} details` }).click();

  const details = page.getByRole('dialog', { name: 'Item Details' });
  await expect(details).toBeVisible();
  await expect(details.getByText(itemDescription)).toBeVisible();
  await expect(details.getByText('Transactions Details')).toBeVisible();
  await expect(details.getByText('October 9, 2026')).toBeVisible();
});
