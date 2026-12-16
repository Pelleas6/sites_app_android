(() => {
  'use strict';
  const panel = document.getElementById('hand-panel');
  const clip = panel.querySelector('video');
  const phone = panel.querySelector('.tactile-phone');
  const expand = panel.querySelector('[data-tactile]');
  const toggle = panel.querySelector('.tactile-toggle');
  const modal = document.getElementById('media-dialog');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !motion.matches && !navigator.connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  let failed = false;

  function paint() {
    toggle.classList.toggle('playing', !clip.paused);
    toggle.querySelector('span').textContent = clip.paused ? 'Lire' : 'Pause';
    const title = clip.paused ? 'Lire l’extrait de jeu' : 'Mettre l’extrait de jeu en pause';
    toggle.setAttribute('aria-label', title);
    toggle.title = title;
  }

  function sync() {
    if (failed || !enabled || !visible || document.hidden || panel.hidden || document.querySelector('dialog[open]')) {
      clip.pause();
      return;
    }
    if (!clip.hasAttribute('src')) clip.src = expand.href;
    clip.muted = true;
    if (clip.paused) clip.play().catch(error => {
      if (error.name !== 'AbortError') enabled = false;
      paint();
    });
  }

  clip.addEventListener('play', paint);
  clip.addEventListener('pause', paint);
  clip.addEventListener('error', () => {
    failed = true;
    toggle.hidden = true;
    clip.removeAttribute('src');
    clip.load();
    expand.href = clip.poster;
    expand.removeAttribute('aria-haspopup');
    phone.removeAttribute('aria-haspopup');
  }, {once:true});
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    if (panel.hidden) return;
    enabled = clip.paused;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  motion.addEventListener?.('change', () => {
    if (motion.matches) { enabled = false; sync(); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(clip);
  }
  const changes = new MutationObserver(sync);
  changes.observe(panel, {attributes:true, attributeFilter:['hidden']});
  document.querySelectorAll('dialog').forEach(dialog => {
    changes.observe(dialog, {attributes:true, attributeFilter:['open']});
  });
  paint();
  sync();

  // Le lecteur agrandi conserve la même séquence et les commandes Android.
  phone.disabled = false;
  phone.addEventListener('click', () => {
    if (!panel.hidden) expand.click();
  });
  if (!modal.showModal) return;
  expand.setAttribute('aria-haspopup', 'dialog');
  phone.setAttribute('aria-haspopup', 'dialog');
  expand.addEventListener('click', event => {
    if (failed || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clip.pause();
    const large = document.createElement('video');
    large.controls = large.loop = large.muted = large.playsInline = true;
    large.poster = clip.poster;
    large.setAttribute('aria-label', clip.getAttribute('aria-label'));
    large.src = expand.href;
    if (clip.currentTime) large.currentTime = clip.currentTime;
    document.getElementById('media-title').textContent = expand.dataset.tactile;
    document.getElementById('media-content').replaceChildren(large);
    modal.classList.add('tactile-dialog');
    modal.showModal();
    large.play().catch(() => { /* Lecture manuelle disponible dans le lecteur natif. */ });
  });
  modal.addEventListener('close', () => modal.classList.remove('tactile-dialog'));
})();
