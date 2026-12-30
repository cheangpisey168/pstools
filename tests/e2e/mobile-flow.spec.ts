import { expect, test } from '@playwright/test';

test('find, favorite and open a tool on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/en/');
  const search = page.getByRole('searchbox');
  await search.fill('invoice');
  await expect(page.locator('.tool-card:visible')).toHaveCount(1);
  await expect(page.locator('.tool-card:visible')).toContainText('Coming Soon');
  await search.fill('CV');
  await page.getByRole('button', { name: 'Add to favorites · Executive CV Studio' }).click();
  await page.getByRole('link', { name: 'View all tools' }).click();
  await page.getByRole('button', { name: 'Favorites', exact: true }).click();
  await expect(page.locator('.tool-card:visible')).toHaveCount(1);
  await page.getByRole('link', { name: 'Executive CV Studio' }).click();
  const pdf = page.locator('#btn-export-pdf');
  const word = page.locator('#btn-export-docx');
  await expect(pdf).toBeInViewport();
  await expect(word).toBeInViewport();
  expect((await pdf.boundingBox())?.y).toBe((await word.boundingBox())?.y);
});

test('directory filters, view and navigation stay consistent', async ({ page }) => {
  await page.goto('/en/tools/');
  await page.getByRole('button', { name: 'Business', exact: true }).click();
  await page.getByRole('button', { name: 'List view' }).click();
  await page.reload();
  await expect(page.locator('.tool-card:visible')).toHaveCount(1);
  await expect(page.locator('.tool-card:visible')).toContainText('Invoice');
  await expect(page.getByRole('button', { name: 'List view' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(page.locator('header nav a[aria-current="page"]')).toHaveText('Tools');
  await page.getByRole('searchbox').fill('unmatched');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page.locator('.tool-card:visible')).toHaveCount(4);
  await page.locator('header nav').getByRole('link', { name: 'Guides' }).click();
  await page.getByRole('searchbox').fill('Khmer Unicode');
  await expect(page.locator('.guide-grid a:visible').first()).toContainText(/Khmer Unicode/i);
});
