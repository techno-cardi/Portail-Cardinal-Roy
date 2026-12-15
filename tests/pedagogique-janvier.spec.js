const { test, expect } = require('@playwright/test');

const URL = 'https://drive.google.com/file/d/1rUsJT-_z5zKMAE_lCRkF85WOEJkkPm-Q/view';
const ID = 'pedagogique-2027-01-05';

async function openPortal(page, time) {
  await page.clock.setFixedTime(new Date(time));
  await page.route('**/news-feed.json*', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ generated_at: time, items: [{
      title: 'Pédagogique', start: '2027-01-05T00:00:00-05:00',
      end: '2027-01-06T00:00:00-05:00', all_day: true, kind: 'pedagogique', icon: '📚'
    }] })
  }));
  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-direct-files', '1.0');
}

for (const time of ['2026-12-15T17:03:00-05:00', '2027-01-05T23:59:00-05:00']) {
  test('ODJ accessible via rubrique, recherche, calendrier et nouveautés : ' + time, async ({ page }) => {
    await openPortal(page, time);
    const card = page.locator('#section-organisation-scolaire #' + ID);
    await expect(card).toHaveCount(1);
    await expect(card.locator('a[href="' + URL + '"]')).toHaveCount(1);
    const track = page.locator('#school-news-ticker .school-news-track');
    await expect(track).toHaveAttribute('href', URL);
    await expect(track).toHaveAttribute('data-school-news-action', 'ped-day-2027-01-05');
    await expect(page.locator('#portal-updates a[href="' + URL + '"]')).toHaveCount(1);
    for (const query of ['pédago', 'ODJ', 'ordre du jour', '5 janvier']) {
      await page.locator('#guide-search').fill(query);
      await expect(page.locator('#search-suggestions .suggestion').first()).toHaveAttribute('href', URL);
    }
  });
}

test('ODJ expiré à minuit le 6 janvier, heure du Québec', async ({ page }) => {
  await openPortal(page, '2027-01-06T00:00:00-05:00');
  await expect(page.locator('#' + ID)).toHaveCount(0);
  await expect(page.locator('#school-news-ticker .school-news-text')).toHaveText('Aucune date à venir dans le calendrier.');
  await expect(page.locator('#school-news-ticker a[href="' + URL + '"]')).toHaveCount(0);
  await expect(page.locator('#portal-updates')).toHaveAttribute('data-item-count', /\d+/);
  await expect(page.locator('#portal-updates a[href="' + URL + '"]')).toHaveCount(0);
  await page.locator('#guide-search').fill('pédago');
  await expect(page.locator('#search-suggestions a[href="' + URL + '"]')).toHaveCount(0);
});
