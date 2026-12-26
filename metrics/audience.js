/* OVNIS.APP — aggregate page metrics, with no visitor ID or persistent campaign. */
(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const endpoint = 'https://metrics.srv1768682.hstgr.cloud';
  const pages = new Map([
    ['/sites_app_android/game-overtime/', 'nintendo'],
    ['/sites_app_android/game-overtime-siga/', 'sega'],
    ['/sites_app_android/game-overtime-siga/credits.html', 'sega-credits'],
    ['/sites_app_android/anatomias/', 'anatomias']
  ]);
  const path = url => url.pathname.replace(/(?:index|en)\.html$/, '');
  const key = pages.get(path(location));
  const host = document.querySelector('footer .wrap') || document.querySelector('footer') || document.querySelector('main');
  if (!key || !host) return;
  const prefix = key === 'anatomias' ? 'ovnis-anatomias-' : key === 'nintendo' ? 'ovnis-n-' : 'ovnis-s-';
  const params = new URLSearchParams(location.search);
  const testing = navigator.webdriver === true || params.get('audience_test') === '1' || location.hostname !== 'pelleas6.github.io';
  const signal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const preference = 'ovnisAudienceOff';
  let disabled = signal, localChoice = false;
  try { disabled ||= localStorage.getItem(preference) === '1'; } catch { disabled = true; }

  // Never transmit the query string, the referring URL or an advertising click ID.
  const channels = ['instagram','youtube','telegram','google','bing','facebook','android','ovnis-site'];
  const sourceTag = (params.get('utm_source') || '').toLowerCase().trim();
  let source = sourceTag;
  if (['googleads','google_ads','google-ads','adwords'].includes(source)) source = 'google';
  if (['youtubeads','youtube_ads','youtube-ads'].includes(source)) source = 'youtube';
  if (['qr','share','partage'].includes(source)) source = 'ovnis-site';
  if (!channels.includes(source)) {
    let ref = '';
    try { ref = new URL(document.referrer).hostname; } catch { /* No referrer. */ }
    source = /(^|\.)instagram\.com$/.test(ref) ? 'instagram'
      : /(^|\.)(youtube\.com|youtu\.be)$/.test(ref) ? 'youtube'
      : /(^|\.)google\.[a-z.]+$/.test(ref) ? 'google'
      : /(^|\.)bing\.com$/.test(ref) ? 'bing'
      : ref === location.hostname ? 'internal' : ref ? 'other' : 'direct';
  }
  const campaign = /^ovnis-[a-z0-9-]{1,40}$/.test(params.get('utm_campaign')) ? params.get('utm_campaign') : '';
  const ad = ['gclid','gbraid','wbraid'].some(name => params.get(name));
  if (ad && !sourceTag && ['direct','internal','other'].includes(source)) source = 'google';
  const tag = (params.get('utm_medium') || '').toLowerCase().trim();
  const paid = ad || /^(cpc|ppc|cpm|cpv|paid|display|paid[-_ ]?(search|social|video|display)|sponsored)$/.test(tag);
  const organic = /^(organic|organic[-_ ]?(search|social|video))$/.test(tag);
  const medium = paid ? 'paid' : organic ? 'organic'
    : ['share','qr','referral','video','social'].includes(tag) ? tag : 'unknown';
  const mediumOut = paid && ['cpc','ppc','cpm','cpv','display'].includes(tag) ? tag : medium;
  const content = params.get('utm_content') || '';
  // The public placement or video slug can go to Play, never to the collector.
  const publicContent = /^(?=.*[a-z])[a-z0-9_-]{1,64}$/i.test(content)
    && !/^(?:[a-f0-9-]{24,}|(?:user|uid|token|email|device|visitor)[_-].*)$/i.test(content);
  const inbound = new URLSearchParams();
  if (channels.includes(source)) inbound.set('utm_source', source);
  if (mediumOut !== 'unknown') inbound.set('utm_medium', mediumOut);
  if (campaign) inbound.set('utm_campaign', campaign);
  if (publicContent) inbound.set('utm_content', content);

  // The target selects the console or the public challenge. Do not copy any
  // other search parameters from this document or a previous visitor.
  function campaignTags(place) {
    const tags = new URLSearchParams(inbound);
    if (!tags.has('utm_source')) tags.set('utm_source', 'ovnis-site');
    if (!tags.has('utm_medium')) tags.set('utm_medium', 'referral');
    if (!tags.has('utm_campaign')) tags.set('utm_campaign', prefix + 'vitrine-' + place);
    return tags;
  }
  function edition(href) {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !pages.has(path(url))) return url.href;
    const consoleName = url.searchParams.get('console');
    url.search = '';
    if (consoleName) url.searchParams.set('console', consoleName);
    if (params.get('audience_test') === '1') url.searchParams.set('audience_test', '1');
    if (!disabled) {
      const place = consoleName ? 'recherche' : url.hash === '#defis' ? 'defis'
        : url.hash === '#consoles' ? 'consoles' : 'edition';
      campaignTags(place).forEach((value, name) => url.searchParams.set(name, value));
    }
    if (pages.get(path(url)) !== 'anatomias') window.gameLanguage?.edition(url);
    return url.href;
  }
  function challenge(href) {
    const url = new URL(href, location.href);
    url.search = '';
    if (!disabled) {
      url.searchParams.set('utm_source', 'ovnis-site');
      url.searchParams.set('utm_medium', 'share');
      url.searchParams.set('utm_campaign', prefix + 'defi-partage');
    }
    return url.href;
  }
  function storeLink(link, url) {
    const clean = new URLSearchParams();
    for (const name of ['id','hl','gl']) {
      if (url.searchParams.has(name)) clean.set(name, url.searchParams.get(name));
    }
    url.search = clean.toString();
    if (!disabled) {
      const place = link.dataset.store || (link.closest('#got-help') ? 'tuto' : link.closest('header') ? 'menu'
        : link.closest('#scorecard') ? 'defi'
        : link.closest('#console-dialog') ? 'console' : link.closest('#media-dialog') ? 'demo'
        : link.closest('#android') ? 'android' : 'accueil');
      const tags = campaignTags(place);
      tags.forEach((value, name) => url.searchParams.set(name, value));
      url.searchParams.set('referrer', tags.toString());
    }
    return url.href;
  }
  const qr = [...document.querySelectorAll('img[data-qr]')].map(img => [img, img.getAttribute('src')]);
  function updateLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      let url;
      try { url = new URL(link.href); } catch { continue; }
      if (url.origin === 'https://play.google.com' && url.pathname === '/store/apps/details') {
        link.referrerPolicy = 'no-referrer';
        link.href = storeLink(link, url);
      } else if (url.origin === location.origin && path(url) !== path(location) && pages.has(path(url))) {
        link.referrerPolicy = 'no-referrer';
        link.href = edition(url);
      }
    }
    for (const [img, plain] of qr) img.src = disabled ? plain : img.dataset.qr;
  }

  const box = document.createElement('div');
  box.className = 'audience';
  box.innerHTML = '<p class="audience-count"><span aria-hidden="true">◉</span> <span data-count>Vues indisponibles</span></p>' +
    '<details><summary>Mesure d’audience</summary><p>OVNIS.APP compte les pages vues, la lecture, les sources et campagnes, les clics vers la fiche Google Play et les clics de contact. Sur Game OverTime, le compteur distingue les boutons utilisés et les fins de démo, sans recevoir les adresses. Pour le quiz Anatomias, seuls l’affichage du bilan et les clics vers Play sont comptés. Ni scores, ni réponses, ni contenu des e-mails ne sont transmis au compteur. Les liens peuvent transmettre le nom de la campagne à Google Play.</p>' +
    '<p>Aucun cookie de suivi, aucune adresse IP enregistrée par le compteur, aucun profil visiteur. Les statistiques agrégées sont conservées 13 mois sur notre serveur. Seul le total des vues est conservé au-delà. Les vues ne représentent pas des visiteurs uniques.</p>' +
    '<button type="button" data-audience-toggle></button><p>Le choix de refus reste dans ce navigateur pour les trois vitrines. La mesure respecte « Ne pas me suivre » et Global Privacy Control. <a href="mailto:ovnis.app@gmail.com">Nous contacter</a></p></details>';
  host.append(box);
  const button = box.querySelector('[data-audience-toggle]');
  const count = box.querySelector('[data-count]');
  let totals;
  function paintCounter() {
    if (!totals) {
      count.textContent = tr('Vues indisponibles','Views unavailable');
      return;
    }
    const {views, since} = totals;
    count.textContent = new Intl.NumberFormat(tr('fr-FR','en-US')).format(views) +
      (views === 1 ? tr(' vue',' view') : tr(' vues',' views'));
    count.title = tr('Vues mesurées depuis le ' + since + '. Les consultations de test sont exclues.',
      'Views since ' + since + '. Test visits are excluded.');
  }
  let readId = 0;
  const refresh = () => {
    const id = ++readId;
    return fetch(endpoint + '/counter/' + key, {
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer'
  }).then(r => r.ok ? r.json() : Promise.reject()).then(data => {
    if (id !== readId || !Number.isSafeInteger(data.views) || data.views < 0) return;
    totals = data;
    paintCounter();
  }).catch(() => { /* Keep the last confirmed value. */ });
  };

  let token, viewPromise, visibleAt = 0, visibleMs = 0, seq = 0;
  const sent = new Set();
  let generation = 0;
  const post = async (event, sequence, epoch, eventCampaign = campaign) => {
    for (const delay of [0, 1000, 4000]) {
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      if (disabled || testing || epoch !== generation) return false;
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 8000);
      try {
        const response = await fetch(endpoint + '/collect', {
          signal: abort.signal, method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
          headers: {'Content-Type': 'text/plain'},
          body: JSON.stringify({page: key, event, token, source, campaign: eventCampaign, medium, seq: sequence})
        });
        if (response.ok) return true;
        if (response.status < 500 && response.status !== 408) break;
      } catch { /* Retry with the same document token and action sequence. */ }
      finally { clearTimeout(timer); }
    }
    return false;
  };
  function send(event, repeat = false, eventCampaign = campaign) {
    if (!viewPromise || disabled || (!repeat && sent.has(event))) return;
    if (!repeat) sent.add(event);
    const sequence = repeat ? ++seq : undefined;
    const epoch = generation;
    viewPromise.then(ok => ok && post(event, sequence, epoch, eventCampaign));
  }
  function start() {
    if (disabled || document.visibilityState !== 'visible') return;
    if (!visibleAt) visibleAt = performance.now();
    if (viewPromise || testing || !window.crypto?.getRandomValues) return;
    token ||= crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g,
      c => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
    const epoch = generation;
    viewPromise = post('view', undefined, epoch).then(ok => {
      if (epoch !== generation || disabled) return false;
      if (!ok) { viewPromise = null; sent.clear(); }
      refresh();
      return ok;
    });
  }
  addEventListener('online', () => { if (!disabled) { refresh(); start(); } });
  const audienceCopy = [
    [box.querySelector('summary'), 'Site analytics'],
    [box.querySelector('details p'), 'OVNIS.APP measures page views, reading time, traffic sources, campaigns, clicks to Google Play and contact clicks. On Game OverTime we also count button clicks by position and demo completions without collecting email addresses. For the Anatomias quiz, we only count result views and clicks to Google Play. The counter never receives your scores, answers or email contents. Links may pass the campaign name to Google Play.'],
    [box.querySelector('details p:nth-of-type(2)'), 'The counter uses no tracking cookies, stores no IP addresses and creates no visitor profiles. We keep aggregate statistics on our server for 13 months. After that, we only keep the total view count. Views can include repeat visits.'],
    [box.querySelector('details p:last-child').firstChild, 'Opting out applies to all three sites in this browser. We respect Do Not Track and Global Privacy Control. '],
    [box.querySelector('details a'), 'Contact us']
  ].map(([node, en]) => [node, node.textContent, en]);
  function paintAudience() {
    if (window.gameLanguage) {
      for (const [node, fr, en] of audienceCopy) node.textContent = tr(fr, en);
      paintCounter();
    }
    button.textContent = signal ? tr('Mesure désactivée par votre navigateur','Analytics disabled by your browser')
      : disabled ? tr('Autoriser la mesure d’audience','Allow analytics') : tr('Désactiver la mesure d’audience','Turn off analytics');
  }
  document.addEventListener('game-language', () => { updateLinks(); paintAudience(); });
  function applyChoice() {
    updateLinks();
    paintAudience();
    button.disabled = signal;
    box.querySelector('.audience-count').hidden = disabled;
    if (!disabled && !totals) refresh();
    if (disabled) { generation++; viewPromise = null; sent.clear(); visibleAt = 0; visibleMs = 0; }
    else start();
  }
  button.addEventListener('click', () => {
    if (signal) return;
    disabled = !disabled;
    try {
      if (disabled) localStorage.setItem(preference, '1');
      else localStorage.removeItem(preference);
      localChoice = false;
    } catch { localChoice = true; }
    applyChoice();
  });
  function syncChoice() {
    if (localChoice) return;
    try {
      const off = signal || localStorage.getItem(preference) === '1';
      if (off !== disabled) { disabled = off; applyChoice(); }
    } catch { /* Optional preference storage. */ }
  }
  addEventListener('storage', e => { if (!e.key || e.key === preference) syncChoice(); });
  addEventListener('pageshow', e => { if (e.persisted) { syncChoice(); if (!disabled) refresh(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { syncChoice(); start(); }
    else {
      if (visibleAt) visibleMs += performance.now() - visibleAt;
      visibleAt = 0;
      if (visibleMs >= 10000) send('engaged_10s');
    }
  });
  setInterval(() => {
    if (visibleAt && visibleMs + performance.now() - visibleAt >= 10000) send('engaged_10s');
  }, 2000);
  addEventListener('scroll', () => {
    const height = document.documentElement.scrollHeight;
    const ratio = (scrollY + innerHeight) / height;
    if (height > innerHeight * 1.2 && ratio >= 0.5) send('scroll_50');
    if (height > innerHeight * 1.2 && ratio >= 0.9) send('scroll_90');
  }, {passive: true});

  function record(event) {
    const link = event.target.closest('a[href]');
    if (!event.isTrusted || !link || box.contains(link)) return;
    if (link.hasAttribute('data-film')) send('video_open', true);
    if (link.dataset.store && (key === 'nintendo' || key === 'sega')) {
      send('cta_' + link.dataset.store, true);
    }
    // Opening the invitation dialog is not a request to prepare an email.
    if (event.defaultPrevented) return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    if (url.protocol === 'mailto:') {
      const invitation = key === 'sega' && (link.closest('#invitation,[data-request]') ||
        /^(Demande de test|Test request)/.test(url.searchParams.get('subject')));
      send(invitation ? 'email_prepare' : 'contact_click', true);
    } else if (url.origin === 'https://play.google.com') {
      if (url.pathname === '/store/apps/details') {
        send(link.dataset.store === 'quiz-result' ? 'quiz_store_click' : 'store_click', true);
      } else if (url.pathname.startsWith('/apps/testing/')) send('test_click', true);
    }
  }
  // Only the main film, not looping clips. A replay counts when it ends again.
  document.addEventListener('ended', event => {
    if (event.isTrusted && event.target.matches?.('.film-dialog #media-content video')) send('video_complete', true);
  }, true);
  if (key === 'sega') document.getElementById('alerte-form')?.addEventListener('submit', event => {
    if (event.isTrusted && !event.target.closest('dialog')) send('cta_android', true);
  });
  if (key === 'sega') document.addEventListener('got-alert-saved', () => send('alert_registered', true));
  document.addEventListener('click', record);
  document.addEventListener('auxclick', e => { if (e.button === 1) record(e); });
  window.ovnisAudience = Object.freeze({edition, challenge, tutorial(event, clip) {
    if ((event !== 'video_open' && event !== 'video_complete') ||
        !/^[ns]-(?:fr|en)-(?:import|commandes|sauvegardes|jaquettes|guide)$/.test(clip)) return;
    if (key !== (clip.startsWith('n-') ? 'nintendo' : 'sega')) return;
    send(event, true, 'ovnis-tuto-' + clip);
  }, quizResult() {
    if (key === 'anatomias') send('quiz_result', true);
  }});
  applyChoice();
})();
