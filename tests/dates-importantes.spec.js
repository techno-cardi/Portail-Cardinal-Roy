const { test, expect } = require('@playwright/test');

test('le calendrier des dates importantes est dans Organisation scolaire avec les bons accès', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();

  const card = page.locator('#section-organisation-scolaire #dates-importantes-2026-2027');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('Calendrier des dates importantes 2026-2027');
  await expect(card.locator('a[href*="1bfyqip0TJWvj58fUznfQzTx4Oc21i3PN"]')).toHaveCount(1);
  await expect(card.locator('a[href*="calendar.google.com/calendar/u/0?cid="]')).toHaveCount(1);
  await expect(card).toContainText('Ajouter le calendrier partagé à Google Agenda');
  await expect(card).toContainText('S’abonner à partir du web');
  await expect(card).toContainText('lien d’abonnement iCal');

  const input = page.locator('#guide-search');
  await input.fill('dates importantes 2026 2027');
  const first = page.locator('#search-suggestions .suggestion').first();
  await expect(first).toBeVisible();
  await expect(first).toContainText('Calendrier des dates importantes 2026-2027');

  expect(pageErrors).toEqual([]);
});

test('le libellé Dates importantes ouvre directement le PDF annuel sans changer son apparence', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();

  const badge = page.locator('#school-news-ticker a.school-news-badge');
  await expect(badge).toBeVisible();
  await expect(badge).toContainText('Dates importantes');
  await expect(badge).toHaveAttribute('href', /1bfyqip0TJWvj58fUznfQzTx4Oc21i3PN/);
  await expect(badge).toHaveAttribute('target', '_blank');
  await expect(badge).toHaveAttribute('rel', /noopener noreferrer/);

  const visual = await badge.evaluate(node => {
    const style = getComputedStyle(node);
    return {
      decoration: style.textDecorationLine,
      background: style.backgroundColor,
      color: style.color,
      radius: style.borderRadius,
      display: style.display
    };
  });
  expect(visual.decoration).toBe('none');
  expect(visual.display).toBe('inline-flex');
  expect(visual.radius).toBe('6px');
  expect(visual.background).not.toBe('rgba(0, 0, 0, 0)');
  expect(visual.color).toBe('rgb(127, 20, 39)');
});

test('l’événement des parents du 29 septembre ouvre directement le dossier associé', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => new Date('2026-09-25T10:00:00-04:00').getTime();
  });
  await page.route('**/news-feed.json*', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        generated_at: '2026-09-25T10:00:00-04:00',
        source: 'test',
        items: [{
          title: 'Assemblée générale des parents',
          start: '2026-09-29T19:00:00-04:00',
          end: '2026-09-29T20:30:00-04:00',
          all_day: false,
          kind: 'evenement',
          icon: '👥'
        }]
      })
    });
  });

  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();

  const track = page.locator('#school-news-ticker .school-news-track');
  await expect(track).toContainText('Assemblée générale des parents');
  await expect(track).toHaveAttribute('href', 'https://drive.google.com/drive/folders/12H3rEFMgOWAfFQaaiJcAXK2egsyHvQZD');
  await expect(track).toHaveAttribute('target', '_blank');
  await expect(track).toHaveAttribute('data-parents-meeting-link', '2026-09-29');
});


test('la pédagogique du 5 octobre ouvre directement son horaire dans Dates importantes', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => new Date('2026-10-02T10:00:00-04:00').getTime();
  });
  await page.route('**/news-feed.json*', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        generated_at: '2026-10-02T10:00:00-04:00',
        source: 'test',
        items: [{
          title: 'Pédagogique',
          start: '2026-10-05T00:00:00-04:00',
          end: '2026-10-06T00:00:00-04:00',
          all_day: true,
          kind: 'pedagogique',
          icon: '📚'
        }]
      })
    });
  });

  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();
  const track = page.locator('#school-news-ticker .school-news-track');
  await expect(track).toContainText('Pédagogique');
  await expect(track).toHaveAttribute('href', 'https://drive.google.com/file/d/1zyMK5pY5kGBVr1qbrBGyNWrJRpuTGHDs/view?usp=drivesdk');
  await expect(track).toHaveAttribute('target', '_blank');
  await expect(track).toHaveAttribute('data-october-ped-day-link', '2026-10-05');
});

test('la pédagogique du 5 octobre disparaît du bandeau après cette journée', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => new Date('2026-10-06T00:00:01-04:00').getTime();
  });
  await page.route('**/news-feed.json*', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        generated_at: '2026-10-06T00:00:01-04:00',
        source: 'test',
        items: [{
          title: 'Pédagogique',
          start: '2026-10-05T00:00:00-04:00',
          end: '2026-10-06T00:00:00-04:00',
          all_day: true,
          kind: 'pedagogique',
          icon: '📚'
        }]
      })
    });
  });

  await page.goto('/');
  await expect(page.locator('#guide-search')).toBeVisible();
  await expect(page.locator('#school-news-ticker')).toBeVisible();
  await expect(page.locator('#school-news-ticker .school-news-text')).toHaveText('Aucune date à venir dans le calendrier.');
  await expect(page.locator('#school-news-ticker .school-news-controls')).toBeHidden();
});


test('le calendrier reste accessible en cas de panne du flux pendant le thème de Noël', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => new Date('2026-12-04T10:55:00-05:00').getTime();
  });
  await page.route('**/news-feed.json*', route => route.fulfill({ status: 503, body: 'Indisponible' }));
  await page.goto('/');
  const ticker = page.locator('#school-news-ticker');
  await expect(page.locator('html')).toHaveClass(/cardi-holiday/);
  await expect(ticker).toBeVisible();
  await expect(ticker.locator('.school-news-text')).toContainText('Dates temporairement indisponibles');
  await expect(ticker.locator('.school-news-badge')).toHaveAttribute('href', /1bfyqip0TJWvj58fUznfQzTx4Oc21i3PN/);
  await expect(ticker.locator('.school-news-controls')).toBeHidden();
});
