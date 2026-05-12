import { test, expect } from '@playwright/test';

test('Doctor dashboard loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/CareSync/i);
});

