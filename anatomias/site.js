(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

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

  // Manual, keyboard-accessible gallery. Raw image links still work without JS.
  const gallery = $('.preview');
  const viewer = $('#viewer');
  const stills = all('.capture');
  const enlarge = $('.enlarge');
  let active = 0;
  function showCapture(index, full = false) {
    const total = stills.length;
    active = (index + total) % total;
    const screen = stills[active];
    stills.forEach((link, i) => {
      const offset = (i - active + total) % total;
      const place = offset === 0 ? 'current' : offset === 1 ? 'next' : offset === total - 1 ? 'previous' : '';
      link.hidden = !place;
      link.dataset.place = place;
    });
    const label = screen.dataset.label;
    const number = document.createElement('b');
    number.textContent = (active + 1) + ' / ' + total;
    enlarge.querySelector('span').replaceChildren(number, label);
    enlarge.setAttribute('aria-label', 'Agrandir la capture — ' + label);
    if (full || viewer.open) {
      $('#capture-label').replaceChildren(number.cloneNode(true), label);
      const large = viewer.querySelector('img');
      large.alt = screen.querySelector('img').alt;
      large.src = screen.href;
      if (!viewer.open) viewer.showModal();
    }
  }
  showCapture(0);
  $('.preview .viewer-nav').hidden = false;
  stills.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      showCapture(i, true);
    });
  });
  enlarge.addEventListener('click', () => showCapture(active, true));
  all('button[data-step]').forEach(button => button.addEventListener('click', () => {
    showCapture(active + Number(button.dataset.step));
  }));
  for (const group of [gallery, viewer]) {
    group.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      showCapture(active + (event.key === 'ArrowLeft' ? -1 : 1));
      if (event.target.closest('.capture')) stills[active].focus({preventScroll:true});
    });
    let gesture;
    group.addEventListener('touchstart', event => {
      gesture = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    group.addEventListener('touchcancel', () => { gesture = null; });
    group.addEventListener('touchend', event => {
      if (!gesture || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - gesture.clientX;
      const dy = event.changedTouches[0].clientY - gesture.clientY;
      gesture = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) showCapture(active + (dx < 0 ? 1 : -1));
    }, {passive:true});
  }
  viewer.addEventListener('close', () => {
    if (document.activeElement === document.body) enlarge.focus({preventScroll:true});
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
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/24939-sternocleidomastoid-scm-muscle'
    },
    coeur: {
      title: 'Le cœur', group: 'Circulation',
      text: 'Les valves s’ouvrent puis se referment pour empêcher le sang de revenir en arrière. Le ventricule droit l’envoie aux poumons. Le gauche propulse le sang riche en oxygène dans l’aorte, vers les organes.',
      source: 'NHLBI', url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow'
    },
    cerveau: {
      title: 'Le cerveau', group: 'Système nerveux',
      text: 'Attraper une balle, c’est transformer ce que tu vois en un geste précis. Ton cerveau interprète l’image et commande le mouvement. À l’arrière, sous les hémisphères, le cervelet aide à coordonner ce geste.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/22638-brain'
    },
    poumons: {
      title: 'Les poumons', group: 'Respiration',
      text: 'Suis les branches des bronches jusqu’aux minuscules sacs d’air, les alvéoles. Là, l’oxygène traverse une fine paroi pour rejoindre le sang. Le dioxyde de carbone fait le chemin inverse avant que tu expires.',
      source: 'NHLBI', url: 'https://www.nhlbi.nih.gov/health/lungs/respiratory-system'
    },
    oeil: {
      title: 'L’œil', group: 'Vision',
      text: 'Tu vois ici les couches de la rétine. Au fond de ton œil, les cônes et les bâtonnets captent la lumière et la convertissent en signaux électriques. Le nerf optique les transmet au cerveau.',
      source: 'National Eye Institute', url: 'https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work'
    },
    rein: {
      title: 'Le rein', group: 'Système urinaire',
      text: 'Regarde le creux du rein. Par les vaisseaux, le sang arrive puis repart, tandis que le tube qui descend emporte l’urine. À l’intérieur, environ un million de minuscules unités, les néphrons, filtrent le sang et récupèrent l’eau dont ton corps a besoin.',
      source: 'NIDDK', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work'
    },
    estomac: {
      title: 'L’estomac', group: 'Digestion',
      text: 'Après une bouchée, les muscles de ton estomac brassent les aliments avec de l’acide et des enzymes. Cette bouillie, le chyme, passe par petites quantités dans l’intestin grêle.',
      source: 'NIDDK', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works'
    },
    foie: {
      title: 'Le foie', group: 'Digestion',
      text: 'La vésicule biliaire, logée sous le foie, garde en réserve la bile que le foie produit pour aider à digérer les graisses. Le foie stocke aussi du glucose sous forme de glycogène.',
      source: 'Johns Hopkins Medicine', url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/liver-anatomy-and-functions'
    },
    oreille: {
      title: 'L’oreille interne', group: 'Audition et équilibre',
      text: 'La spirale en forme d’escargot, c’est la cochlée. Elle transforme les vibrations sonores en messages nerveux. À côté, les trois boucles des canaux semi-circulaires détectent les rotations de ta tête et participent à ton équilibre.',
      source: 'NIDCD', url: 'https://www.nidcd.nih.gov/health/balance-disorders'
    },
    frontal: {
      title: 'L’os frontal', group: 'Crâne', point: [48, 12.5],
      text: 'Cet os protège l’avant du cerveau et forme une partie du toit des deux orbites. Sur le dessus du crâne, les lignes en zigzag sont les sutures qui unissent les os entre eux.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/skull-anatomy'
    },
    mandibule: {
      title: 'La mandibule', group: 'Mâchoire', point: [52, 53],
      text: 'Essaie de dire « ah ». La mâchoire qui descend est la mandibule. Elle porte les dents du bas et s’articule avec le crâne de chaque côté, juste devant les oreilles.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/skull-anatomy'
    },
    vertebres: {
      title: 'Les vertèbres cervicales', group: 'Colonne vertébrale', point: [53, 69],
      text: 'Sept vertèbres soutiennent ta tête. Les deux premières ont même un nom. L’atlas porte le crâne et l’axis offre un pivot qui permet de tourner la tête pour dire non.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/diseases/22278-cervical-spine'
    },
    cortex: {
      title: 'Le cortex cérébral', group: 'Système nerveux', point: [57, 16],
      text: 'Suis les plis à la surface du cerveau. Ils permettent à une grande surface de cortex de tenir dans le crâne. Différentes régions interviennent quand tu lis un mot, le prononces ou le reconnais.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/23083-cerebrum'
    },
    fibres: {
      title: 'Les nerfs du visage', group: 'Système nerveux', point: [46, 41],
      text: 'Tu sens le vent sur ta joue, puis tu souris. Des fibres sensitives portent la sensation vers le cerveau. Des fibres motrices transmettent aux muscles l’ordre de bouger.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/22584-nerves'
    },
    moelle: {
      title: 'La moelle épinière', group: 'Système nerveux', point: [56.5, 68],
      text: 'Protégée par la colonne vertébrale, la moelle épinière fait circuler des messages entre le cerveau et le reste du corps. Certains réflexes se déclenchent directement à son niveau.',
      source: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/21946-spinal-cord'
    },
    sang: {
      title: 'Le sang', group: 'Circulation',
      text: 'Dans le plasma circulent des globules rouges qui transportent l’oxygène, des globules blancs qui contribuent à la défense du corps et des plaquettes qui aident à arrêter les saignements.',
      source: 'American Society of Hematology', url: 'https://www.hematology.org/resources/patients/blood-basics'
    }
  };

  const engine = AnatomiasQuiz;
  const layers = {
    muscles: ['temporal', 'masseter', 'cou'],
    squelette: ['frontal', 'mandibule', 'vertebres'],
    nerfs: ['cortex', 'fibres', 'moelle']
  };
  const labels = {
    temporal: 'Temporal', masseter: 'Masséter', cou: 'Muscle du cou',
    frontal: 'Os frontal', mandibule: 'Mandibule', vertebres: 'Cervicales',
    cortex: 'Cortex', fibres: 'Nerfs', moelle: 'Moelle épinière'
  };
  const names = {muscles: 'Les muscles', squelette: 'Le squelette', nerfs: 'Les nerfs'};
  const nameOf = key => names[key] || topics[key].title;
  const atlas = {"coeur": "atlas/coeur-detail.webp", "poumons": "atlas/respiration.webp", "cerveau": "atlas/cerveau-detail.webp", "rein": "atlas/rein-detail.webp", "oreille": "atlas/oreille-interne.png", "oeil": "atlas/retine.png", "foie": "atlas/foie.png", "estomac": "atlas/estomac.png"};
  const asset = key => atlas[key] || 'assets/' + ({muscles: 'portrait-m', sang: 'circulation'}[key] || key) + '.webp';
  const face = $('.portrait');
  const pins = all('.pin');
  const layerButtons = all('[data-layer]');
  function setLayer(layer) {
    face.dataset.active = layer;
    const intro = document.querySelector('.atlas-intro');
    if (intro) {
      const captions = {
        muscles:['Quand tu mâches,','quel muscle se contracte ?', 'Pose deux doigts sur ta joue et serre doucement les dents. Tu sens ce relief ? Sélectionne le repère qui correspond à ce relief.'],
        squelette:['Quand tu ouvres la bouche,','quel os bouge ?', 'Ouvre puis referme la bouche. Observe quelle partie de ta mâchoire se déplace et retrouve son nom sur le dessin.'],
        nerfs:['Un effleurement sur la joue…','qui le perçoit ?', 'Du visage au cerveau, suis le trajet des messages nerveux. Touche un repère et découvre le rôle de chaque structure.']
      };
      const [title,accent,description] = captions[layer];
      const em = document.createElement('em');
      em.textContent = accent;
      intro.querySelector('h2').replaceChildren(title,document.createElement('br'),em);
      intro.querySelector('.atlas-copy').textContent = description;
    }
    layerButtons.forEach(b => b.setAttribute('aria-pressed', b.dataset.layer === layer));
    all('.portrait img').forEach(img => { img.hidden = (img.dataset.layerName || 'muscles') !== layer; });
    layers[layer].forEach((key, i) => {
      const pin = pins[i];
      const [x,y] = topics[key].point;
      pin.style.setProperty('--pin-x', x + '%');
      pin.style.setProperty('--pin-y', y + '%');
      pin.dataset.view = key;
      pin.querySelector('span').textContent = labels[key];
    });
  }
  layerButtons.forEach(b => b.addEventListener('click', () => setLayer(b.dataset.layer)));
  setLayer('muscles');

  // Do not mix the responsive test page with the visitor's progress.
  const storageKey = 'anatomias.progress.v1';
  let persistent = !new URLSearchParams(location.search).has('apercu');
  let saved;
  try { saved = persistent && JSON.parse(localStorage.getItem(storageKey)); }
  catch { persistent = false; }
  const visited = new Set(engine.organs.filter(id => Array.isArray(saved?.visited) && saved.visited.includes(id)));
  const records = {};
  for (const id of [...engine.themes, 'zoom', 'mixed', 'challenge']) {
    const n = saved?.records?.[id];
    if (Number.isInteger(n) && n >= 0 && n <= 5) records[id] = n;
  }
  let daily = saved?.daily;
  function save() {
    if (!persistent) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({visited: [...visited], records, daily}));
    } catch { persistent = false; }
  }
  function showVisited() {
    $('#visited-count').textContent = visited.size + ' / 8 ' + (visited.size === 1 ? 'exploré' : 'explorés');
    all('.discovery i').forEach((b, i) => b.classList.toggle('lit', i < visited.size));
    all('.organ').forEach(card => {
      const seen = visited.has(card.dataset.view);
      card.classList.toggle('visited', seen);
      card.querySelector('use').setAttribute('href', seen ? '#tick' : '#plus');
      card.setAttribute('aria-label', nameOf(card.dataset.view) + (seen ? ', déjà exploré' : ''));
    });
  }
  showVisited();

  const sheet = $('#detail');
  const illustration = $('.illustration');
  const marker = illustration.querySelector('i');
  const next = $('#next-view');
  const playTopic = $('#start-view');
  function openView(key, fromQuiz = false) {
    const topic = topics[key];
    const layer = Object.keys(layers).find(id => layers[id].includes(key));
    const series = layer ? layers[layer] : Object.keys(atlas);
    const nextKey = series[(series.indexOf(key) + 1) % series.length];
    $('#system').textContent = topic.group;
    $('#name').textContent = topic.title;
    $('#story').textContent = topic.text;
    $('.source').href = topic.url;
    $('.source').textContent = 'Source · ' + topic.source;
    illustration.classList.toggle('face', !!layer);
    illustration.querySelector('img').src = asset(layer || key);
    marker.hidden = !layer;
    if (layer) {
      marker.style.left = topic.point[0] + '%';
      marker.style.top = topic.point[1] + '%';
    } else if (engine.organs.includes(key) && !visited.has(key)) {
      visited.add(key);
      showVisited();
      save();
    }
    next.hidden = fromQuiz;
    next.querySelector('span').textContent = layer ? 'Repère suivant' : 'Organe suivant';
    next.onclick = () => openView(nextKey);
    playTopic.querySelector('span').textContent = fromQuiz ? 'Retour au quiz' : 'Jouer au quiz · 5 questions';
    playTopic.onclick = () => {
      sheet.close();
      if (!fromQuiz) start(layer || key);
    };
    if (!sheet.open) sheet.showModal();
    else sheet.querySelector('.dismiss').focus({preventScroll:true});
    sheet.scrollTop = 0;
  }
  all('[data-view]').forEach(button => button.addEventListener('click', () => openView(button.dataset.view)));

  all('dialog').forEach(dialog => {
    dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });

  const picker = $('#picker');
  const choices = $('#choices');
  const quiz = $('#quiz');
  const answers = $('.answers');
  const question = $('#question');
  const feedback = $('#feedback');
  const advance = $('#continue');
  const review = $('#review');
  const replay = $('#replay');
  const invite = $('#quiz-invite');
  const pitch = invite.querySelector('p');
  const revisionPitch = pitch.textContent;
  const explain = $('#explain');
  const vessel = $('.vessel');
  const lens = $('.lens');
  const picture = $('.lens img');
  const clue = $('#clue');
  const hint = $('.hint');
  const medal = $('.medal');
  const played = new Set(), zoomed = new Set(), scenesPlayed = new Set();
  const sessions = new Map();
  let game;

  $('#themes').addEventListener('click', () => {
    choices.replaceChildren();
    for (const id of engine.themes) {
      const row = document.createElement('button');
      const thumbnail = document.createElement('img');
      thumbnail.src = asset(id);
      thumbnail.alt = '';
      const progress = document.createElement('small');
      const session = sessions.get(id);
      const resume = session && session.position < session.round.length && session.picks.length;
      progress.textContent = resume ? 'Reprendre' : id in records ? 'Record · ' + records[id] + ' / 5' : '5 questions';
      if (records[id] === 5) row.classList.add('perfect');
      row.append(thumbnail, document.createTextNode(nameOf(id)), progress);
      row.addEventListener('click', () => {
        picker.close();
        start(id);
      });
      choices.append(row);
    }
    $('#storage-note').textContent = persistent
      ? 'Tes meilleurs scores restent sur cet appareil.'
      : 'Tes scores restent disponibles tant que la page est ouverte.';
    picker.showModal();
    picker.scrollTop = 0;
  });

  // Preserve a round when visitors move from a question to the atlas or another game.
  function start(key, focus = true, errors) {
    const day = engine.dayNumber();
    const previous = sessions.get(key);
    if (previous && previous.position < previous.round.length && key !== 'review' && (key !== 'daily' || previous.day === day)) {
      game = previous;
    } else {
      let round, picks = [], position = 0;
      if (key === 'daily') {
        round = engine.daily(day);
        if (daily?.day === day && Array.isArray(daily.picks) && daily.picks.length <= round.length &&
            daily.picks.every((value, i) => round[i].choices.includes(value))) {
          picks = daily.picks.slice();
          position = daily.done && picks.length === round.length ? round.length :
            daily.position === picks.length && picks.length < round.length ? picks.length : Math.max(0, picks.length - 1);
        }
      } else if (key === 'zoom') round = engine.zoom(zoomed);
      else if (key === 'mixed') round = engine.mixed(played);
      else if (key === 'challenge') round = engine.challenge(scenesPlayed);
      else if (key === 'review') round = engine.review(errors);
      else round = engine.themed(key);
      game = {key, round, picks, position, day, hinted: new Set()};
      sessions.set(key, game);
    }
    render(focus);
  }

  const backdrops = {'Le dernier métro':'metro', 'La première bouchée':'pizza', 'Au premier rang':'concert', 'Cap sur le sommet':'sommet'};
  function showScene(item, answered) {
    const backdrop = item?.scene && !answered && game.key === 'challenge' ? backdrops[item.scene] : '';
    vessel.dataset.scene = backdrop || '';
    vessel.dataset.head = String(!backdrop && ['muscles','squelette','nerfs'].includes(item?.key));
    const blood = !backdrop && item?.key === 'sang';
    const mystery = !!item?.clue && !answered;
    const helped = game.hinted.has(game.position);
    vessel.classList.toggle('still', !blood);
    vessel.classList.toggle('mystery', mystery);
    vessel.querySelector('canvas').hidden = !blood;
    medal.hidden = !!item;
    lens.hidden = !item || blood;
    hint.hidden = !mystery || helped;
    clue.hidden = !mystery || !helped;
    if (!clue.hidden) clue.textContent = item.clue;
    if (lens.hidden || backdrop) return;
    const url = asset(item.key);
    if (picture.getAttribute('src') !== url) {
      // Hide the previous organ while the new image decodes on a slow connection.
      picture.style.visibility = 'hidden';
      picture.onload = () => { picture.style.visibility = ''; };
      picture.src = url;
    }
    picture.alt = mystery ? 'Détail à identifier. Demande un indice pour une description.' : 'Illustration · ' + nameOf(item.key);
    const scale = mystery ? (helped ? 1.65 : 3.25) : 1;
    const x = mystery ? Math.max(-35, Math.min(35, 50 - item.x)) : 0;
    const y = mystery ? Math.max(-35, Math.min(35, 50 - item.y)) : 0;
    picture.style.transform = 'scale(' + scale + ') translate(' + x + '%, ' + y + '%)';
  }

  function showTitle() {
    const {key} = game;
    const themed = engine.themes.includes(key);
    const name = themed ? nameOf(key) : '';
    $('#quiz-kicker').textContent = ({
      daily: new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'}),
      zoom: 'Jeu d’observation',
      challenge: game.round[0]?.scene,
      mixed: 'Tous les thèmes',
      review: 'Deuxième chance'
    })[key] || 'Quiz par thème';
    const words = themed ? [name.substring(0, name.indexOf(' ') + 1), name.substring(name.indexOf(' ') + 1)] :
      ({daily:['À toi ', 'de jouer'], challenge:['Défi ', 'express'], zoom:['Zoom ', 'mystère'], mixed:['Série ', 'surprise'], review:['Tes ', 'révisions']})[key];
    const emphasis = document.createElement('em');
    emphasis.textContent = words[1];
    $('#quiz-title').replaceChildren(words[0], emphasis);
    all('.modes [data-start]').forEach(button => button.setAttribute('aria-pressed', button.dataset.start === key));
    $('#themes').classList.toggle('active', themed);
    const instruction = document.querySelector('.challenge-caption');
    if (instruction) instruction.textContent = key === 'challenge'
      ? 'Suis l’histoire en cinq questions. Après chaque réponse, découvre ce qui se passe dans ton corps.'
      : key === 'zoom' ? 'Quel organe se cache derrière ce détail ? Demande un indice si tu hésites.'
      : key === 'daily' ? 'Cinq questions par série, avec une explication après chaque choix. Essaie le « Défi express » pour explorer une scène de la vie quotidienne.'
      : key === 'review' ? 'Une autre chance de répondre aux questions qui t’ont fait hésiter.'
      : 'Choisis ta réponse et regarde l’explication. Tu peux ouvrir une fiche sans perdre ta partie.';
  }
  function report() {
    const {key, round, picks} = game;
    const errors = round.filter((item, i) => item.correct !== picks[i]);
    const score = round.length - errors.length;
    const perfect = errors.length === 0;
    pitch.textContent = perfect && round.length === 5
      ? 'Envie d’un autre défi ? Dans l’appli, explore le corps en 3D et poursuis les quiz hors ligne.'
      : revisionPitch;
    if (key !== 'review' && key !== 'daily') {
      records[key] = Math.max(score, records[key] || 0);
      save();
    }
    medal.querySelector('span').textContent = score + ' / ' + round.length;
    medal.style.setProperty('--score', score / round.length * 360 + 'deg');
    $('#counter').textContent = 'Résultat';
    question.textContent = score + ' / ' + round.length + (perfect ? ' · Sans faute !' : ' · Série terminée');
    const count = errors.length;
    feedback.textContent = key === 'daily' ? 'Un nouveau défi t’attend demain.' :
      key === 'review' ? (perfect ? 'Tu as corrigé toutes tes erreurs.' : '') :
      'Ton record est de ' + records[key] + ' sur 5.';
    (replay.querySelector('span') || replay).textContent = key === 'challenge' ? 'Défi suivant' : 'Rejouer';
    review.hidden = perfect;
    review.onclick = () => start('review', true, errors);
    (review.querySelector('span') || review).textContent = count > 1 ? 'Revoir mes erreurs' : 'Revoir mon erreur';
  }
  // Match a correction to the most relevant landmark in each view.
  function relatedView(item) {
    const landmark = {
      muscles0:'masseter', muscles1:'temporal', muscles2:'temporal', muscles3:'cou', muscles4:'masseter',
      squelette0:'frontal', squelette1:'mandibule', squelette2:'vertebres', squelette3:'vertebres', squelette4:'frontal',
      nerfs0:'cortex', nerfs1:'fibres', nerfs2:'fibres', nerfs3:'moelle', nerfs4:'cortex'
    };
    return item.view || landmark[item.id] || item.key;
  }
  function render(focus) {
    const {round, position, picks} = game;
    const item = round[position];
    const answered = !!picks[position];
    showTitle();
    showScene(item, answered);
    answers.replaceChildren();
    feedback.textContent = '';
    advance.hidden = !item || !answered;
    review.hidden = true;
    explain.hidden = true;
    replay.hidden = invite.hidden = !!item;
    const meter = $('#exercise .meter');
    meter.replaceChildren();
    round.forEach((card, i) => {
      const bar = document.createElement('i');
      if (picks[i]) bar.className = picks[i] === card.correct ? 'lit' : 'miss';
      else if (i === position) bar.className = 'now';
      meter.append(bar);
    });
    if (!item) report();
    else {
      $('#counter').textContent = 'Question ' + (position + 1) + ' sur ' + round.length;
      question.textContent = item.prompt;
      item.choices.forEach((choice, i) => {
        const button = document.createElement('button');
        const letter = document.createElement('b');
        letter.textContent = 'ABCD'[i];
        button.append(letter, document.createTextNode(choice));
        if (answered) {
          button.disabled = true;
          if (choice === item.correct) button.className = 'correct';
          else if (choice === picks[position]) button.className = 'wrong';
        } else button.addEventListener('click', () => choose(item, choice));
        answers.append(button);
      });
      if (answered) {
        const ok = item.correct === picks[position];
        const prefix = document.createElement('strong');
        prefix.className = ok ? 'hit' : 'miss';
        prefix.textContent = ok ? 'Bonne réponse ! ' : 'Réponse ' + 'ABCD'[item.choices.indexOf(item.correct)] + ' · ' + item.correct + '. ';
        feedback.append(prefix, item.why);
        if (item.reference) {
          const link = document.createElement('a');
          link.dataset.quizSource = '';
          link.href = item.reference[1];
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.title = 'Consulter la source dans un nouvel onglet';
          const label = document.createElement('u');
          label.textContent = 'Source · ' + item.reference[0];
          link.append(label);
          feedback.append(' ', link);
        }
        advance.querySelector('span').textContent = position === round.length - 1 ? 'Voir mon score' : 'Question suivante';
        explain.hidden = false;
        explain.onclick = () => openView(relatedView(item), true);
      }
    }
    if (focus) {
      question.focus({preventScroll:true});
      const target = matchMedia('(max-width:760px)').matches && innerHeight < (item ? 630 : 710) ? vessel : quiz;
      target.scrollIntoView({block:'start'});
    }
  }
  function rememberDay() {
    if (game.key !== 'daily') return;
    daily = {day: game.day, picks: game.picks.slice(), position: game.position, done: game.position === game.round.length};
    save();
  }
  function choose(item, choice) {
    if (game.round[game.position] !== item || game.picks[game.position]) return;
    if (!game.position) window.ovnisAudience?.quizStart?.();
    game.picks.push(choice);
    if (!item.clue && !item.scene) played.add(item.id);
    rememberDay();
    render(false);
    advance.focus({preventScroll:true});
    $('.game-actions').scrollIntoView({block:'nearest'});
  }
  hint.addEventListener('click', () => {
    game.hinted.add(game.position);
    showScene(game.round[game.position], false);
    question.focus({preventScroll:true});
    clue.scrollIntoView({block:'nearest'});
  });
  replay.addEventListener('click', () => {
    start(game.key === 'zoom' || game.key === 'challenge' || engine.themes.includes(game.key) ? game.key : 'mixed');
  });
  advance.addEventListener('click', () => {
    if (!game.picks[game.position]) return;
    game.position++;
    rememberDay();
    render(true);
    // Count only a newly completed round. Restoring a saved score is not a new game.
    if (game.position === game.round.length) window.ovnisAudience?.quizResult?.();
  });
  all('[data-start]').forEach(button => button.addEventListener('click', event => {
    event.preventDefault();
    start(button.dataset.start);
  }));
  start('daily', false);
  $('#exercise').hidden = false;
})();
