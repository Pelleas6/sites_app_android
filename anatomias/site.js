(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

  // Keep the campaign on the way to Play, without forwarding visitor identifiers.
  const privacy = navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let optOut = privacy;
  try { optOut ||= localStorage.getItem('ovnisAudienceOff') === '1'; } catch { /* Optional preference */ }
  if (!optOut) {
    const params = new URLSearchParams(location.search);
    const allowed = (key, values, fallback) => {
      const value = params.get(key)?.toLowerCase();
      return values.includes(value) ? value : fallback;
    };
    const source = allowed('utm_source', ['youtube', 'google', 'telegram', 'bing', 'facebook', 'instagram'], 'ovnis-site');
    const medium = allowed('utm_medium', ['organic', 'paid', 'social', 'video', 'cpc', 'referral'], 'referral');
    const campaign = params.get('utm_campaign') || '';
    all('[data-store]').forEach(link => {
      const url = new URL(link.href);
      const tags = new URLSearchParams({
        utm_source: source,
        utm_medium: medium,
        utm_campaign: /^ovnis-anatomias-[a-z0-9-]{1,36}$/.test(campaign) ? campaign : 'ovnis-anatomias-vitrine',
        utm_content: link.dataset.store
      });
      tags.forEach((value, key) => url.searchParams.set(key, value));
      url.searchParams.set('referrer', tags.toString());
      link.href = url.href;
    });
  }

  const nav = $('#navigation');
  const menu = $('.toggle');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && nav.classList.contains('open')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  $('header').addEventListener('focusout', e => {
    if (e.relatedTarget && !$('header').contains(e.relatedTarget)) setMenu(false);
  });

  // The drawing and the labels are separate, so every point works by touch and keyboard.
  const topics = {
    temporal: {
      title: 'Le temporal', group: 'Mastication', point: [63, 20.8],
      text: 'Ce muscle en éventail couvre la tempe. Quand tu croques une pomme, il soulève ta mâchoire inférieure. Ses fibres les plus en arrière aident aussi à la ramener vers toi.',
      source: 'NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK570625/table/article-131379.table1/'
    },
    masseter: {
      title: 'Le masséter', group: 'Mastication', point: [56.5, 51],
      text: 'Sous la pommette, ce muscle descend jusqu’à l’angle de la mâchoire. Pose deux doigts sur ta joue et rapproche doucement les dents. Le relief qui se forme sous tes doigts, c’est lui.',
      source: 'NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK539869/'
    },
    cou: {
      title: 'Le sterno-cléido-mastoïdien', group: 'Mouvement du cou', point: [58, 76],
      text: 'Il relie la région située derrière l’oreille au sternum et à la clavicule. Quand tu tournes le visage vers la gauche, le muscle du côté droit participe au mouvement.',
      source: 'NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK532881/'
    },
    coeur: {
      title: 'Le cœur', group: 'Circulation',
      text: 'À chaque battement, deux circuits fonctionnent ensemble. Le ventricule droit envoie le sang vers les poumons. Le gauche propulse le sang riche en oxygène dans l’aorte, en direction des organes.',
      source: 'NHLBI', url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow'
    },
    cerveau: {
      title: 'Le cerveau', group: 'Système nerveux',
      text: 'Attraper une balle, c’est transformer ce que tu vois en un geste précis. Ton cerveau interprète l’image et commande le mouvement. À l’arrière, sous les hémisphères, le cervelet aide à coordonner ce geste.',
      source: 'NINDS', url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics'
    },
    poumons: {
      title: 'Les poumons', group: 'Respiration',
      text: 'Suis les branches des bronches jusqu’aux minuscules sacs d’air, les alvéoles. Là, l’oxygène traverse une fine paroi pour rejoindre le sang. Le dioxyde de carbone fait le chemin inverse avant que tu expires.',
      source: 'NHLBI', url: 'https://www.nhlbi.nih.gov/health/lungs/respiratory-system'
    },
    oeil: {
      title: 'L’œil', group: 'Vision',
      text: 'L’iris, la partie colorée, ajuste la taille de la pupille pour doser la lumière. Au fond de l’œil, la rétine transforme cette lumière en signaux électriques. Le nerf optique les transmet au cerveau.',
      source: 'National Eye Institute', url: 'https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work'
    }
  };
  const sheet = $('#detail');
  const illustration = $('.illustration');
  const marker = illustration.querySelector('i');
  const next = $('#next-view');
  function openView(key) {
    const topic = topics[key];
    const series = Object.keys(topics).filter(id => !!topics[id].point === !!topic.point);
    const nextKey = series[(series.indexOf(key) + 1) % series.length];
    $('#system').textContent = topic.group;
    $('#name').textContent = topic.title;
    $('#story').textContent = topic.text;
    $('.source').href = topic.url;
    $('.source').textContent = 'Source · ' + topic.source;
    illustration.classList.toggle('face', !!topic.point);
    illustration.querySelector('img').src = topic.point ? $('.portrait img').currentSrc : 'assets/' + key + '.webp';
    marker.hidden = !topic.point;
    if (topic.point) {
      marker.style.left = topic.point[0] + '%';
      marker.style.top = topic.point[1] + '%';
    }
    next.querySelector('span').textContent = topic.point ? 'Muscle suivant' : 'Organe suivant';
    next.onclick = () => openView(nextKey);
    if (!sheet.open) sheet.showModal();
    else sheet.querySelector('.dismiss').focus({preventScroll:true});
    sheet.scrollTop = 0;
  }
  all('[data-view]').forEach(button => button.addEventListener('click', () => openView(button.dataset.view)));

  // Contact YouTube only when the visitor asks to watch the film.
  const film = $('#film');
  all('[data-video]').forEach(link => {
    if (!film.showModal) return;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || location.protocol === 'file:') return;
      e.preventDefault();
      const frame = document.createElement('iframe');
      frame.title = $('#film-title').textContent;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/1qgzvUMkQW4?autoplay=1&rel=0&playsinline=1';
      $('#player').replaceChildren(frame);
      film.showModal();
    });
  });
  film.addEventListener('close', () => $('#player').replaceChildren());
  all('dialog').forEach(dialog => {
    dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });

  // Short, self-contained sample. Answers and score live only on this page.
  const questions = [
    {
      text: 'Quelle cellule transporte la majeure partie de l’oxygène dans ton sang ?',
      choices: ['Le neurone', 'Le globule rouge', 'Le lymphocyte', 'La cellule musculaire'],
      right: 1,
      why: 'Le globule rouge contient de l’hémoglobine. Cette protéine fixe l’oxygène dans les poumons et le libère dans les tissus.'
    },
    {
      text: 'Où l’oxygène de l’air passe-t-il dans le sang ?',
      choices: ['Dans la trachée', 'Dans le larynx', 'Dans les bronches', 'Dans les alvéoles'],
      right: 3,
      why: 'Les alvéoles sont entourées de minuscules vaisseaux. L’oxygène traverse leur paroi pour rejoindre le sang.'
    },
    {
      text: 'Quelle partie du cœur propulse le sang dans l’aorte ?',
      choices: ['Le ventricule gauche', 'L’oreillette droite', 'Le ventricule droit', 'L’oreillette gauche'],
      right: 0,
      why: 'Le ventricule gauche envoie le sang riche en oxygène vers les organes. Le ventricule droit l’envoie vers les poumons.'
    }
  ];
  const answers = $('.answers');
  const question = $('#question');
  const feedback = $('#feedback');
  const advance = $('#continue');
  const quizLink = $('#exercise .more');
  let position = 0, score = 0;
  function showQuestion(focus) {
    const item = questions[position];
    answers.replaceChildren();
    feedback.textContent = '';
    $('#counter').textContent = item ? 'Question ' + (position + 1) + ' sur ' + questions.length : 'Résultat';
    all('.meter i').forEach((el, i) => el.classList.toggle('lit', i <= position));
    advance.hidden = !!item;
    quizLink.hidden = !!item;
    if (!item) {
      question.textContent = score + ' / ' + questions.length + (score === questions.length ? ' · Sans faute !' : ' · À toi de rejouer !');
      feedback.textContent = 'Dans Anatomias, choisis ton niveau et retrouve les corrections après chaque réponse.';
      advance.querySelector('span').textContent = 'Rejouer';
    } else {
      question.textContent = item.text;
      item.choices.forEach((choice, i) => {
        const button = document.createElement('button');
        const letter = document.createElement('b');
        letter.textContent = 'ABCD'[i];
        button.append(letter, document.createTextNode(choice));
        button.addEventListener('click', () => {
          if (!advance.hidden) return;
          const correct = i === item.right;
          if (correct) score++;
          else button.classList.add('wrong');
          answers.children[item.right].classList.add('correct');
          for (const option of answers.children) option.disabled = true;
          feedback.textContent = (correct ? 'Bonne réponse ! ' : 'La bonne réponse est ' + 'ABCD'[item.right] + '. ') + item.why;
          advance.querySelector('span').textContent = position === questions.length - 1 ? 'Voir mon score' : 'Question suivante';
          advance.hidden = false;
          advance.focus({preventScroll:true});
          advance.scrollIntoView({block:'nearest'});
        });
        answers.append(button);
      });
    }
    if (focus) {
      question.focus({preventScroll:true});
      $('.game').scrollIntoView({block:'nearest'});
    }
  }
  advance.addEventListener('click', () => {
    if (position === questions.length) {
      score = 0;
      position = 0;
    } else position++;
    showQuestion(true);
  });
  showQuestion(false);
  $('#exercise').hidden = false;
})();
