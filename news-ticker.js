(() => {
  'use strict';

  const host = document.querySelector('.search-stage-inner');
  const intro = host?.querySelector('.search-intro');
  if (!host || !intro || document.getElementById('school-news-ticker')) return;

  const TIMEZONE = 'America/Toronto';
  const ROTATION_MS = 5000;
  const REFRESH_MS = 5 * 60 * 1000;
  const DATES_PDF_URL = 'https://drive.google.com/file/d/1bfyqip0TJWvj58fUznfQzTx4Oc21i3PN/view?usp=drivesdk';
  const PED_DAY_URL = 'https://drive.google.com/file/d/1SUkoCJa-kxqqFMQQDMBTskOIFqdM3Wwt/view?usp=drivesdk';
  const PED_DAY_EXPIRES_AT = Date.parse('2026-09-19T00:00:00-04:00');
  const PARENTS_MEETING_URL = 'https://drive.google.com/drive/folders/12H3rEFMgOWAfFQaaiJcAXK2egsyHvQZD';
  const PARENTS_MEETING_EXPIRES_AT = Date.parse('2026-09-30T00:00:00-04:00');
  const NOVEMBER_PARENTS_MEETING_URL = 'https://drive.google.com/file/d/1108CAYXLxzLUERDqJ4IX41xTGMu4e67s/view?usp=drive_link';
  const NOVEMBER_PARENTS_MEETING_EXPIRES_AT = Date.parse('2026-11-20T00:00:00-05:00');
  const OCTOBER_PED_DAY_URL = 'https://drive.google.com/file/d/1zyMK5pY5kGBVr1qbrBGyNWrJRpuTGHDs/view?usp=drivesdk';
  const OCTOBER_PED_DAY_EXPIRES_AT = Date.parse('2026-10-06T00:00:00-04:00');
  const NOVEMBER_PED_DAYS_URL = 'https://drive.google.com/file/d/1j3SULKwLt8EiBvHtsSo9XuAyB6m9puQ2/view';
  const NOVEMBER_PED_DAYS_EXPIRES_AT = Date.parse('2026-11-20T23:59:00-05:00');
  const JANUARY_PED_DAY_URL = 'https://drive.google.com/file/d/1rUsJT-_z5zKMAE_lCRkF85WOEJkkPm-Q/view';
  const JANUARY_PED_DAY_STARTS_AT = Date.parse('2026-12-15T00:00:00-05:00');
  const JANUARY_PED_DAY_EXPIRES_AT = Date.parse('2027-01-06T00:00:00-05:00');

  if (!document.getElementById('school-news-ticker-style')) {
    const style = document.createElement('style');
    style.id = 'school-news-ticker-style';
    style.textContent = `
      .school-news-ticker{
        width:min(820px,100%);min-height:44px;margin:0 0 13px;padding:7px 9px;
        display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;
        border:1px solid rgba(255,255,255,.34);border-radius:9px;
        background:rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);
        color:#fff;overflow:hidden
      }
      .school-news-ticker[hidden]{display:none!important}
      .school-news-badge{
        display:inline-flex;align-items:center;gap:5px;white-space:nowrap;padding:5px 8px;border-radius:6px;
        background:#fff;color:#7f1427;font-size:.74rem;font-weight:800;letter-spacing:.01em;text-transform:uppercase;
        text-decoration:none;cursor:pointer
      }
      .school-news-badge:hover,.school-news-badge:visited{color:#7f1427;text-decoration:none}
      .school-news-track{
        min-width:0;display:flex;align-items:center;gap:8px;opacity:1;transform:translateY(0);
        color:inherit;text-decoration:none;border-radius:7px;
        transition:opacity .22s ease,transform .22s ease,background .15s ease,box-shadow .15s ease
      }
      .school-news-track.is-changing{opacity:0;transform:translateY(3px)}
      .school-news-track.school-news-action{cursor:pointer;padding:3px 6px;margin:-3px -6px}
      .school-news-track.school-news-action:hover,
      .school-news-track.school-news-action:focus-visible{
        background:rgba(255,255,255,.13);box-shadow:0 0 0 2px rgba(255,255,255,.18);outline:none
      }
      .school-news-track.school-news-action .school-news-text{text-decoration:underline;text-underline-offset:3px}
      .school-news-date{flex:0 0 auto;color:#f9dfe6;font-size:.82rem;font-weight:700;white-space:nowrap}
      .school-news-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.9rem;font-weight:600}
      .school-news-controls{display:flex;align-items:center;gap:4px;white-space:nowrap}
      .school-news-controls[hidden]{display:none!important}
      .school-news-count{min-width:34px;text-align:center;color:#e9cbd3;font-size:.72rem;font-variant-numeric:tabular-nums}
      .school-news-nav{
        display:grid;place-items:center;width:27px;height:27px;padding:0;border:1px solid rgba(255,255,255,.32);
        border-radius:6px;background:rgba(255,255,255,.08);color:#fff;font:700 1rem/1 system-ui,sans-serif;cursor:pointer
      }
      .school-news-nav:hover,.school-news-nav:focus-visible{background:#fff;color:#7f1427;outline:none}
      @media(max-width:620px){
        .school-news-ticker{
          display:flex;flex-direction:column;align-items:center;gap:9px;
          min-height:0;margin-bottom:12px;padding:10px 12px 11px;text-align:center
        }
        .school-news-badge{align-self:center;justify-content:center;margin:0 auto;padding:5px 8px;font-size:.68rem}
        .school-news-track{width:100%;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}
        .school-news-track.school-news-action{width:auto;max-width:100%;padding:5px 8px;margin:-5px -8px}
        .school-news-date{display:block;margin:0;color:#f9dfe6;font-size:.8rem;font-weight:800;white-space:normal;line-height:1.2}
        .school-news-text{display:block;width:100%;max-width:100%;overflow:visible;text-overflow:clip;white-space:normal;font-size:.95rem;font-weight:700;line-height:1.25;text-align:center}
        .school-news-controls{width:100%;display:flex;justify-content:center;align-items:center;gap:10px;margin-top:1px}
        .school-news-count{min-width:42px;font-size:.78rem;font-weight:700}
        .school-news-nav{width:36px;height:34px;border-radius:8px;font-size:1.12rem}
      }
      @media(prefers-reduced-motion:reduce){.school-news-track{transition:none}}
    `;
    document.head.appendChild(style);
  }

  const ticker = document.createElement('aside');
  ticker.id = 'school-news-ticker';
  ticker.className = 'school-news-ticker';
  ticker.hidden = false;
  ticker.setAttribute('aria-label', 'Dates importantes à venir');
  ticker.setAttribute('data-rotation-ms', String(ROTATION_MS));
  ticker.setAttribute('data-refresh-ms', String(REFRESH_MS));
  ticker.innerHTML = `
    <a class="school-news-badge" href="${DATES_PDF_URL}" target="_blank" rel="noopener noreferrer" title="Ouvrir Dates importantes 2026-2027"><span aria-hidden="true">📅</span> Dates importantes</a>
    <a class="school-news-track" aria-live="polite">
      <span class="school-news-date"></span>
      <span class="school-news-text">Chargement des dates importantes…</span>
    </a>
    <span class="school-news-controls" hidden>
      <button class="school-news-nav school-news-prev" type="button" aria-label="Date importante précédente">‹</button>
      <span class="school-news-count" aria-hidden="true"></span>
      <button class="school-news-nav school-news-next" type="button" aria-label="Date importante suivante">›</button>
    </span>`;
  host.insertBefore(ticker, intro);

  const dateNode = ticker.querySelector('.school-news-date');
  const textNode = ticker.querySelector('.school-news-text');
  const countNode = ticker.querySelector('.school-news-count');
  const track = ticker.querySelector('.school-news-track');
  const prevButton = ticker.querySelector('.school-news-prev');
  const nextButton = ticker.querySelector('.school-news-next');
  const controls = ticker.querySelector('.school-news-controls');
  let items = [];
  let index = 0;
  let timer = 0;
  let refreshTimer = 0;
  let transitionTimer = 0;
  let feedSignature = '';

  const normalize = value => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  const dateKey = value => new Intl.DateTimeFormat('en-CA', {
    timeZone:TIMEZONE, year:'numeric', month:'2-digit', day:'2-digit'
  }).format(value);

  const localDayLabel = value => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const key = dateKey(value);
    if (key === dateKey(now)) return 'Aujourd’hui';
    if (key === dateKey(tomorrow)) return 'Demain';
    return new Intl.DateTimeFormat('fr-CA', {
      timeZone:TIMEZONE, weekday:'short', day:'numeric', month:'short'
    }).format(value).replace('.', '');
  };

  const timeLabel = item => {
    if (item.all_day) return '';
    const start = new Date(item.start);
    if (Number.isNaN(start.getTime())) return '';
    return new Intl.DateTimeFormat('fr-CA', {
      timeZone:TIMEZONE, hour:'numeric', minute:'2-digit'
    }).format(start).replace(':', ' h ');
  };

  const isSeptemberPedDay = item =>
    normalize(item?.title) === 'pedagogique' && String(item?.start || '').startsWith('2026-09-18');

  const isSeptemberParentsMeeting = item =>
    String(item?.start || '').startsWith('2026-09-29') && normalize(item?.title).includes('parents');

  const isNovemberParentsMeeting = item =>
    String(item?.start || '').startsWith('2026-11-19')
    && normalize(item?.title).includes('rencontre')
    && normalize(item?.title).includes('parents');

  const isOctoberPedDay = item =>
    normalize(item?.title) === 'pedagogique' && String(item?.start || '').startsWith('2026-10-05');

  const novemberPedDayDate = item => {
    const day = String(item?.start || '').slice(0, 10);
    const title = normalize(item?.title);
    return (day === '2026-11-19' || day === '2026-11-20') && title.startsWith('pedagogique')
      ? day : '';
  };

  const isJanuaryPedDay = item =>
    String(item?.start || '').startsWith('2027-01-05') &&
    /^(?:journee )?pedagogique(?:\b|$)/.test(normalize(item?.title));

  const actionFor = item => {
    if (isJanuaryPedDay(item) && Date.now() >= JANUARY_PED_DAY_STARTS_AT && Date.now() < JANUARY_PED_DAY_EXPIRES_AT) {
      return {
        url: JANUARY_PED_DAY_URL,
        title: 'Ouvrir l’ordre du jour de la journée pédagogique du 5 janvier',
        key: 'ped-day-2027-01-05',
        kind: 'january-ped-day'
      };
    }
    const novemberDay = novemberPedDayDate(item);
    if (novemberDay && Date.now() < NOVEMBER_PED_DAYS_EXPIRES_AT) {
      return {
        url: NOVEMBER_PED_DAYS_URL,
        title: 'Ouvrir l’horaire des journées pédagogiques des 19 et 20 novembre',
        key: 'ped-day-' + novemberDay,
        kind: 'november-ped-days'
      };
    }
    if (isSeptemberPedDay(item) && Date.now() < PED_DAY_EXPIRES_AT) {
      return {
        url: PED_DAY_URL,
        title: 'Ouvrir directement l’horaire de la journée pédagogique du 18 septembre',
        key: 'ped-day-2026-09-18',
        kind: 'ped-day'
      };
    }
    if (isSeptemberParentsMeeting(item) && Date.now() < PARENTS_MEETING_EXPIRES_AT) {
      return {
        url: PARENTS_MEETING_URL,
        title: 'Ouvrir le dossier de la rencontre de parents du 29 septembre',
        key: 'parents-meeting-2026-09-29',
        kind: 'parents-meeting'
      };
    }
    if (isNovemberParentsMeeting(item) && Date.now() < NOVEMBER_PARENTS_MEETING_EXPIRES_AT) {
      return {
        url: NOVEMBER_PARENTS_MEETING_URL,
        title: 'Ouvrir l’horaire des locaux pour les rencontres de parents du 19 novembre',
        key: 'parents-meeting-2026-11-19',
        kind: 'november-parents-meeting'
      };
    }
    if (isOctoberPedDay(item) && Date.now() < OCTOBER_PED_DAY_EXPIRES_AT) {
      return {
        url: OCTOBER_PED_DAY_URL,
        title: 'Ouvrir directement l’horaire de la journée pédagogique du 5 octobre',
        key: 'ped-day-2026-10-05',
        kind: 'october-ped-day'
      };
    }
    return null;
  };

  const isUpcoming = item => {
    if (isJanuaryPedDay(item) && Date.now() >= JANUARY_PED_DAY_EXPIRES_AT) return false;
    if (isSeptemberPedDay(item) && Date.now() >= PED_DAY_EXPIRES_AT) return false;
    if (isOctoberPedDay(item) && Date.now() >= OCTOBER_PED_DAY_EXPIRES_AT) return false;
    const end = new Date(item.end || item.start);
    if (Number.isNaN(end.getTime())) return false;
    return end.getTime() >= Date.now() - 15 * 60 * 1000;
  };

  const itemKey = item => `${item.title || ''}|${item.start || ''}|${item.end || ''}`;

  const syncAction = item => {
    const action = actionFor(item);
    track.classList.toggle('school-news-action', Boolean(action));
    if (action) {
      track.href = action.url;
      track.target = '_blank';
      track.rel = 'noopener noreferrer';
      track.title = action.title;
      track.dataset.schoolNewsAction = action.key;

      if (action.kind === 'ped-day') {
        track.dataset.pedDayLink = '2026-09-18';
        track.dataset.pedDayUrl = action.url;
      } else {
        delete track.dataset.pedDayLink;
        delete track.dataset.pedDayUrl;
      }

      if (action.kind === 'parents-meeting' || action.kind === 'november-parents-meeting') {
        track.dataset.parentsMeetingLink = action.kind === 'november-parents-meeting' ? '2026-11-19' : '2026-09-29';
        track.dataset.parentsMeetingUrl = action.url;
      } else {
        delete track.dataset.parentsMeetingLink;
        delete track.dataset.parentsMeetingUrl;
      }

      if (action.kind === 'october-ped-day') {
        track.dataset.octoberPedDayLink = '2026-10-05';
        track.dataset.octoberPedDayUrl = action.url;
      } else {
        delete track.dataset.octoberPedDayLink;
        delete track.dataset.octoberPedDayUrl;
      }
      if (action.kind === 'november-ped-days') {
        track.dataset.novemberPedDayLink = novemberPedDayDate(item);
        track.dataset.novemberPedDayUrl = action.url;
      } else {
        delete track.dataset.novemberPedDayLink;
        delete track.dataset.novemberPedDayUrl;
      }
    } else {
      track.removeAttribute('href');
      track.removeAttribute('target');
      track.removeAttribute('rel');
      track.removeAttribute('title');
      delete track.dataset.schoolNewsAction;
      delete track.dataset.pedDayLink;
      delete track.dataset.pedDayUrl;
      delete track.dataset.parentsMeetingLink;
      delete track.dataset.parentsMeetingUrl;
      delete track.dataset.octoberPedDayLink;
      delete track.dataset.octoberPedDayUrl;
      delete track.dataset.novemberPedDayLink;
      delete track.dataset.novemberPedDayUrl;
    }
  };

  const render = (nextIndex, animate = true) => {
    if (!items.length) return;
    index = (nextIndex + items.length) % items.length;
    const item = items[index];
    const start = new Date(item.start);
    const change = () => {
      transitionTimer = 0;
      dateNode.textContent = `${item.icon || '📅'} ${localDayLabel(start)}${timeLabel(item) ? ` · ${timeLabel(item)}` : ''}`;
      textNode.textContent = item.title;
      countNode.textContent = `${index + 1}/${items.length}`;
      ticker.dataset.currentIndex = String(index);
      syncAction(item);
      track.classList.remove('is-changing');
    };
    if (transitionTimer) window.clearTimeout(transitionTimer);
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change();
      return;
    }
    track.classList.add('is-changing');
    transitionTimer = window.setTimeout(change, 220);
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    stop();
    if (!document.hidden && items.length > 1) timer = window.setInterval(() => render(index + 1), ROTATION_MS);
  };

  const stopRefresh = () => {
    if (refreshTimer) window.clearInterval(refreshTimer);
    refreshTimer = 0;
  };

  const startRefresh = () => {
    stopRefresh();
    if (!document.hidden) refreshTimer = window.setInterval(() => load(), REFRESH_MS);
  };

  const browse = direction => {
    render(index + direction);
    start();
  };

  const showStatus = message => {
    if (transitionTimer) window.clearTimeout(transitionTimer);
    transitionTimer = 0;
    stop();
    items = [];
    index = 0;
    feedSignature = '';
    ticker.hidden = false;
    ticker.dataset.itemCount = '0';
    controls.hidden = true;
    track.classList.remove('is-changing');
    dateNode.textContent = '';
    textNode.textContent = message;
    countNode.textContent = '';
    syncAction(null);
  };

  const load = async () => {
    try {
      const currentItem = items[index];
      const currentKey = currentItem ? itemKey(currentItem) : '';
      const currentTitle = currentItem?.title || '';
      const response = await fetch(`news-feed.json?v=${Date.now()}`, { cache:'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const feed = await response.json();
      const nextItems = Array.isArray(feed.items) ? feed.items.filter(isUpcoming) : [];
      nextItems.sort((a,b) => new Date(a.start) - new Date(b.start));

      if (!nextItems.length) {
        const generated = Date.parse(feed.generated_at || '');
        const stale = !Number.isFinite(generated) || Date.now() - generated > 48 * 60 * 60 * 1000;
        showStatus(stale
          ? 'Dates à actualiser. Consultez le calendrier officiel.'
          : 'Aucune date à venir dans le calendrier.');
        return;
      }

      const nextSignature = JSON.stringify(nextItems.map(itemKey));
      const changed = nextSignature !== feedSignature;
      let nextIndex = 0;
      if (currentKey) nextIndex = nextItems.findIndex(item => itemKey(item) === currentKey);
      if (nextIndex < 0 && currentTitle) nextIndex = nextItems.findIndex(item => item.title === currentTitle);
      if (nextIndex < 0) nextIndex = Math.min(index, nextItems.length - 1);

      items = nextItems;
      index = nextIndex;
      feedSignature = nextSignature;
      ticker.hidden = false;
      controls.hidden = items.length <= 1;
      ticker.dataset.itemCount = String(items.length);
      ticker.dataset.lastRefresh = String(Date.now());
      if (changed || !textNode.textContent) render(index, false);
      else syncAction(items[index]);
      start();
    } catch (error) {
      console.warn('Dates importantes indisponibles :', error);
      if (!items.length || !items.some(isUpcoming)) {
        showStatus('Dates temporairement indisponibles. Consultez le calendrier officiel.');
      }
    }
  };

  prevButton.addEventListener('click', () => browse(-1));
  nextButton.addEventListener('click', () => browse(1));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      stopRefresh();
      return;
    }
    load().finally(startRefresh);
  });

  load().finally(startRefresh);
})();
