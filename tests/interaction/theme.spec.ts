import { expect, test } from '@playwright/test';

/**
 * ThemeToggle.
 *
 * The thing worth testing is not that a class changes: it is that the choice
 * outlives the page, that `system` can be chosen again after `dark`, and that
 * nothing about the page depends on any of it having run.
 */

const TOGGLE = 'dm-theme-toggle';
const theme = () => document.documentElement.dataset['theme'];

test.describe('with no script at all', () => {
  test.use({ javaScriptEnabled: false });

  test('there is no toggle, and the document claims no theme', async ({ page }) => {
    await page.goto('/');

    /* Rendered, but not offered: it could change the page and never remember. */
    await expect(page.locator(TOGGLE)).toBeHidden();
    /* The attribute means "the visitor chose this", and nobody has. */
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/);
  });

  test('a dark machine still gets a dark page', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');

    /*
     * No script runs here at all — not even the inline one in <head> — so this
     * is CSS alone. It is the reason the theme is not written on the document
     * by the server.
     */
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(22, 22, 22)');
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await context.close();
  });

  test('a light machine still gets a light page', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await context.close();
  });
});

test.describe('ThemeToggle', () => {
  test('starts on System, and System follows the machine', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');

    const toggle = page.locator(TOGGLE);
    await toggle.scrollIntoViewIfNeeded();
    await expect(toggle).toBeVisible();
    await expect(page.locator(`${TOGGLE} input:checked`)).toHaveValue('system');
    expect(await page.evaluate(theme)).toBeUndefined();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(22, 22, 22)');

    await context.close();
  });

  test('a choice is applied, announced and remembered', async ({ page }) => {
    await page.goto('/');
    await page.locator(TOGGLE).scrollIntoViewIfNeeded();

    await page.locator('label[for="dm-theme-dark"]').click();

    expect(await page.evaluate(theme)).toBe('dark');
    await expect(page.locator(`${TOGGLE} [role="status"]`)).toHaveText('Theme: dark.');
    expect(await page.evaluate(() => localStorage.getItem('dm-theme'))).toBe('dark');

    /* And it is still dark on a page that was never told — before any script
       of ours ran there, which is what the <head> script is for. */
    await page.goto('/info');
    expect(await page.evaluate(theme)).toBe('dark');
    await page.locator(TOGGLE).scrollIntoViewIfNeeded();
    await expect(page.locator(`${TOGGLE} input:checked`)).toHaveValue('dark');
  });

  test('the choice can be handed back to the machine', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');
    await page.locator(TOGGLE).scrollIntoViewIfNeeded();

    await page.locator('label[for="dm-theme-light"]').click();
    expect(await page.evaluate(theme)).toBe('light');

    await page.locator('label[for="dm-theme-system"]').click();
    /* Back to what the machine asked for, and nothing left in storage. */
    /* The attribute is gone, which is what hands the question back to CSS. */
    expect(await page.evaluate(theme)).toBeUndefined();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(22, 22, 22)');
    expect(await page.evaluate(() => localStorage.getItem('dm-theme'))).toBeNull();
    await expect(page.locator(`${TOGGLE} [role="status"]`)).toHaveText(
      'Theme: system, currently dark.',
    );

    await context.close();
  });

  test('the arrow keys move it, as a radio group', async ({ page }) => {
    await page.goto('/');
    await page.locator(TOGGLE).scrollIntoViewIfNeeded();

    await page.locator(`${TOGGLE} input:checked`).focus();
    await page.keyboard.press('ArrowRight');

    await expect(page.locator(`${TOGGLE} input:checked`)).toHaveValue('light');
    expect(await page.evaluate(theme)).toBe('light');
  });

  test('two on one page agree, and only the one used speaks', async ({ page }) => {
    await page.goto('/system');
    await expect(page.locator(TOGGLE)).toHaveCount(2);

    await page.locator('label[for="system-theme-dark"]').click();

    expect(await page.evaluate(theme)).toBe('dark');
    await expect(page.locator('#system-theme-dark')).toBeChecked();
    await expect(page.locator('#dm-theme-dark')).toBeChecked();
    /* A second live region repeating it would be a stutter. */
    expect(await page.locator(`${TOGGLE} [role="status"]`).allTextContents()).toEqual([
      'Theme: dark.',
      '',
    ]);
  });
});
