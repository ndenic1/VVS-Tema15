const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(
        new Date('2026-12-10T11:00:00Z')
    );
});

test('Vizuelni test - Kontrolna ploca', async ({ page }) => {
    await page.goto('/index.html');

    await expect(page.getByTestId('kartica-emisija')).toBeVisible();
    await expect(page.getByTestId('kartica-usteda')).toBeVisible();
    await expect(page.getByTestId('kartica-status')).toBeVisible();

    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('kontrolna-ploca.png', {
    fullPage: true
});
});

test('Vizuelni test - Moja mjerenja', async ({ page }) => {
    await page.goto('/mjerenja.html');

    await expect(page.getByTestId('forma')).toBeVisible();
    await expect(page.getByTestId('tabela')).toBeVisible();

    await page.evaluate(() => document.fonts.ready);

   await expect(page).toHaveScreenshot('moja-mjerenja.png', {
    fullPage: true
});
});