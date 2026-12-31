/* Game OverTime. Help stays available without an account or a third-party player. */
(() => {
  'use strict';
  const hub = document.querySelector('#got-help');
  if (!hub) return;
  const sega = document.documentElement.dataset.product === 'pixel';
  const slugs = ['import', 'commandes', 'sauvegardes', 'jaquettes', 'guide'];
  const original = location.hash;
  // Keep the edition's Play link across redraws. audience.js tags it on load
  // and when preferences change. Only the existing store_click event applies.
  const store = document.querySelector('.hero-actions a[data-store="accueil"]')?.cloneNode(false);
  if (store) {
    store.removeAttribute('data-store');
    store.referrerPolicy = 'no-referrer';
  }
  const steps = [
    [
      ['Mon jeu ne s’affiche pas', 'Extrais ton ZIP. Dans Ajouter, touche « Rechercher mes jeux » et autorise l’accès aux fichiers. Reviens ensuite à l’accueil.', [[5, 'Fichier ZIP'], [20, 'Recherche'], [45, 'Manette Bluetooth']]],
      ['Mes boutons sont mal placés', 'Dans Thèmes puis Commandes tactiles, choisis la console. Déplace un bouton, règle sa taille avec − ou +, puis valide la disposition pour chaque orientation.', [[10, 'Console'], [15, 'Portrait'], [30, 'Paysage']]],
      ['Comment garder mes sauvegardes ?', 'Dans Gérer, retirer un jeu garde le fichier. Supprimer les fichiers efface le jeu après confirmation. Pour garder une copie de ta partie, ouvre Sauvegardes et utilise Exporter avant tout remplacement.', [[8, 'Retirer'], [24, 'Les sauvegardes'], [44, 'Exporter'], [48, 'Importer']]],
      ['Il me manque une jaquette', 'Dans Jaquettes, ouvre À compléter. Si la recherche échoue, enlève la région ou le numéro de version dans le champ de recherche. Vérifie l’édition, puis touche Utiliser.', [[10, 'Choisir le jeu'], [25, 'Raccourcir le titre'], [40, 'Valider']]],
      ['Où retrouver le tutoriel ?', 'Touche Tuto en haut de la bibliothèque, puis Étapes. Tu peux aussi passer par Réglages. Le guide écrit reste disponible hors connexion.', [[0, 'Ouvrir le guide'], [5, 'Étapes'], [40, sega ? 'Jaquettes' : 'Reprise']]]
    ],
    [
      ['My game is missing', 'Extract your ZIP file. Open Add, tap Scan for games, allow file access and return to your library.', [[5, 'ZIP file'], [20, 'Scan'], [45, 'Bluetooth controller']]],
      ['My buttons are in the wrong place', 'Open Themes, then Touch controls. Pick a console, drag a button and resize it with − or +. Save each orientation.', [[10, 'Console'], [15, 'Portrait'], [30, 'Landscape']]],
      ['How do I keep my saves?', 'In Manage, removing a game keeps the file. Delete files erases the game after confirmation. Open Saved games and export a copy of your save before replacing it.', [[8, 'Remove'], [24, 'Save slots'], [44, 'Export'], [48, 'Import']]],
      ['My cover art is missing', 'In Covers, open Missing covers. If you get no results, remove the region or revision from the search. Check the edition and tap Use.', [[10, 'Pick a game'], [25, 'Shorten the title'], [40, 'Confirm']]],
      ['Where is the built-in guide?', 'Tap Guide at the top of your library, then Steps. You can also find it in Settings. The written guide works offline.', [[0, 'Open guide'], [5, 'Steps'], [40, sega ? 'Covers' : 'Resume']]]
    ]
  ];
  if (sega) {
    steps[0][0][1] += ' Pour un disque CUE ou GDI, garde toutes les pistes dans le même dossier.';
    steps[1][0][1] += ' For CUE or GDI discs, keep all tracks in the same folder.';
    steps[0][2][1] += ' Avec BlastEm, les anciens états instantanés Master System, Mega Drive et Game Gear ne sont pas compatibles : exporter conserve une copie, sans la convertir.';
    steps[1][2][1] += ' With BlastEm, old Master System, Mega Drive and Game Gear save states are incompatible: exporting keeps a copy, but does not convert it.';
  }
  const linkIndex = () => slugs.indexOf(location.hash.slice(6));
  const selected = () => location.hash.startsWith('#aide-') ? Math.max(0, linkIndex()) : 0;
  let index = -1, en, player;
  const tr = (fr, eng) => en ? eng : fr;
  const root = '../tutos/';
  const editions = () => (sega ? 's-' : 'n-') + (en ? 'en-' : 'fr-');
  const media = n => root + editions() + '0' + (n + 1);
  function paint(n) {
    if (player) player.pause();
    index = n;
    en = document.documentElement.lang.startsWith('en');
    const menus = steps[Number(en)], [title, help, parts] = menus[n];
    const edition = sega ? 'Game OverTime – Pixel Rétro' : 'Game OverTime';
    const family = sega ? tr('5 consoles SEGA', '5 SEGA consoles') : tr('8 consoles Nintendo', '8 Nintendo consoles');
    const other = sega ? 'Game OverTime' : 'Game OverTime – Pixel Rétro';
    const otherFamily = sega ? tr('8 consoles Nintendo', '8 Nintendo consoles') : tr('5 consoles SEGA', '5 SEGA consoles');
    const playlist = sega ? tr('PLR_lgnWXWvJM', 'PLOKRo6IUq8J4') : tr('PLR9nzosCNxgQ', 'PLCnLsX2rwYTI');
    const mode = tr('Aide et tutoriels','Help and tutorials');
    const share = new URL(location.pathname, location.origin);
    share.searchParams.set('lang',en?'en':'fr');
    share.hash = 'aide-' + slugs[n];
    const subject = encodeURIComponent(edition+' · '+title);
    const mailBody = encodeURIComponent(tr('Bonjour,\n\nJe bloque à cette étape : ','Hello,\n\nI am stuck at this step: ')+'\n'+share.href+tr('\n\nAppareil et modèle (téléphone, tablette ou box TV) : \nVersion Android : \nVersion de Game OverTime : \nMessage d’erreur ou étape bloquante : ','\n\nDevice and model (phone, tablet or TV box): \nAndroid version: \nGame OverTime version: \nError message or step where you are stuck: '));
    const otherSearch = new URLSearchParams({lang: en ? 'en' : 'fr'});
    if (new URLSearchParams(location.search).get('audience_test') === '1') otherSearch.set('audience_test','1');
    const clock = s => '0:' + String(s).padStart(2,'0');
    hub.innerHTML = `
      <div class="help-top"><div><div class="help-brand"><img width="56" height="56" alt="" src="${sega?'assets/badge.webp':'assets/ovni.png'}?v=23d"><div><strong>${edition}</strong><small>${family}</small></div></div><h2 id="help-title">${mode}</h2></div>
      <span>${tr('5 vidéos de 60 secondes','5 one-minute videos')}</span></div>
      <div class="help-grid">
        <nav class="help-nav" aria-label="${mode}">${menus.map((item,k)=>`
        <a href="#aide-${slugs[k]}" ${k===n?'aria-current="true"':''}><img loading="lazy" decoding="async" width="104" height="59" alt="" src="${media(k)}.jpg?v=23d">
        <span><small>0${k+1} &nbsp; / &nbsp; 1:00</small>${item[0]}</span></a>`).join('')}</nav>
        <div class="help-view" tabindex="-1">
          <video controls playsinline preload="none" width="1280" height="720" poster="${media(n)}.jpg?v=23d" aria-label="${edition} · ${title}" src="${media(n)}.mp4?v=23d"></video>
          <div class="help-times" aria-label="${tr('Chapitres','Chapters')}">${parts.map(([time,name])=>`<button type="button" data-time="${time}"><b>${clock(time)}</b> ${name}</button>`).join('')}</div>
          <h3>${title}</h3><p>${help}</p>
          <div class="help-links"><button type="button" class="help-copy">${tr('Copier le lien','Copy link')}</button>
          <a download href="${media(n)}.mp4?v=23d">${tr('Télécharger la vidéo','Download video')}</a>
          <a href="https://www.youtube.com/playlist?list=${playlist}" target="_blank" rel="noopener noreferrer">${tr('Playlist YouTube','YouTube playlist')} · ${edition} ↗</a>
          <a href="${root}Game-OverTime-Guide-${en?'EN':'FR'}.pdf?v=23d" download>${tr('Fiche pratique PDF','Quick guide PDF')}</a></div>
          <span role="status" class="help-status"></span>
        </div>
      </div>
      <div class="help-foot"><span>${tr('Toujours bloqué ?','Still stuck?')} <a href="mailto:ovnis.app@gmail.com?subject=${subject}&body=${mailBody}">${tr('Contacter l’équipe','Contact us')}</a></span>
       <a href="${sega?'../game-overtime/':'../game-overtime-siga/'}${en?'en.html':''}?${otherSearch.toString()}#aide-${slugs[n]}">${tr('Voir le guide','View guide')} · ${other} →<small>${otherFamily}</small></a>
      </div>`;
    if (store) {
      const offer = document.createElement('div');
      offer.className = 'hero-actions';
      store.textContent = tr('Voir sur Google Play', 'View on Google Play');
      store.setAttribute('aria-label', store.textContent + ' · ' + edition + ' · ' + family);
      const detail = document.createElement('small');
      detail.textContent = family + tr(' · Achat unique', ' · One-time purchase');
      offer.append(store, detail);
      hub.querySelector('.help-links').before(offer);
    }
    player = hub.querySelector('video');
    let counted = false;
    player.addEventListener('playing', () => {
      if (!counted) window.ovnisAudience?.tutorial?.('video_open', editions() + slugs[n]);
      counted = true;
    });
    player.addEventListener('ended', () => {
      window.ovnisAudience?.tutorial?.('video_complete', editions() + slugs[n]);
      counted = false;
    });
    const status = hub.querySelector('.help-status');
    player.addEventListener('error', () => {
      status.textContent = tr('Lecture impossible. Essaie le téléchargement ou le guide écrit ci-dessous.', 'Playback unavailable. Try downloading the video or read the guide below.');
    });
    hub.querySelector('.help-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(share.href); status.textContent = tr('Lien copié.', 'Link copied.'); }
      catch { status.textContent = share.href; }
    };
    hub.querySelectorAll('button[data-time]').forEach(button => button.onclick = () => {
      player.currentTime = Number(button.dataset.time);
      player.play().catch(()=>{});
    });
    const labels = document.querySelectorAll('a[href="#appli"]');
    labels.forEach(link=>{link.textContent=tr('Aide & tutos','Help & guides');link.setAttribute('aria-label',mode)});
    document.querySelectorAll('[data-tutorial-link]').forEach(l=>{l.textContent=tr('Voir le tuto · 1 min','Watch guide · 1 min')});
  }
  function show() {
    const current = selected();
    if (index!==current) paint(current);
    if (location.hash.startsWith('#aide-') && linkIndex()!==-1) {
      const area = matchMedia('(max-width: 800px)').matches ? hub.querySelector('.help-view') : hub;
      area.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  hub.addEventListener('click',event=>{
    const a=event.target.closest('.help-nav a');
    if (!a) return;
    event.preventDefault();
    if (a.hash!==location.hash) history.pushState(null,'',a.hash);
    show();
    hub.querySelector('.help-view').focus({preventScroll:true});
  });
  const targets={importer:'import',consoles:'guide',jaquettes:'jaquettes',reprendre:'sauvegardes',commandes:'commandes',controls:'commandes'};
  for (const d of document.querySelectorAll('details[data-guide]')) {
    const item = targets[d.dataset.guide];
    if (!item) continue;
    const link=document.createElement('a');
    link.dataset.tutorialLink=item;link.href='#aide-'+item;
    (d.querySelector('.guide-text')||d).append(link);
  }
  document.addEventListener('game-language',()=>paint(selected()));
  window.addEventListener('hashchange',show);
  window.addEventListener('popstate',show);
  window.addEventListener('load',()=>{if(original===location.hash && original.startsWith('#aide-'))show()},{once:true});
  show();
})();