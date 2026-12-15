(() => {
  'use strict';
  const RESOURCE_ID = 'pedagogique-2027-01-05';
  const RESOURCE_URL = 'https://drive.google.com/file/d/1rUsJT-_z5zKMAE_lCRkF85WOEJkkPm-Q/view';
  const STARTS_AT = Date.parse('2026-12-15T00:00:00-05:00');
  const EXPIRES_AT = Date.parse('2027-01-06T00:00:00-05:00');
  if (Date.now() < STARTS_AT || Date.now() >= EXPIRES_AT) return;

  const mount = () => {
    if (Date.now() >= EXPIRES_AT) return true;
    const list = document.querySelector('#section-organisation-scolaire .procedure-list');
    if (!list) return false;
    if (document.getElementById(RESOURCE_ID)) return true;
    const card = document.createElement('details');
    card.className = 'procedure';
    card.id = RESOURCE_ID;
    card.dataset.search = 'pédago pedago péda peda pédagogique pedagogique pédagogie pedagogie journée pédagogique journee pedagogique journées pédagogiques journees pedagogiques ordre du jour odj horaire pédago horaire pedagogique 5 janvier 5 janvier 2027 pédago janvier janvier 2027 mardi enseignant personnel réunion reunion';
    card.dataset.expires = '2027-01-06T00:00:00-05:00';
    card.innerHTML = [
      '<summary>',
      '<span class="procedure-visual emoji-visual" aria-hidden="true">📚</span>',
      '<span class="procedure-labels">',
      '<span class="procedure-title">Journée pédagogique du 5 janvier - Ordre du jour</span>',
      '<span class="procedure-subtitle">Mardi 5 janvier 2027</span>',
      '</span>',
      '</summary>',
      '<div class="procedure-content">',
      '<p>Consultez l’ordre du jour (ODJ) de la journée pédagogique du <strong>mardi 5 janvier 2027</strong>.</p>',
      '<div class="links">',
      '<a class="btn primary" href="' + RESOURCE_URL + '" target="_blank" rel="noopener noreferrer">Accéder au fichier</a>',
      '</div>',
      '</div>'
    ].join('');
    const after = list.querySelector('#dates-importantes-2026-2027') || list.querySelector('#calendrier-scolaire-2026-2027');
    if (after) after.insertAdjacentElement('afterend', card);
    else list.prepend(card);
    window.PORTAL_REGISTRY?.refresh?.();
    return true;
  };

  if (!mount()) {
    let attempts = 0;
    const retry = window.setInterval(() => {
      if (mount() || ++attempts >= 100) window.clearInterval(retry);
    }, 50);
  }

  // Rafraîchir également les résultats de recherche et les nouveautés déjà ouverts.
  let expired = false;
  let expiryTimer;
  const checkExpiry = () => {
    if (expired) return;
    window.clearTimeout(expiryTimer);
    const delay = EXPIRES_AT - Date.now();
    if (delay > 0) {
      expiryTimer = window.setTimeout(checkExpiry, Math.min(delay, 2147483000));
      return;
    }
    expired = true;
    document.getElementById(RESOURCE_ID)?.remove();
    window.PORTAL_REGISTRY?.refresh?.();
    window.location.reload();
  };
  checkExpiry();
  window.addEventListener('pageshow', checkExpiry);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkExpiry();
  });
})();
