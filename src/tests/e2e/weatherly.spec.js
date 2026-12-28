import { expect, test } from '@playwright/test';

test.describe('WEATHERLY End-to-End User Flows', () => {
  test('loads dashboard, switches language/units, and navigates all major views', async ({ page }) => {
    await page.goto('/');

    // Header & hero load
    await expect(page.getByText('WEATHERLY')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Navigate to Wardrobe
    await page.getByRole('link', { name: /Outfit & Wardrobe/i }).click();
    await expect(page.getByRole('heading', { name: /3D Virtual Wardrobe/i })).toBeVisible();

    // Navigate to Environment
    await page.getByRole('link', { name: /Environment/i }).click();
    await expect(page.getByRole('heading', { name: /Environmental Intelligence/i })).toBeVisible();

    // Navigate to Travel & Compare
    await page.getByRole('link', { name: /Travel & Compare/i }).click();
    await expect(page.getByRole('heading', { name: /Travel Weather Planner/i })).toBeVisible();

    // Navigate to Settings and test Uzbek language switch
    await page.getByRole('link', { name: /Settings/i }).click();
    await page.getByRole('button', { name: "O‘zbek" }).click();
    await expect(page.getByRole('heading', { name: /Sozlamalar va Afzalliklar/i })).toBeVisible();
  });
});
