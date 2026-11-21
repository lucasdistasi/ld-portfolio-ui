import { expect, test } from '@playwright/test';

test('Cedears route survives reload and opens a holding detail', async ({ page }) => {
  await page.goto('/cedears');
  await expect(page.getByRole('heading', { name: 'CEDEARs' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'AAPL' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'CEDEARs' })).toBeVisible();

  const appleRow = page.getByRole('row').filter({ has: page.getByRole('cell', { name: 'AAPL' }) });
  await appleRow.getByRole('link', { name: 'View' }).click();
  await expect(page).toHaveURL(/\/cedears\/AAPL$/);
  await expect(page.getByRole('heading', { name: 'Apple (AAPL)' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Apple (AAPL)' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to CEDEARs' }).click();
  await expect(page).toHaveURL(/\/cedears$/);
});

test('Cedear transactions paginate and a ticker filter returns to the first page', async ({ page }) => {
  await page.goto('/cedears/transactions');

  const pagination = page.getByRole('navigation', { name: 'Table pagination' });
  await expect(pagination).toContainText('Showing 10 of 12 results');

  await pagination.getByRole('button', { name: 'Next page' }).click();
  await expect(pagination).toContainText('Showing 2 of 12 results');
  await expect(pagination.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');

  await page.getByRole('textbox', { name: 'Ticker' }).fill('AAPL');
  await page.getByRole('button', { name: 'Apply' }).click();

  await expect(pagination).toContainText('Showing 6 of 6 results');
  await expect(pagination.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('cell', { name: 'AAPL' })).toHaveCount(6);
  await expect(page.getByRole('cell', { name: 'NVDA' })).toHaveCount(0);
});
