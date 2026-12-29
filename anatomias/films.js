/* Inline silent shorts. A single active player, no network request for a movie before play. */
(() => {
  'use strict';
  const clips = Array.from(document.querySelectorAll('.clip'));
  const pauseAll = except => clips.forEach(card => {
    const v = card.querySelector('video');
    if (v !== except && !v.paused) v.pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
  window.addEventListener('pagehide', () => pauseAll());
  for (const card of clips) {
    const get = key => card.querySelector(key);
    const screen = get('.screen'), film = get('video'), title = get('h3').textContent;
    const prompt = get('.prediction'), note = get('.clip-note'), links = get('.clip-links');
    const options = [...prompt.querySelectorAll('button')];
    const meter = get('.clip-meter span'), clock = get('.clip-time span');
    let asked = false, replied = false, opened = false, finished = false, failed = false;
    let frame, keyboard;
    function control(action, icon) {
      screen.setAttribute('aria-label', action+' · '+title);
      get('.clip-control use').setAttribute('href', '#'+icon);
      card.classList.toggle('running', icon === 'pause');
    }
    function ask() {
      if (asked) return;
      asked = true;
      film.pause();
      if (!failed && film.currentTime > 5.01) film.currentTime = 5;
      prompt.hidden = false;
      screen.disabled = true;
      control('En attente de ta réponse', 'help');
      card.classList.add('stopped');
      const heading = get('.prediction p');
      if (keyboard) heading.focus({preventScroll:true});
      const rect = prompt.getBoundingClientRect();
      if (rect.bottom > innerHeight - 24 && rect.top < innerHeight + 100 && rect.top > 0)
        prompt.scrollIntoView({block:'center'});
    }
    function update() {
      meter.style.width = Math.min(100,100*film.currentTime/12)+'%';
      clock.textContent = Math.max(0,Math.ceil(12-film.currentTime))+' s';
      if (film.currentTime >= 4.99 && !asked && !failed) ask();
    }
    function tick() {
      update();
      if (!film.paused && !film.ended) frame = requestAnimationFrame(tick);
    }
    function problem() {
      if (failed) return;
      failed = true;
      cancelAnimationFrame(frame);
      film.pause();
      screen.hidden = true;
      get('details').open = true;
      if (!replied) {
        get('details').open = false;
        note.textContent = 'Vidéo indisponible. Tu peux répondre ici ou lire la transcription.';
        ask();
      }
    }
    function start() {
      if (failed || (asked && !replied)) return;
      pauseAll(film);
      if (!film.src) film.src = film.dataset.src;
      film.muted = true;
      film.play().catch(error => {
        if (error.name === 'NotAllowedError') control('Reprendre','play');
        else if (error.name !== 'AbortError') problem();
      });
    }
    function replay() {
      if (failed) return;
      asked = replied = opened = finished = false;
      prompt.hidden = links.hidden = true;
      note.textContent = '';
      get('details').open = false;
      options.forEach(b => {b.disabled=false; delete b.dataset.state;});
      film.currentTime = 0;
      screen.focus({preventScroll:true});
      start();
    }
    screen.addEventListener('click', e => {
      keyboard = e.detail === 0;
      if (finished) replay();
      else if (film.paused) start();
      else film.pause();
    });
    film.addEventListener('playing', () => {
      if (failed || (asked && !replied)) { film.pause(); return; }
      if (!opened) { opened = true; window.ovnisAudience?.lessonVideo?.('video_open'); }
      control('Mettre en pause','pause');
      cancelAnimationFrame(frame);
      tick();
    });
    film.addEventListener('timeupdate',update);
    film.addEventListener('pause', () => {
      cancelAnimationFrame(frame);
      if (!finished && (!asked || replied)) control('Reprendre','play');
    });
    film.addEventListener('ended', () => {
      if (failed || finished || !replied) return;
      finished = true;
      control('Rejouer le film','reset');
      clock.textContent='12 s';
      links.hidden = false;
      document.getElementById('film-finish').hidden = false;
      window.ovnisAudience?.lessonVideo?.('video_complete');
    });
    film.addEventListener('error',problem);
    get('.replay-film').addEventListener('click', replay);
    options.forEach(btn => btn.addEventListener('click',e => {
      if (!asked || replied) return;
      replied = true;
      const ok = btn.dataset.right === '1';
      options.forEach(b => {
        b.disabled = true;
        if (b.dataset.right === '1') b.dataset.state = 'correct';
        else if (b === btn) b.dataset.state = 'wrong';
      });
      note.textContent = (ok ? 'Bien vu ! ' : 'Voici ce qui se passe. ') + get('.explanation').textContent;
      if (failed) return;
      card.classList.remove('stopped');
      screen.disabled = false;
      if (e.detail === 0) screen.focus({preventScroll:true});
      start();
    }));
    screen.disabled = screen.hidden = false;
  }
})();
