/* OVNIS.APP — aggregate page metrics, separate first-party audience keys for all storefronts. */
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
  const channels = ['instagram','youtube','telegram','google','bing','facebook','android','ovnis-site','email'];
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
    : ['share','qr','referral','video','social','email'].includes(tag) ? tag : 'unknown';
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

  const gamePage = key === 'nintendo' || key === 'sega';
  const anatomy = key === 'anatomias';
  const storePage = gamePage || anatomy;
  const anatomyPlaces = new Set(['accueil','menu','application','brochure','atlas','mobile','quiz-result','quiz','organes','faq']);
  const box = document.createElement('div');
  box.className = 'audience';
  const disclosure = storePage ?
    '<p>Un navigateur compte une fois par édition sur la période, même en changeant de langue. Plusieurs appareils ou la suppression des données peuvent faire compter une personne plusieurs fois. Les refus et les blocages réduisent le total.</p>' +
    '<p>OVNIS.APP mesure les visites, la provenance, la lecture, les vidéos, les jeux, les débuts et bilans de quiz, les clics de contact et les clics vers Google Play. Une clé aléatoire par édition reste valable 90 jours dans ce navigateur. Son empreinte et les étapes par jour sont conservées jusqu’à 58 jours sur le serveur, avec 7 sauvegardes quotidiennes. Les rapports agrégés sont conservés 13 mois et le total des vues sans limite.</p>' +
    '<p>Le compteur ne conserve ni adresse IP, ni e-mail, ni score, ni réponse. Seuls des paramètres de campagne peuvent accompagner les liens vers Google Play. Le total public reste visible si tu refuses la mesure.</p>' :
    '<p>OVNIS.APP compte les pages vues, la lecture, les sources et campagnes, les clics vers Google Play et les clics de contact. Pour le quiz Anatomias, seuls l’affichage du bilan et les clics vers Play sont comptés. Ni scores, ni réponses, ni contenu des e-mails ne sont transmis au compteur. Les liens peuvent transmettre le nom de la campagne à Google Play.</p>' +
    '<p>Aucun cookie de suivi, aucune adresse IP enregistrée par le compteur, aucun profil visiteur. Les statistiques agrégées sont conservées 13 mois sur notre serveur. Seul le total des vues est conservé au-delà. Les vues ne représentent pas des visiteurs uniques.</p>';
  box.innerHTML = (storePage ?
    '<div class="reach" aria-live="polite"><div><strong data-total>—</strong><span data-people>Visiteurs uniques</span><small data-period></small></div>' +
    '<div><strong data-today>—</strong><span data-day-label>Aujourd’hui</span></div></div>' +
    '<div class="reach-status" role="status"><span data-state></span> <button type="button" data-retry hidden>Réessayer</button></div>' : '') +
    (storePage ? '<details><summary>Mesure d’audience</summary>' : '') +
    '<p class="audience-count"><span data-count>Vues indisponibles</span></p>' +
    (storePage ? '' : '<details><summary>Mesure d’audience</summary>') + disclosure +
    '<button type="button" data-audience-toggle></button><p>Le choix de refus reste dans ce navigateur pour les trois vitrines. La mesure respecte « Ne pas me suivre » et Global Privacy Control. <a href="mailto:ovnis.app@gmail.com">Nous contacter</a></p></details>';
  host.append(box);
  const el = selector => box.querySelector(selector);
  const button = el('[data-audience-toggle]');
  const count = el('[data-count]');
  const validNumber = n => Number.isSafeInteger(n) && n >= 0;
  let totals, unavailable = false;
  function paintCounter() {
    const locale = tr('fr-FR','en-US');
    const format = n => new Intl.NumberFormat(locale).format(n);
    const date = s => new Intl.DateTimeFormat(locale, {day:'numeric', month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s));
    if (storePage) {
      const known = validNumber(totals?.unique_visitors) && validNumber(totals?.today) &&
        Number.isFinite(Date.parse(totals?.unique_from)) && Number.isFinite(Date.parse(totals?.through));
      const n = totals?.unique_visitors;
      el('[data-total]').textContent = known ? format(n) : '—';
      el('[data-today]').textContent = known ? format(totals.today) : '—';
      el('[data-people]').textContent = n === 1 ? tr('Visiteur unique','Unique visitor') : tr('Visiteurs uniques','Unique visitors');
      el('[data-day-label]').textContent = tr('Aujourd’hui','Today');
      el('[data-period]').textContent = !known ? '' :
        Date.parse(totals.through) - Date.parse(totals.unique_from) < 27 * 86400000
          ? tr('Depuis le ','Since ') + date(totals.unique_from) : tr('28 derniers jours','Last 28 days');
      el('[data-state]').textContent = known ? '' : unavailable || totals ?
        tr('Compteur indisponible.','Counter unavailable.') : tr('Chargement…','Loading…');
      el('[data-retry]').textContent = tr('Réessayer','Retry');
      el('[data-retry]').hidden = known || (!unavailable && !totals);
    }
    if (!totals) {
      count.textContent = tr('Vues indisponibles','Views unavailable');
      return;
    }
    const {views, since} = totals;
    count.textContent = format(views) + (views === 1 ? tr(' vue',' view') : tr(' vues',' views')) +
      (storePage && Number.isFinite(Date.parse(since)) ? tr(' depuis le ',' since ') + date(since) : '');
    count.title = tr('Vues mesurées depuis le ' + since + '. Les consultations de test sont exclues.',
      'Views since ' + since + '. Test visits are excluded.');
  }
  let readId = 0, lastRead = 0;
  async function refresh() {
    const id = ++readId;
    lastRead = Date.now();
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 8000);
    try {
      const response = await fetch(endpoint + '/counter/' + key, {
        credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: abort.signal
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (id !== readId) return;
      if (!validNumber(data.views)) throw Error();
      totals = data;
      unavailable = false;
    } catch { if (id === readId) unavailable = true; }
    finally { clearTimeout(timer); if (id === readId) paintCounter(); }
  }
  el('[data-retry]')?.addEventListener('click', refresh);
  // A visitor can spend several minutes playing before reaching the footer.
  if (storePage && window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && Date.now() - lastRead >= 60000) refresh();
    }).observe(box);
  }
  const uuid = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g,
    c => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
  const visitorKey = page => 'ovnis.reach.' + page;
  const lifespan = 90 * 86400000;
  async function browserKey(epoch) {
    if (!storePage || testing || disabled) return;
    const name = visitorKey(key);
    const read = () => {
      if (disabled || epoch !== generation || localStorage.getItem(preference) === '1') return;
      const now = Date.now();
      let saved;
      try { saved = JSON.parse(localStorage.getItem(name)); } catch {}
      if (saved && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(saved.id) &&
          Number.isSafeInteger(saved.until) && saved.until > now && saved.until <= now + lifespan) return saved.id;
      const id = uuid();
      const value = JSON.stringify({id, until: now + lifespan});
      localStorage.setItem(name, value);
      return localStorage.getItem(name) === value ? id : undefined;
    };
    try {
      return navigator.locks?.request ? await navigator.locks.request(name, read) : read();
    } catch { return undefined; } // Never invent a fresh visitor on every page if storage fails.
  }
  function forgetVisitors() {
    for (const page of ['nintendo','sega','anatomias']) {
      try { localStorage.removeItem(visitorKey(page)); } catch {}
    }
  }

  let token, viewPromise, visibleAt = 0, visibleMs = 0, seq = 0;
  const sent = new Set(), reached = new Set();
  let generation = 0;
  // OVNIS CTA v1: only the hero button's text changes. A sample is scoped to
  // this document, independent of both the audience token and the browser key.
  let offerTest, offerStarted = false;
  function endOffer() {
    const t = offerTest;
    if (!t) return;
    offerTest = null;
    t.stop.abort();
    if (t.text.data === t.alternative) t.text.data = t.original;
  }
  async function beginOffer(epoch, lang, counted) {
    if (offerStarted || !gamePage || testing || disabled || paid || source === 'internal' ||
        /^(internal|test|qa|google[-_]?ads|youtube[-_]?ads|adwords)$/i.test(sourceTag) ||
        /^(test|qa|internal)$/i.test(tag) ||
        /(^|-)(ads|test|qa|internal)(-|$)/i.test(params.get('utm_campaign') || '') ||
        location.hash || params.has('console')) return;
    const link = document.querySelector('.hero-actions a[data-store="accueil"]');
    const text = link && [...link.childNodes].find(n => n.nodeType === 3 && n.data.trim());
    const product = key === 'nintendo' ? 'app.cartouche.player' : 'app.gameovertime.sega';
    if (!text || text.data.trim() !== (lang === 'en' ? 'Get it on Google Play' : 'Voir sur Google Play') ||
        new URL(link.href).searchParams.get('id') !== product) return;
    offerStarted = true;
    const url = endpoint + '/flux-test-v1';
    const options = {credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', redirect:'error'};
    const stop = new AbortController();
    const t = offerTest = {
      stop, text, original:text.data, alternative:lang === 'en' ? 'Price on Google Play' : 'Prix sur Google Play'
    };
    const valid = () => offerTest === t && epoch === generation && !disabled && !testing;
    // Keep A if the user has interacted before the decision. Never block a link.
    const cancel = () => { if (valid()) endOffer(); };
    for (const name of ['pointerdown','keydown','focusin'])
      document.addEventListener(name, cancel, {capture:true, passive:true, signal:stop.signal});
    const timeout = setTimeout(cancel, 2000);
    let status;
    try {
      const res = await fetch(url, {...options, signal:stop.signal});
      if (res.ok) status = (await res.json())[key + '-' + lang];
    } catch { /* Leave the native page unchanged. */ }
    finally { clearTimeout(timeout); stop.abort(); }
    if (!valid()) return;
    if (!['a','b','test'].includes(status) || document.visibilityState !== 'visible' ||
        document.documentElement.lang !== lang || text.data !== t.original ||
        link.matches(':hover, :focus-within')) return endOffer();
    const bytes = crypto.getRandomValues(new Uint8Array(17));
    const arm = status === 'test' ? (bytes[16] < 128 ? 'a' : 'b') : status;
    if (arm === 'b') text.data = t.alternative;
    if (status !== 'test') return;
    const sample = Array.from(bytes.subarray(0,16), b => b.toString(16).padStart(2,'0')).join('');
    const channel = source === 'youtube' || source === 'direct' ? source :
      source === 'google' || source === 'bing' ? 'search' : 'other';
    const sent = new Set();
    function sendOnce(event) {
      if (!valid() || sent.has(event)) return;
      sent.add(event);
      counted.then(ok => {
        if (!ok || !valid()) return;
        return fetch(url, {...options, method:'POST', keepalive:true,
          headers:{'Content-Type':'text/plain'},
          body:JSON.stringify({page:key, lang, arm, event, channel, sample})});
      }).catch(() => {});
    }
    sendOnce('view');
    t.click = el => {
      if (new URL(el.href).searchParams.get('id') !== product) return;
      sendOnce('play');
      if (el === link) sendOnce('hero');
    };
  }
  document.addEventListener('game-language', endOffer);

  const post = async (event, sequence, epoch, eventCampaign = campaign, extra = {}) => {
    for (const delay of [0, 1000, 4000]) {
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      if (disabled || testing || epoch !== generation) return false;
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 8000);
      try {
        const response = await fetch(endpoint + '/collect', {
          signal: abort.signal, method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
          headers: {'Content-Type': 'text/plain'},
          body: JSON.stringify({page: key, event, token, source, campaign: eventCampaign, medium, seq: sequence, ...extra})
        });
        if (response.ok) return true;
        if (response.status < 500 && response.status !== 408) break;
      } catch { /* Retry with the same document token and action sequence. */ }
      finally { clearTimeout(timer); }
    }
    return false;
  };
  function send(event, repeat = false, eventCampaign = campaign, placement) {
    if (!viewPromise || disabled || (!repeat && sent.has(event))) return;
    if (!repeat) sent.add(event);
    const sequence = repeat ? ++seq : undefined;
    const epoch = generation;
    if (storePage && ['game_start','retro_start','game_result','retro_result','video_open','video_complete','engaged_10s','quiz_start','quiz_result'].includes(event)) reached.add(event);
    const context = storePage && (event === 'store_click' || event === 'quiz_store_click') ? {after: [...reached]} : {};
    if (anatomy && anatomyPlaces.has(placement)) context.placement = placement;
    viewPromise.then(ok => ok && post(event, sequence, epoch, eventCampaign, context));
  }
  function start() {
    if (disabled || document.visibilityState !== 'visible') return;
    if (!visibleAt) visibleAt = performance.now();
    if (viewPromise || testing || !window.crypto?.getRandomValues) return;
    token ||= uuid();
    const epoch = generation;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    viewPromise = browserKey(epoch).then(visitor =>
      post('view', undefined, epoch, campaign, storePage ? {visitor, lang} : {})
    ).then(ok => {
      if (epoch !== generation || disabled) return false;
      if (!ok) { viewPromise = null; sent.clear(); }
      refresh();
      return ok;
    });
    beginOffer(epoch, lang, viewPromise).catch(endOffer);
  }
  addEventListener('online', () => { if (storePage || !disabled) refresh(); start(); });
  const audienceCopy = [
    [el('summary'), 'Site analytics'],
    ...(storePage ? [
      [el('details p:nth-of-type(2)'), 'A browser counts once per edition over the period, even when switching languages. Using multiple devices or clearing data can count someone more than once. Opt-outs and blocking reduce this count.'],
      [el('details p:nth-of-type(3)'), 'OVNIS.APP measures visits, sources, reading, videos, games, quizzes and Google Play clicks. A separate random key for each edition is valid for 90 days in your browser. The server keeps a digest and daily activity flags for up to 58 days, with 7 daily backups. Aggregate reports are kept for 13 months and total views indefinitely.'],
      [el('details p:nth-of-type(4)'), 'The counter stores no IP addresses, emails, scores or answers. Links to Google Play may carry campaign tags. The public total stays visible if you opt out.']
    ] : [
      [el('details p'), 'OVNIS.APP measures page views, reading time, traffic sources, campaigns, clicks to Google Play and contact clicks. For the Anatomias quiz, we only count result views and clicks to Google Play. The counter never receives your scores, answers or email contents. Links may pass the campaign name to Google Play.'],
      [el('details p:nth-of-type(2)'), 'The counter uses no tracking cookies, stores no IP addresses and creates no visitor profiles. We keep aggregate statistics on our server for 13 months. After that, we only keep the total view count. Views can include repeat visits.']
    ]),
    [box.querySelector('details p:last-child').firstChild, 'Opting out applies to all three sites in this browser. We respect Do Not Track and Global Privacy Control. '],
    [box.querySelector('details a'), 'Contact us']
  ].map(([node, en]) => [node, node.textContent, en]);
  function paintAudience() {
    if (window.gameLanguage) {
      for (const [node, fr, en] of audienceCopy) node.textContent = tr(fr, en);
    }
    paintCounter();
    button.textContent = signal ? tr('Mesure désactivée par votre navigateur','Analytics disabled by your browser')
      : disabled ? tr('Autoriser la mesure d’audience','Allow analytics') : tr('Désactiver la mesure d’audience','Turn off analytics');
  }
  document.addEventListener('game-language', () => { updateLinks(); paintAudience(); });
  function applyChoice() {
    updateLinks();
    paintAudience();
    button.disabled = signal;
    if (!storePage) el('.audience-count').hidden = disabled;
    if ((storePage || !disabled) && !totals) refresh();
    if (disabled) {
      endOffer();
      generation++; viewPromise = null; sent.clear(); reached.clear(); visibleAt = 0; visibleMs = 0;
      if (!signal) forgetVisitors();
    }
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
  addEventListener('pageshow', e => { if (e.persisted) { syncChoice(); if (storePage || !disabled) refresh(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncChoice();
      if (storePage && Date.now() - lastRead >= 60000) refresh();
      start();
    }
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
        send(link.dataset.store === 'quiz-result' ? 'quiz_store_click' : 'store_click', true, campaign, link.dataset.store);
        if (link.dataset.store !== 'quiz-result' && offerTest) {
          if (offerTest.click) offerTest.click(link);
          else if (!offerTest.stop.signal.aborted) endOffer();
        }
      } else if (url.pathname.startsWith('/apps/testing/')) send('test_click', true);
    }
  }
  // Only the main film, not looping clips. A replay counts when it ends again.
  document.addEventListener('ended', event => {
    if (event.isTrusted && event.target.matches?.('.film-dialog #media-content video')) send('video_complete', true);
  }, true);
  document.addEventListener('click', record);
  document.addEventListener('auxclick', e => { if (e.button === 1) record(e); });
  window.ovnisAudience = Object.freeze({edition, challenge, arcade(stage) {
    if (gamePage && ['game_start', 'game_result', 'retro_start', 'retro_result'].includes(stage)) send(stage);
  }, tutorial(event, clip) {
    if ((event !== 'video_open' && event !== 'video_complete') ||
        !/^[ns]-(?:fr|en)-(?:import|commandes|sauvegardes|jaquettes|guide)$/.test(clip)) return;
    if (key !== (clip.startsWith('n-') ? 'nintendo' : 'sega')) return;
    send(event, true, 'ovnis-tuto-' + clip);
  }, lessonVideo(stage) {
    if (anatomy && (stage === 'video_open' || stage === 'video_complete')) send(stage, true);
  }, quizStart() {
    if (anatomy) send('quiz_start', true);
  }, quizResult() {
    if (key === 'anatomias') send('quiz_result', true);
  }});
  applyChoice();
})();
