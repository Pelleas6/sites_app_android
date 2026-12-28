(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const source = window.ANATOMIAS_PAGES;
  const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
  const reader = byId('lecteur-brochure');
  const viewport = byId('lecture-viewport');
  const paper = byId('lecture-papier');
  const picture = byId('lecture-image');
  const zones = byId('lecture-zones');
  const accessible = byId('lecture-accessible');
  const textButton = byId('lecture-texte');
  const zoomButton = byId('lecture-zoom');
  const previous = byId('lecture-precedente');
  const next = byId('lecture-suivante');
  const intro = byId('lecture-sommaire');
  const download = byId('ouvrir-demande');
  const fromReader = byId('lecteur-demande');
  const panel = byId('demande-pdf');
  let current = 1;

  // This page and its brochure are in French. Only the Play destination
  // follows an explicit language or the public language of a video campaign.
  const incoming = new URLSearchParams(location.search);
  const campaign = incoming.get('utm_campaign') || '';
  const locale = value => /^(fr|es|en)(?:[-_](?:[a-z]{2}|419))?$/i.exec(value || '')?.[1].toLowerCase();
  const playLanguage = locale(incoming.get('hl')) || locale(incoming.get('lang')) ||
    /^ovnis-anatomias-yt-(fr|es|en)-[a-z0-9-]{1,23}-(?:desc|com)$/.exec(campaign)?.[1] || 'fr';
  const plainStore = new URL('https://play.google.com/store/apps/details?id=fr.pelleas.anatomias');
  plainStore.searchParams.set('hl', playLanguage);
  const matchesStore = url => url.origin === plainStore.origin && url.pathname === plainStore.pathname &&
    url.searchParams.get('id') === 'fr.pelleas.anatomias';
  const preview = incoming.has('apercu') || incoming.get('audience_test') === '1' || location.hash.startsWith('#retrait=');
  for (const link of document.querySelectorAll('a[data-store][href]')) {
    const url = new URL(link.href);
    if (!matchesStore(url)) continue;
    url.searchParams.set('hl', playLanguage);
    link.href = preview ? plainStore.href : url.href;
  }

  function brochureStore() {
    // Borrow only the live, preference-filtered tags. The PDF has static
    // referrers which must never be copied into an opted-out reader.
    const live = document.querySelector('#application a[data-store="application"]');
    if (preview || !live || !window.ovnisAudience) return plainStore.href;
    const url = new URL(live.href);
    if (!matchesStore(url) || !url.searchParams.has('referrer')) return plainStore.href;
    const target = new URL(plainStore.href);
    const tags = new URLSearchParams();
    for (const name of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const value = url.searchParams.get(name);
      if (value) tags.set(name, value);
    }
    // Never rename the actual incoming campaign, even if its name looks local.
    if (!/^ovnis-[a-z0-9-]{1,40}$/.test(campaign) &&
        tags.get('utm_campaign') === 'ovnis-anatomias-vitrine-application') {
      tags.set('utm_campaign', 'ovnis-anatomias-vitrine-brochure');
    }
    tags.forEach((value, name) => target.searchParams.set(name, value));
    if (tags.toString()) target.searchParams.set('referrer', tags.toString());
    return target.href;
  }

  // Share the public reading page. No personal information or campaign parameters.
  const share = byId('copy-brochure');
  const address = byId('brochure-address');
  const copyLabel = share.querySelector('span');
  const original = copyLabel.textContent;
  let reset;
  share.hidden = false;
  share.addEventListener('click', async () => {
    const link = new URL('#brochure', canonical).href;
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(link);
      address.hidden = true;
      copyLabel.textContent = 'Lien copié';
    } catch {
      address.value = link;
      address.hidden = false;
      address.focus();
      address.select();
      copyLabel.textContent = 'Sélectionne le lien ci-dessous pour le copier';
    }
    reset = setTimeout(() => { copyLabel.textContent = original; }, 3500);
  });

  // Only the separate request handler can enable downloading. Reading never needs a form.
  function showForm(open) {
    if (open && download.hidden) return;
    panel.hidden = !open;
    download.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.scrollIntoView({block:'center'});
      byId('email-pdf').focus({preventScroll:true});
    } else {
      download.focus();
    }
  }
  download.addEventListener('click', () => showForm(panel.hidden));
  byId('fermer-demande').addEventListener('click', () => showForm(false));
  fromReader.addEventListener('click', () => {
    if (download.hidden) return;
    reader.close();
    showForm(true);
  });

  function zoom(active) {
    viewport.classList.toggle('zoomed', active);
    zoomButton.setAttribute('aria-pressed', String(active));
    zoomButton.title = active ? 'Afficher toute la page' : 'Agrandir la page';
    zoomButton.setAttribute('aria-label', zoomButton.title);
    viewport.scrollTop = viewport.scrollLeft = 0;
  }
  function textMode(active) {
    zoom(false);
    paper.hidden = active;
    accessible.hidden = !active;
    textButton.setAttribute('aria-pressed', String(active));
    textButton.title = active ? 'Revenir aux images' : 'Lire en mode texte';
    textButton.setAttribute('aria-label', textButton.title);
    zoomButton.disabled = active;
    viewport.scrollTop = viewport.scrollLeft = 0;
  }

  // Native controls mirror the actual page links in both image and text views.
  function makeLink(link, overlay) {
    const internal = Number.isInteger(link.target);
    const el = document.createElement(internal ? 'button' : 'a');
    el.setAttribute('aria-label', link.label);
    if (internal) {
      el.type = 'button';
      el.dataset.page = String(link.target);
      el.addEventListener('click', () => display(link.target, true));
    } else {
      const url = new URL(link.target);
      if (url.protocol !== 'https:') return null;
      if (url.origin === canonical.origin && url.pathname === canonical.pathname && url.hash === '#quiz') {
        el.href = '#quiz';
        el.addEventListener('click', () => reader.close());
      } else {
        if (url.hostname === 'play.google.com') {
          if (!matchesStore(url)) return null;
          el.dataset.store = 'brochure';
          el.referrerPolicy = 'no-referrer';
          el.href = brochureStore();
        } else {
          el.href = url.href;
        }
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
    }
    if (overlay) {
      el.style.left = link.x / 10 + '%';
      el.style.top = link.y / 10 + '%';
      el.style.width = link.w / 10 + '%';
      el.style.height = link.h / 10 + '%';
    } else {
      el.textContent = link.label;
    }
    return el;
  }

  function display(page, focus = false) {
    if (page < 1 || page > source.length) return;
    current = page;
    const entry = source[page - 1];
    zoom(false);
    reader.dataset.page = String(page);
    byId('lecture-page').textContent = page + ' / ' + source.length;
    previous.disabled = page === 1;
    next.disabled = page === source.length;
    intro.disabled = page === 1;
    picture.alt = entry.text;
    picture.src = 'brochure/page-' + page + '.webp?v=1';
    zones.replaceChildren(...entry.links.map(link => makeLink(link, true)).filter(Boolean));
    byId('lecture-contenu').textContent = entry.text;
    byId('lecture-liens').replaceChildren(...entry.links.map(link => makeLink(link, false)).filter(Boolean));
    if (focus || document.activeElement?.disabled) viewport.focus({preventScroll:true});
  }
  picture.addEventListener('error', () => textMode(true));
  document.querySelectorAll('[data-read-brochure]').forEach(open => {
    open.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (!Array.isArray(source) || source.length === 0) {
        const error = byId('reader-error');
        error.hidden = false;
        error.textContent = 'La brochure ne s’est pas chargée. Recharge la page pour réessayer.';
        return;
      }
      event.preventDefault();
      fromReader.hidden = download.hidden;
      textMode(false);
      display(1);
      reader.showModal();
    });
  });
  previous.addEventListener('click', () => display(current - 1));
  next.addEventListener('click', () => display(current + 1));
  intro.addEventListener('click', () => display(1));
  textButton.addEventListener('click', () => textMode(!paper.hidden));
  zoomButton.addEventListener('click', () => zoom(!viewport.classList.contains('zoomed')));
  reader.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === '+' || event.key === '=' || event.key === '-' || event.key === '0') {
      if (!paper.hidden) zoom(event.key === '+' || event.key === '=');
      return;
    }
    if (viewport.classList.contains('zoomed')) return;
    const page = {ArrowLeft:current - 1, ArrowRight:current + 1, Home:1, End:source.length}[event.key];
    if (typeof page === 'number') {
      event.preventDefault();
      display(page, true);
    }
  });

  let origin;
  viewport.addEventListener('touchstart', event => {
    origin = !paper.hidden && !viewport.classList.contains('zoomed') && event.touches.length === 1
      ? event.touches[0] : null;
  }, {passive:true});
  viewport.addEventListener('touchcancel', () => { origin = null; });
  viewport.addEventListener('touchend', event => {
    if (!origin || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    origin = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) display(current + (dx < 0 ? 1 : -1));
  }, {passive:true});
})();
