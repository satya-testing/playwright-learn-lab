import { test, expect } from '@playwright/test';

// Chapter 109 · Scrolling, Infinite Lists, Pagination and Sliders
// Practice pages: /widgets/scrolling, infinite-scroll, pagination, sliders

test.describe('Ch 109 · Scrolling', () => {
  test('109.1 Scroll to a section and check it is in view', async ({ page }) => {
    await page.goto('/widgets/scrolling');
    await page.getByRole('button', { name: 'Jump to section 5' }).click();
    await expect(page.getByTestId('section-5')).toBeInViewport();
    await expect(page.getByTestId('back-top')).toBeVisible();   // shown only after scrolling down
    await page.getByTestId('back-top').click();
    await expect(page.getByTestId('back-top')).toBeHidden();
    console.log('109.1 Scroll to a section and check it is in view — passed');
  });

  test('109.2 Scroll inside a box and scroll an element into view', async ({ page }) => {
    await page.goto('/widgets/scrolling');
    await page.getByTestId('scrollbox').evaluate(el => { el.scrollTop = el.scrollHeight; });
    expect(await page.getByTestId('scrollbox').evaluate(el => el.scrollTop)).toBeGreaterThan(50);
    await page.getByTestId('last-card').scrollIntoViewIfNeeded();
    await page.getByTestId('bottom-btn').scrollIntoViewIfNeeded();
    await page.getByTestId('bottom-btn').click();
    await expect(page.getByTestId('bottom-msg')).toHaveText('You found me!');
    console.log('109.2 Scroll inside a box and scroll an element into view — passed');
  });

  test('109.3 Infinite scroll — load 50 items', async ({ page }) => {
    await page.goto('/widgets/infinite-scroll');
    const items = page.getByTestId('feed-item');
    await expect(items).toHaveCount(10);
    // Each time the last item scrolls into view the page loads more. The batch size can differ on a
    // bigger screen, so wait for "more than before" instead of an exact number in the middle.
    for (let before = 10; before < 50; ) {
      await items.last().scrollIntoViewIfNeeded();
      await expect.poll(() => items.count()).toBeGreaterThan(before);
      before = await items.count();
    }
    await expect(items).toHaveCount(50);
    await expect(page.getByTestId('feed-status')).toContainText('reached the end');
    console.log('109.3 Infinite scroll — load 50 items — passed');
  });

  test('109.4 Pagination and row selection', async ({ page }) => {
    await page.goto('/widgets/pagination');
    await expect(page.locator('#pg-table tbody tr')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();   // negative first: no page before 1
    await page.getByLabel('Select all rows on this page').check();
    await expect(page.getByTestId('sel-count')).toContainText('5 selected');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('cell', { name: 'User 06' })).toBeVisible();
    await page.getByLabel('Select User 07').check();
    await expect(page.getByTestId('sel-count')).toContainText('6 selected · Page 2 of 10');
    await page.getByTestId('page-size').selectOption('10');
    await expect(page.locator('#pg-table tbody tr')).toHaveCount(10);
    await page.getByRole('button', { name: '5', exact: true }).click();
    await expect(page.getByRole('button', { name: '5', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('cell', { name: 'User 41' })).toBeVisible();
    console.log('109.4 Pagination and row selection — passed');
  });

  test('109.5 Sliders — fill a range input, use keys on a custom slider', async ({ page }) => {
    await page.goto('/widgets/sliders');
    await page.getByLabel('Volume').fill('70');                      // <input type="range">
    await expect(page.getByTestId('volume-out')).toHaveText('70');
    const level = page.getByRole('slider', { name: 'Level' });       // custom slider: use the keyboard
    await level.focus();
    for (let i = 0; i < 3; i++) await level.press('ArrowRight');
    await expect(level).toHaveAttribute('aria-valuenow', '8');
    await level.press('End');
    await expect(page.getByTestId('level-val')).toHaveText('10');
    await level.press('Home');
    await expect(level).toHaveAttribute('aria-valuenow', '0');
    console.log('109.5 Sliders — fill a range input, use keys on a custom slider — passed');
  });
});
