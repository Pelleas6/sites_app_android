(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const modal = document.getElementById('media-dialog');
  const panels = [...document.querySelectorAll('.feature-slide')].filter(p => p.querySelector('.tactile-stage'));

  // La télé et la loupe reprennent une zone de la même capture, sans second lecteur.
  function mirror(video, canvas) {
    const context = canvas.getContext('2d', {alpha:false});
    if (!context) return;
    let crop;
    const draw = source => {
      if (crop) context.drawImage(source, ...crop, 0, 0, canvas.width, canvas.height);
    };
    let queued = false;
    function frame() {
      if (video.readyState >= 2 && video.videoWidth) draw(video);
      if (video.paused || queued) return;
      queued = true;
      const next = () => { queued = false; frame(); };
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(next);
      else requestAnimationFrame(next);
    }
    const still = new Image();
    still.onload = () => { if (video.readyState < 2) draw(still); };
    video.addEventListener('loadeddata', frame);
    video.addEventListener('playing', frame);
    video.addEventListener('seeked', frame);
    video.addEventListener('pause', frame);
    video.addEventListener('error', () => {
      if (still.naturalWidth) draw(still);
    });
    return () => {
      crop = tr(canvas.dataset.crop, canvas.dataset.cropEn || canvas.dataset.crop).split(' ').map(Number);
      if (canvas.dataset.cropEn) {
        canvas.width = crop[2];
        canvas.height = crop[3];
      }
      still.src = video.poster;
    };
  }

  function setup(panel) {
    const clip = panel.querySelector('video');
    const stage = panel.querySelector('.tactile-stage');
    const expand = panel.querySelector('[data-tactile]');
    const toggle = panel.querySelector('.tactile-toggle');
    const canvas = panel.querySelector('canvas[data-crop]');
    const refreshMirror = canvas && mirror(clip, canvas);
    const frenchSize = [clip.width, clip.height];
    const poster = () => tr(clip.dataset.poster, clip.dataset.posterEn || clip.dataset.poster);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let pausedByUser = motion.matches || !!navigator.connection?.saveData;
    motion.addEventListener?.('change', e => {
      if (e.matches) { pausedByUser = true; sync(); }
    });
    let visible = !('IntersectionObserver' in window);
    let failed = false;

    function paint() {
      const subject = panel.id === 'editor-panel'
        ? tr('l’extrait de l’éditeur', 'control editor clip')
        : tr('l’extrait de jeu', 'gameplay clip');
      toggle.classList.toggle('playing', !clip.paused);
      toggle.querySelector('span').textContent = clip.paused ? tr('Lire', 'Play') : 'Pause';
      const title = clip.paused
        ? tr('Lire ' + subject + ' et reprendre le défilement', 'Play ' + subject + ' and resume carousel')
        : tr('Mettre ' + subject + ' et le défilement en pause', 'Pause ' + subject + ' and carousel');
      toggle.setAttribute('aria-label', title);
      toggle.title = title;
    }

    function prepare() {
      if (clip.hasAttribute('poster')) return;
      clip.poster = poster();
      refreshMirror?.();
    }

    function sync() {
      const shown = visible && !document.hidden && !panel.hidden;
      if (shown) prepare();
      // Charger seulement l’extrait visible, sans relancer une pause volontaire.
      clip.autoplay = shown && !failed && !pausedByUser && !document.querySelector('dialog[open]');
      if (!clip.autoplay) {
        clip.pause();
        return;
      }
      clip.muted = true;
      if (!clip.hasAttribute('src')) clip.src = expand.href;
      if (clip.paused) clip.play().catch(paint);
    }

    function localize() {
      if (clip.dataset.sizeEn) {
        [clip.width, clip.height] = tr(frenchSize, clip.dataset.sizeEn.split(' ').map(Number));
        if (clip.hasAttribute('poster') && clip.getAttribute('poster') !== poster()) {
          clip.pause();
          clip.removeAttribute('src');
          clip.removeAttribute('poster');
          clip.load();
          failed = false;
          toggle.hidden = false;
          if (modal.showModal) {
            expand.setAttribute('aria-haspopup', 'dialog');
            stage.setAttribute('aria-haspopup', 'dialog');
          }
          prepare();
          sync();
        }
      }
      paint();
    }

    document.addEventListener('game-language', localize);
    clip.addEventListener('play', paint);
    clip.addEventListener('pause', paint);
    clip.addEventListener('error', () => {
      if (!clip.hasAttribute('src')) return;
      failed = true;
      toggle.hidden = true;
      clip.removeAttribute('src');
      clip.load();
      expand.href = clip.poster;
      expand.removeAttribute('aria-haspopup');
      stage.removeAttribute('aria-haspopup');
    });
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      if (panel.hidden) return;
      pausedByUser = !clip.paused;
      panel.toggleAttribute('data-clip-paused', pausedByUser);
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(stage);
    }
    localize();
    sync();

    stage.disabled = false;
    stage.addEventListener('click', () => {
      if (!panel.hidden) expand.click();
    });
    if (modal.showModal) {
      expand.setAttribute('aria-haspopup', 'dialog');
      stage.setAttribute('aria-haspopup', 'dialog');
      expand.addEventListener('click', event => {
        if (failed || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        clip.pause();
        const large = document.createElement('video');
        large.autoplay = large.controls = large.loop = large.muted = large.playsInline = true;
        large.poster = clip.poster || poster();
        large.setAttribute('aria-label', clip.getAttribute('aria-label'));
        large.src = expand.href;
        if (clip.currentTime) large.currentTime = clip.currentTime;
        document.getElementById('media-title').textContent = expand.dataset.tactile;
        document.getElementById('media-content').replaceChildren(large);
        modal.style.setProperty('--video-ratio', String(clip.width / clip.height));
        modal.classList.add('tactile-dialog');
        modal.showModal();
        large.play().catch(() => { /* Le lecteur natif propose la lecture manuelle. */ });
      });
    }
    return {sync, prepare};
  }

  const players = panels.map(setup);
  // Préparer les premières images près de la section pour éviter un écran noir
  // au changement d’onglet. La vidéo attend toujours l’ouverture de son onglet.
  if (panels.length && 'IntersectionObserver' in window && !navigator.connection?.saveData) {
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      players.forEach(player => player.prepare());
    }, {rootMargin:'200px 0px'});
    nearby.observe(panels[0].closest('section'));
  }
  const syncAll = () => players.forEach(player => player.sync());
  document.addEventListener('visibilitychange', syncAll);
  window.addEventListener('pageshow', syncAll);
  const changes = new MutationObserver(syncAll);
  panels.forEach(panel => changes.observe(panel, {attributes:true, attributeFilter:['hidden']}));
  document.querySelectorAll('dialog').forEach(dialog => {
    changes.observe(dialog, {attributes:true, attributeFilter:['open']});
  });
  modal.addEventListener('close', () => {
    modal.classList.remove('tactile-dialog');
    modal.style.removeProperty('--video-ratio');
  });
})();
