const { test, expect } = require('@playwright/test');

test('Vizuelni test - Kontrolna ploca (maskirano vrijeme)', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T11:05:00Z'));
  await page.goto('http://127.0.0.1:8080/index.html');
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot('kontrolna-ploca-maskirana.png', {
    fullPage: true,
    mask: [page.getByTestId('vrijeme-azuriranja')]
  });
});