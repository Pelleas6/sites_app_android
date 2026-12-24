/* FR / EN for both Game OverTime editions. No geolocation or translation service. */
(() => {
  'use strict';
  const root = document.documentElement;
  const catalog = window.gameOverTimeEnglish;
  if (!catalog) return;
  const landing = !!root.dataset.product;
  // Both entry files use the same text-node dictionary. Restore FR metadata before binding.
  if (landing) for (const el of document.querySelectorAll('head [data-fr]')) {
    if (el.tagName === 'TITLE') el.textContent = el.dataset.fr;
    else el.content = el.dataset.fr;
  }
  const setting = 'ovnis.gameOverTime.language';
  const valid = value => value === 'fr' || value === 'en';
  const forced = () => new URL(location.href).searchParams.get('lang')?.toLowerCase();
  function initialLanguage() {
    const link = forced();
    if (valid(link)) return link;
    if (landing) return location.pathname.endsWith('/en.html') ? 'en' : 'fr';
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
      const marker = node.previousSibling;
      const fr = root.hasAttribute('data-static-en') && marker?.nodeType === Node.COMMENT_NODE && marker.data.startsWith('fr-copy:')
        ? decodeURIComponent(marker.data.slice(8)) : node.data;
      bind(fr, v => { node.data = v; });
    }
  }
  for (const attr of ['aria-label','aria-description','title','alt','placeholder','data-lightbox',
    'data-label','data-tactile','data-art-alt','content','aria-valuetext']) {
    document.querySelectorAll('[' + attr + ']').forEach(element => {
      bind(element.getAttribute('data-fr-copy-' + attr) ?? element.getAttribute(attr), v => element.setAttribute(attr, v));
    });
  }
  for (const el of document.querySelectorAll('[data-href-en]')) {
    const fr = el.getAttribute('data-href-fr') ?? el.getAttribute('href');
    bindings.push(en => el.setAttribute('href', en ? el.dataset.hrefEn : fr));
  }
  for (const el of document.querySelectorAll('[data-src-en]')) {
    const fr = el.getAttribute('data-src-fr') ?? el.getAttribute('src');
    bindings.push(en => el.setAttribute('src', en ? el.dataset.srcEn : fr));
  }
  const buttons = document.querySelectorAll('[data-language]');
  const group = document.querySelector('[data-languages]');
  const locale = document.querySelector('meta[property="og:locale"]');
  const text = (fr, en) => root.lang === 'en' ? en : fr;
  const edition = url => {
    const lang = valid(root.lang) ? root.lang : forced();
    if (valid(lang)) url.searchParams.set('lang', lang);
    return url;
  };
  window.gameLanguage = Object.freeze({text, edition});

  function switchHref(lang) {
    const url = new URL(location.href);
    url.pathname = url.pathname.replace(/(?:index|en)\.html$/, '') + (lang === 'en' ? 'en.html' : '');
    url.searchParams.delete('lang');
    return url.href;
  }
  function refreshLanguageLinks() {
    if (!landing) return;
    for (const button of buttons) if (button.tagName === 'A') button.href = switchHref(button.dataset.language);
  }
  function apply(lang) {
    root.lang = lang;
    if (landing) {
      const current = new URL(location.href);
      const base = current.pathname.replace(/(?:index|en)\.html$/, '');
      const path = base + (lang === 'en' ? 'en.html' : '');
      const url = current.origin + path;
      document.querySelector('link[rel="canonical"]').href = url;
      document.querySelector('meta[property="og:url"]').content = url;
      if (current.protocol === 'https:' && current.pathname !== path && valid(forced())) {
        current.pathname = path;
        try { history.replaceState(history.state, '', current.href); } catch {}
      }
    }
    for (const write of bindings) write(lang === 'en');
    if (locale) locale.content = text('fr_FR','en_US');
    const share = document.querySelector('meta[property="og:image"]');
    if (share && landing) share.content = share.content.replace(/partage-arcade(?:-en)?\.jpg/, text('partage-arcade.jpg', 'partage-arcade-en.jpg'));
    group.setAttribute('aria-label', text('Langue du site','Website language'));
    for (const button of buttons) {
      if (button.tagName === 'A') {
        if (button.dataset.language === lang) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      } else button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    }
    refreshLanguageLinks();
    updateEditionLinks();
    group.hidden = false;
    document.dispatchEvent(new Event('game-language'));
  }
  function updateEditionLinks() {
    for (const a of document.querySelectorAll('a[href]')) {
      if (a.hasAttribute('data-language')) continue;
      const url = new URL(a.href);
      if (url.origin === location.origin && url.pathname !== location.pathname &&
        /\/game-overtime(?:-siga)?\/(?:(?:index|en|credits)\.html)?$/.test(url.pathname)) {
        a.href = edition(url).href;
      }
    }
  }

  if (landing) window.addEventListener('hashchange', refreshLanguageLinks);
  for (const button of buttons) {
    if (landing && button.tagName === 'A') {
      const refresh = () => { button.href = switchHref(button.dataset.language); };
      button.addEventListener('pointerdown', refresh);
      button.addEventListener('contextmenu', refresh);
    }
    button.addEventListener('click', event => {
      const lang = button.dataset.language;
      if (!valid(lang)) return;
      if (button.tagName === 'A') {
        button.href = switchHref(lang);
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
        event.preventDefault();
      }
      try { localStorage.setItem(setting, lang); } catch { /* Preference stays in this link. */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try { history.replaceState(history.state, '', url.href); } catch { /* Local file preview. */ }
      if (root.lang === lang) {
        refreshLanguageLinks();
        updateEditionLinks();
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

