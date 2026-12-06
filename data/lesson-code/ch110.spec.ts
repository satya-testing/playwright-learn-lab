import { test, expect } from '@playwright/test';

// Chapter 110 · Tabs, Accordions, Dialogs, Tooltips, Clicks and Keys
// Practice pages: /widgets/tabs, accordion, modal, tooltips, clicks, keys, progress-toasts, carousel

test.describe('Ch 110 · Interactions', () => {
  test('110.1 Tabs — roles tab and tabpanel, arrow keys', async ({ page }) => {
    await page.goto('/widgets/tabs');
    await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: 'Specs' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('20 litres');
    await page.getByRole('tab', { name: 'Specs' }).press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Reviews' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toContainText('4.6 out of 5');
    console.log('110.1 Tabs — roles tab and tabpanel, arrow keys — passed');
  });

  test('110.2 Accordion — aria-expanded and hidden content', async ({ page }) => {
    await page.goto('/widgets/accordion');
    await expect(page.getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('button', { name: 'Returns' }).click();
    await expect(page.getByRole('button', { name: 'Returns' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('Free returns within 30 days.')).toBeVisible();
    await expect(page.getByText('We ship within 2 working days.')).toBeHidden();
    console.log('110.2 Accordion — aria-expanded and hidden content — passed');
  });

  test('110.3 Modal dialog — validation, save, Escape', async ({ page }) => {
    await page.goto('/widgets/modal');
    await page.getByRole('button', { name: 'Open modal' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg).toBeVisible();
    await dlg.getByRole('button', { name: 'Save' }).click();             // negative first: empty name
    await expect(dlg.getByRole('alert')).toHaveText('Name is required');
    await dlg.getByLabel('Project name').fill('Alpha');
    await dlg.getByRole('button', { name: 'Save' }).click();
    await expect(dlg).toBeHidden();
    await expect(page.getByTestId('modal-result')).toHaveText('Saved: Alpha');
    await page.getByRole('button', { name: 'Open modal' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    console.log('110.3 Modal dialog — validation, save, Escape — passed');
  });

  test('110.4 Tooltips — hover shows, hidden elements are not in the role tree', async ({ page }) => {
    await page.goto('/widgets/tooltips');
    await expect(page.getByRole('tooltip')).toHaveCount(0);       // hidden → not exposed to getByRole
    await expect(page.getByText('I am a tooltip')).toBeHidden();
    await page.getByRole('button', { name: 'Hover me' }).hover();
    await expect(page.getByText('I am a tooltip')).toBeVisible();
    await page.getByRole('button', { name: 'Help' }).hover();
    await expect(page.getByText('I am a tooltip')).toBeHidden();
    await expect(page.getByText('Passwords need at least 8 characters')).toBeVisible();
    console.log('110.4 Tooltips — hover shows, hidden elements are not in the role tree — passed');
  });

  test('110.5 Click types — double, shift, right click, late button', async ({ page }) => {
    await page.goto('/widgets/clicks');
    await expect(page.getByRole('button', { name: 'I am disabled' })).toBeDisabled();
    await page.getByTestId('click-btn').click();
    await page.getByTestId('click-btn').click();
    await expect(page.getByTestId('click-count')).toHaveText('2');
    await page.getByTestId('dbl-btn').dblclick();
    await expect(page.getByTestId('click-result')).toHaveText('Double click');
    await page.getByTestId('shift-btn').click({ modifiers: ['Shift'] });
    await expect(page.getByTestId('click-result')).toHaveText('Shift+click');
    await page.getByTestId('ctx-area').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByTestId('click-result')).toHaveText('Menu: Delete');
    await page.getByTestId('late-btn').click();                    // appears after 2 s: click() auto-waits
    await expect(page.getByTestId('click-result')).toHaveText('Late button clicked');
    console.log('110.5 Click types — double, shift, right click, late button — passed');
  });

  test('110.6 Keyboard — press keys and shortcuts', async ({ page }) => {
    await page.goto('/widgets/keys');
    await page.getByTestId('key-input').press('Enter');
    await expect(page.getByTestId('key-result')).toHaveText('You pressed: Enter');
    await page.getByTestId('pad').focus();
    await page.getByTestId('pad').press('ArrowRight');
    await page.getByTestId('pad').press('ArrowDown');
    await expect(page.getByTestId('pos')).toHaveText('60,60');
    await page.getByTestId('key-input').press('Control+K');
    await expect(page.getByTestId('search-state')).toHaveText('Search opened');
    console.log('110.6 Keyboard — press keys and shortcuts — passed');
  });

  test('110.7 Progress bars and toasts — wait with assertions, not sleeps', async ({ page }) => {
    await page.goto('/widgets/progress-toasts');
    await page.getByTestId('dl-start').click();
    await expect(page.getByRole('progressbar')).toBeVisible();
    await expect(page.getByTestId('dl-text')).toHaveText('Download complete', { timeout: 8000 });
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    await page.getByTestId('toast-btn').click();
    const toast = page.locator('.w-toast');
    await expect(toast).toHaveText('Saved successfully');
    await expect(toast).toBeHidden({ timeout: 6000 });             // toasts disappear on their own
    console.log('110.7 Progress bars and toasts — wait with assertions, not sleeps — passed');
  });

  test('110.8 Carousel — next, previous and dots', async ({ page }) => {
    await page.goto('/widgets/carousel');
    await expect(page.getByTestId('slide')).toContainText('Slide 1 of 4');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(page.getByTestId('slide')).toContainText('Bike Light');
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await page.getByRole('button', { name: 'Previous slide' }).click();   // wraps around to the last slide
    await expect(page.getByTestId('slide')).toContainText('Fleece Jacket');
    await page.getByRole('button', { name: 'Go to slide 3' }).click();
    await expect(page.getByRole('button', { name: 'Go to slide 3' })).toHaveAttribute('aria-current', 'true');
    console.log('110.8 Carousel — next, previous and dots — passed');
  });
});
