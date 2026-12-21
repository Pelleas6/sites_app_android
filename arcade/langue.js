/* FR / EN for both Game OverTime editions. No geolocation or translation service. */
(() => {
  'use strict';
  const root = document.documentElement;
  const catalog = window.gameOverTimeEnglish;
  if (!catalog) return;
  const setting = 'ovnis.gameOverTime.language';
  const valid = value => value === 'fr' || value === 'en';
  const forced = () => new URL(location.href).searchParams.get('lang')?.toLowerCase();
  function initialLanguage() {
    const link = forced();
    if (valid(link)) return link;
    try {
      const preference = localStorage.getItem(setting);
      if (valid(preference)) return preference;
    } catch { /* The URL still works when storage is disabled. */ }
    const primary = navigator.languages?.[0] || navigator.language || 'en';
    return /^fr(?:[-_]|$)/i.test(primary) ? 'fr' : 'en';
  }

  // Keep the original text nodes, links and form elements when switching.
  const bindings = [];
  function bind(value, write) {
    if (!value) return;
    const trimmed = value.trim();
    const key = trimmed.replace(/\s+/g,' ');
    if (!Object.prototype.hasOwnProperty.call(catalog, key)) return;
    const translated = value.replace(trimmed, () => catalog[key]);
    bindings.push(en => write(en ? translated : value));
  }
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.closest('script,style,noscript,svg,[data-languages]')) {
      bind(node.data, v => { node.data = v; });
    }
  }
  for (const attr of ['aria-label','aria-description','title','alt','placeholder','data-lightbox',
    'data-label','data-tactile','data-art-alt','content','aria-valuetext']) {
    document.querySelectorAll('[' + attr + ']').forEach(element => {
      bind(element.getAttribute(attr), v => element.setAttribute(attr, v));
    });
  }
  for (const el of document.querySelectorAll('[data-href-en]')) {
    const fr = el.getAttribute('href');
    bindings.push(en => el.setAttribute('href', en ? el.dataset.hrefEn : fr));
  }
  const buttons = document.querySelectorAll('[data-language]');
  const group = document.querySelector('[data-languages]');
  const locale = document.querySelector('meta[property="og:locale"]');
  const text = (fr, en) => root.lang === 'en' ? en : fr;
  const edition = url => {
    const lang = forced();
    if (valid(lang)) url.searchParams.set('lang', lang);
    return url;
  };
  window.gameLanguage = Object.freeze({text, edition});

  function apply(lang) {
    root.lang = lang;
    for (const write of bindings) write(lang === 'en');
    if (locale) locale.content = text('fr_FR','en_US');
    group.setAttribute('aria-label', text('Langue du site','Website language'));
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    }
    updateEditionLinks();
    if (new URL(location.href).searchParams.get('audience_test') === '1') {
      for (const a of document.querySelectorAll('a[href*="/test-manette/"]')) {
        const u = new URL(a.href);
        u.searchParams.set('audience_test','1');
        a.href = u.href;
      }
    }
    group.hidden = false;
    document.dispatchEvent(new Event('game-language'));
  }
  function updateEditionLinks() {
    for (const a of document.querySelectorAll('a[href]')) {
      const url = new URL(a.href);
      if (url.origin === location.origin && url.pathname !== location.pathname &&
        /\/game-overtime(?:-siga)?\/(?:index\.html|credits\.html)?$/.test(url.pathname)) {
        a.href = edition(url).href;
      }
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const lang = button.dataset.language;
      if (!valid(lang)) return;
      try { localStorage.setItem(setting, lang); } catch { /* Preference stays in this link. */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try { history.replaceState(history.state, '', url.href); } catch { /* Local file preview. */ }
      if (root.lang === lang) {
        updateEditionLinks();
    if (new URL(location.href).searchParams.get('audience_test') === '1') {
      for (const a of document.querySelectorAll('a[href*="/test-manette/"]')) {
        const u = new URL(a.href);
        u.searchParams.set('audience_test','1');
        a.href = u.href;
      }
    }
        return;
      }
      // Anchor the section currently being read, including when its height changes.
      const header = document.querySelector('.site-header');
      const top = header?.getBoundingClientRect().bottom || 0;
      const anchor = [...document.querySelectorAll('main>section,footer')].find(el => {
        const r = el.getBoundingClientRect();
        return r.top <= top + 8 && r.bottom > top;
      });
      const y = anchor?.getBoundingClientRect().top;
      apply(lang);
      if (anchor && scrollY > 0) window.scrollBy({top:anchor.getBoundingClientRect().top - y, behavior:'instant'});
    });
  }
  apply(initialLanguage());
  root.classList.remove('language-pending');
})();
