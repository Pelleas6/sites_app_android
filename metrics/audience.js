/* OVNIS.APP — anonymous, aggregate audience measurement. No visitor identifier. */
(() => {
  'use strict';
  const endpoint = 'https://metrics.srv1768682.hstgr.cloud';
  const page = location.pathname.replace(/index\.html$/, '');
  const labels = {
    '/sites_app_android/game-overtime/': 'nintendo',
    '/sites_app_android/game-overtime-siga/': 'sega',
    '/sites_app_android/game-overtime-siga/credits.html': 'sega-credits'
  };
  const key = labels[page];
  if (!key) return;
  const host = document.querySelector('footer .wrap') || document.querySelector('main');
  if (!host) return;
  const box = document.createElement('div');
  box.className = 'audience';
  box.innerHTML = '<p class="audience-count"><span aria-hidden="true">◉</span> <span data-count>Vues : —</span></p>' +
    '<details><summary>Mesure d’audience</summary><p>OVNIS.APP mesure les vues de cette page, les sources de trafic (catégories et campagnes OVNIS), les clics vers Google Play et la lecture de la page. Aucun cookie de suivi, aucune adresse IP enregistrée, aucun profil visiteur. Les statistiques agrégées sont conservées 13 mois sur notre serveur ; seul le total des vues est conservé au-delà. Les vues ne représentent pas des visiteurs uniques. Le suivi respecte les signaux « Ne pas me suivre » et Global Privacy Control.</p><button type="button" data-audience-toggle></button><p>Seule votre préférence de refus est enregistrée dans ce navigateur. <a href="mailto:ovnis.app@gmail.com">Nous contacter</a></p></details>';
  host.append(box);
  let disabled = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  try { disabled = disabled || localStorage.getItem('ovnisAudienceOff') === '1'; } catch (_) { /* Optional preference storage. */ }
  const privacySignal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const button = box.querySelector('[data-audience-toggle]');
  const updateButton = () => {
    button.textContent = privacySignal ? 'Mesure désactivée par votre navigateur' : disabled ? 'Autoriser la mesure d’audience' : 'Désactiver la mesure d’audience';
    button.disabled = privacySignal;
  };
  updateButton();
  button.addEventListener('click', () => {
    disabled = !disabled;
    try { if (disabled) localStorage.setItem('ovnisAudienceOff', '1'); else localStorage.removeItem('ovnisAudienceOff'); } catch (_) { /* Still applies to this page. */ }
    updateButton();
    if (!disabled) start();
  });
  const refresh = () => fetch(endpoint + '/counter/' + key, {credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(6000)})
    .then(r => { if (!r.ok) throw new Error('Counter unavailable'); return r.json(); })
    .then(data => {
      const count = box.querySelector('[data-count]');
      count.textContent = new Intl.NumberFormat('fr-FR').format(data.views) + (data.views === 1 ? ' vue' : ' vues');
      count.title = 'Vues mesurées de cette page depuis le ' + data.since + '. Les consultations de test sont exclues.';
    }).catch(() => { box.querySelector('[data-count]').textContent = 'Vues : indisponible'; });
  // This parameter bypasses collection for automated QA; it never creates production views.
  const testing = new URLSearchParams(location.search).get('audience_test') === '1' || location.hostname !== 'pelleas6.github.io';
  let started = false, token, visibleAt = 0, visibleMs = 0, viewPromise;
  const sent = new Set();
  const params = new URLSearchParams(location.search);
  let source = (params.get('utm_source') || '').toLowerCase().trim();
  if (['googleads', 'google_ads', 'google-ads', 'adwords'].includes(source)) source = 'google';
  if (['youtubeads', 'youtube_ads', 'youtube-ads'].includes(source)) source = 'youtube';
  if (!['instagram', 'youtube', 'telegram', 'google', 'bing', 'facebook'].includes(source)) {
    let ref = ''; try { ref = new URL(document.referrer).hostname; } catch (_) {}
    source = /(^|\.)instagram\.com$/.test(ref) ? 'instagram' : /(^|\.)(youtube\.com|youtu\.be)$/.test(ref) ? 'youtube' : /(^|\.)google\.[a-z.]+$/.test(ref) ? 'google' : /(^|\.)bing\.com$/.test(ref) ? 'bing' : ref === location.hostname ? 'internal' : ref ? 'other' : 'direct';
  }
  const campaign = /^ovnis-[a-z0-9-]{1,40}$/.test(params.get('utm_campaign') || '') ? params.get('utm_campaign') : '';
  // Send only a category. Click identifiers and arbitrary medium values stay in the browser.
  const mediumTag = (params.get('utm_medium') || '').toLowerCase().trim();
  const googleAd = ['gclid', 'gbraid', 'wbraid'].some(name => Boolean(params.get(name)));
  const paidTag = /^(cpc|ppc|cpm|cpv|paid|display|paid[-_ ]?(search|social|video|display)|sponsored)$/.test(mediumTag);
  const organicTag = /^(organic|organic[-_ ]?(search|social|video))$/.test(mediumTag);
  const medium = googleAd || paidTag ? 'paid' : organicTag ? 'organic' : 'unknown';
  if (googleAd && !params.get('utm_source') && ['direct', 'internal', 'other'].includes(source)) source = 'google';
  // Only pass campaign categories to Google Play. Keep identifiers and other query values local.
  if (!disabled) {
    for (const link of document.querySelectorAll('a[data-play-store]')) {
      const url = new URL(link.href);
      const tags = new URLSearchParams();
      const channel = ['instagram', 'youtube', 'telegram', 'google', 'bing', 'facebook'].includes(source) ? source : 'ovnis-site';
      tags.set('utm_source', channel);
      tags.set('utm_campaign', campaign || url.searchParams.get('utm_campaign'));
      if (medium !== 'unknown') tags.set('utm_medium', medium);
      for (const [name, value] of tags) url.searchParams.set(name, value);
      url.searchParams.set('referrer', tags.toString());
      link.href = url.href;
    }
  }
  const post = event => fetch(endpoint + '/collect', {
    method: 'POST', credentials: 'omit', keepalive: true,
    headers: {'Content-Type': 'text/plain'},
    body: JSON.stringify({page: key, event, token, source, campaign, medium})
  });
  const send = event => {
    if (!started || disabled || sent.has(event)) return;
    sent.add(event);
    viewPromise.then(() => post(event)).catch(() => {});
  };
  function start() {
    if (started || disabled || testing || document.visibilityState !== 'visible') return;
    started = true;
    token = crypto.randomUUID(); // Lives in memory for this document only, never reused across pages.
    visibleAt = performance.now();
    viewPromise = post('view').then(r => { if (!r.ok) throw new Error('Collection unavailable'); });
    viewPromise.then(refresh).catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { start(); visibleAt = performance.now(); }
    else { if (visibleAt) visibleMs += performance.now() - visibleAt; visibleAt = 0; if (visibleMs >= 10000) send('engaged_10s'); }
  });
  setInterval(() => { if (!disabled && visibleAt && visibleMs + performance.now() - visibleAt >= 10000) send('engaged_10s'); }, 2000);
  addEventListener('scroll', () => {
    const height = document.documentElement.scrollHeight;
    const ratio = (scrollY + innerHeight) / height;
    if (height > innerHeight * 1.2 && ratio >= 0.5) send('scroll_50');
    if (height > innerHeight * 1.2 && ratio >= 0.9) send('scroll_90');
  }, {passive: true});
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    let url; try { url = new URL(a.href); } catch (_) { return; }
    if (url.hostname === 'play.google.com') send('google_play_click');
    if (a.hasAttribute('data-film')) send('video_open');
  });
  refresh(); start();
})();
