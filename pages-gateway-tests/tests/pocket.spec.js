import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('./', { waitUntil: 'networkidle' }); });

const slide = (page, id, value) => page.locator(id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, value);

test('the RMSD is the one of the coordinates on the screen', async ({ page }) => {
  const { atoms, rows } = await page.evaluate(() => {
    const { pose, tOf, LIG, TOP } = window.pocket;
    /* the two oxygens of the acid group, atoms 0 and 2, may change places: the smaller RMSD counts */
    const rmsd = (p, order) => Math.sqrt(p.reduce((sum, a, i) => sum + a.reduce((q, v, k) => q + (v - LIG[order(i)][k]) ** 2, 0), 0) / p.length);
    const best = (p) => Math.min(rmsd(p, (i) => i), rmsd(p, (i) => (i === 0 ? 2 : i === 2 ? 0 : i)));
    return { atoms: LIG.length, rows: [0, 1, 2, 4, TOP].map((r) => [r, best(pose(tOf(r)))]) };
  });
  expect(atoms).toBe(16);
  for (const [stated, measured] of rows) expect(measured).toBeCloseTo(stated, 2);
});

test('the sentence follows the usual rule of 2 Å', async ({ page }) => {
  await slide(page, '#pose', 1.5);
  await expect(page.locator('#rmsd')).toHaveText('1.50 Å');
  await expect(page.locator('#say')).toContainText('Right');
  await slide(page, '#pose', 4);
  await expect(page.locator('#say')).toContainText('Wrong');
});

test('says that it is a drawing and that no model was run', async ({ page }) => {
  await expect(page.locator('body')).toContainText('Drawing, not data.');
  await expect(page.locator('body')).toContainText('No model was run');
});

for (const path of ['media/F1_four_panel.png', 'media/F_case_study.png']) {
  test(`${path} stays away`, async ({ page }) => {
    expect((await page.goto(path)).status()).toBe(404);
  });
}
