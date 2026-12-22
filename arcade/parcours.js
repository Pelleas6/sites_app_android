/* Conversion links stay usable without scripts. Previews never download a film
   until the player presses Play. The card remains the source of compatibility text. */
(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const dock = document.querySelector('.mobile-action');
  const top = document.querySelector('.hero-actions');
  const checkout = document.querySelector('#android');
  const mq = matchMedia('(max-width:760px)');
  const menu = document.querySelector('.mobile-nav');
  function reposition() {
    dock.hidden = !mq.matches || menu.open || !!document.querySelector('dialog[open]') ||
      top.getBoundingClientRect().bottom >= document.querySelector('.site-header').getBoundingClientRect().bottom ||
      checkout.getBoundingClientRect().top <= innerHeight;
  }
  let pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; reposition(); });
  }
  for (const type of ['scroll','resize','pageshow','load']) window.addEventListener(type, refresh, {passive:true});
  for (const el of [...document.querySelectorAll('dialog'), menu]) {
    new MutationObserver(refresh).observe(el, {attributes:true, attributeFilter:['open']});
  }
  document.addEventListener('game-language', refresh);
  reposition();
  const focus = document.querySelector('#selected-console');
  const mapping = {gb:'editor',gba:'hand',n64:'bluetooth',sfc:'fullscreen',md:'bluetooth',gg:'hand'};
  function preview(id) {
    const panel = document.getElementById(mapping[id] + '-panel');
    if (id === 'nds') {
      const row = document.createElement('div');
      row.className = 'ds-layout';
      for (const [mode, label] of [['portrait',tr('Portrait','Portrait')],['landscape',tr('Paysage','Landscape')]]) {
        const view = document.createElement('span');
        const sketch = document.createElement('i');
        sketch.setAttribute('aria-hidden','true');
        sketch.className = mode;
        view.append(sketch, label);
        row.append(view);
      }
      row.setAttribute('role','img');
      row.setAttribute('aria-label',tr('Schéma des écrans DS, superposés en portrait et côte à côte en paysage','DS layout diagram, stacked in portrait and side by side in landscape'));
      return row;
    }
    if (!panel) return null;
    const source = panel.querySelector('video');
    const link = panel.querySelector('[data-tactile]');
    const clip = document.createElement('video');
    clip.className = 'system-preview';
    clip.playsInline = clip.controls = clip.muted = true;
    clip.preload = 'none';
    clip.setAttribute('aria-label', link.dataset.tactile);
    clip.poster = tr(source.dataset.poster || source.poster, source.dataset.posterEn || source.dataset.poster || source.poster);
    clip.src = link.href + '#t=0,10';
    return clip;
  }
  function selection(id) {
    const card = id && document.querySelector('.console-card[data-system="'+id+'"]');
    focus.replaceChildren();
    focus.hidden = !card;
    if (!card) return;
    const copy = document.createElement('div');
    copy.append(card.querySelector('.hardware-data p').cloneNode(true));
    if (id === 'gcm') copy.append(card.querySelector('dd strong').cloneNode(true));
    const details = document.createElement('button');
    details.type = 'button';
    details.className = 'text-link';
    details.textContent = tr('Formats et commandes','Formats and controls')+' →';
    details.addEventListener('click', () => card.querySelector('summary').click());
    copy.append(details);
    focus.append(copy);
    const media = preview(id);
    if (media) focus.append(media);
  }
  document.addEventListener('console-filter', e => selection(e.detail));
  document.addEventListener('console-show', e => {
    focus.querySelector('video')?.pause();
    const media = preview(e.detail);
    if (media) document.querySelector('#detail-copy p').after(media);
  });
  document.getElementById('console-dialog').addEventListener('close', () => {
    document.querySelector('#detail-copy video')?.pause();
  });
  document.addEventListener('play', e => {
    if (e.target.matches?.('dialog video')) focus.querySelector('video')?.pause();
  }, true);
  const initial = new URLSearchParams(location.search).get('console');
  if (initial) {
    const match = [...document.querySelectorAll('.console-card:not([hidden])')];
    if (match.length === 1 && match[0].dataset.system === initial) {
      selection(initial);
      if (!location.hash) document.getElementById('consoles').scrollIntoView({behavior:'instant'});
    }
  }
})();
