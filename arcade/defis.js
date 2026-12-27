/* Game OverTime — web challenges. No accounts, network calls or persistent player data. */
(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const byId = id => document.getElementById(id);
  const room = byId('playroom');
  if (!room.showModal) return;
  const section = byId('defis');
  const mode = section.dataset.edition;
  const title = byId('arcade-title');
  let gameTitle = title.textContent;
  const canvas = byId('scene');
  const gameButton = section.querySelector('[data-launch="' + mode + '"]');
  const quizButton = section.querySelector('[data-launch="quiz"]');
  const caption = button => button.querySelector('.launch-action span');
  const audioBtn = byId('arc-audio');
  const pause = byId('pause');
  const overlay = byId('pause-overlay');
  const resume = byId('unpause');
  const pauseLabel = byId('ready');
  // The daily selection rolls over at midnight in Paris, including summer time.
  const parisDate = new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris'}).format(new Date());
  const [day,month,year] = parisDate.split('/').map(Number);
  const startOfDay = Number.isFinite(year) ? Math.floor(Date.UTC(year, month - 1, day) / 86400000) : Math.floor(Date.now() / 86400000);
  const medals = {game: null, quiz: null};
  const actionButtons = Array.from(room.querySelectorAll('[data-do]'));
  const progress = Array.from(room.querySelectorAll('.round-track i'));
  const options = byId('options');
  const next = byId('advance');
  const lifeline = byId('lifeline');
  const topic = byId('quiz-topic');
  const clueBox = topic.parentElement;
  byId('round-no').after(lifeline);
  const question = byId('prompt');
  const explanation = byId('explanation');
  const share = byId('challenge');
  const best = byId('best');
  const review = byId('review');
  const mistakes = byId('mistakes');
  let scoreType, shareLink, shareText;
  let audio, output, soundOn = false;

  // Audio is synthesized only after an explicit opt-in.
  const signals = {
    star: [880,1320], jump: [320,480], lane: [250], hit: [160,95],
    correct: [524,660,784], wrong: [280,210], win: [524,660,784,1048],
    over: [392,330,247], start: [440,880]
  };
  function sound(id, delay=0) {
    if (!soundOn || !audio) return;
    if (audio.state === 'suspended' || audio.state === 'interrupted') audio.resume().catch(() => {});
    const onset = audio.currentTime + delay;
    signals[id].forEach((frequency,i) => {
      const t = onset + i * .075;
      const note = audio.createOscillator(), gain = audio.createGain();
      note.type = 'triangle';
      note.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.linearRampToValueAtTime(.085,t+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
      note.connect(gain); gain.connect(output);
      note.start(t); note.stop(t+.15);
    });
  }
  const Audio = window.AudioContext || window.webkitAudioContext;
  audioBtn.hidden = !Audio;
  audioBtn.onclick = event => {
    // A pointer click must not steal the next Space jump.
    if (event.detail && room.dataset.view==='game' && !pause.hidden) focusOn(title);
    try {
      if (!audio) audio = new Audio();
      soundOn = !soundOn;
      if (soundOn) {
        output = audio.createGain();
        output.connect(audio.destination);
      } else {
        // Fade out pending notes too, including a scheduled end jingle.
        const old = output;
        old.gain.linearRampToValueAtTime(0,audio.currentTime+.008);
        setTimeout(() => old.disconnect(),50);
        output = null;
      }
      audioBtn.setAttribute('aria-pressed',String(soundOn));
      audioBtn.querySelector('span').textContent = soundOn ? 'ON' : 'OFF';
      sound('star');
    } catch { soundOn = false; audioBtn.hidden = true; }
  };
  function changeView(view, name) {
    room.dataset.view = view;
    title.textContent = name;
    byId('play-quiz').hidden = view !== 'quiz';
    byId('play-game').hidden = view !== 'game';
    byId('scorecard').hidden = view !== 'result';
    pause.hidden = view !== 'game';
    if (!room.open) room.showModal();
    room.scrollTop = 0;
  }
  function focusOn(element) {
    element.focus({preventScroll:true});
  }
  // One card from each of five categories. Never send answers or a player ID.
  // Freeze the first five entries of every deck for links shared before v2.
  function shuffled(items, seed) {
    const list = items.slice();
    let x = Math.imul(seed+17, 0x9e3779b1) >>> 0;
    for (let i=list.length-1;i>0;i--) {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
      const j = (x >>> 0) % (i+1);
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  let pack = startOfDay, index = 0, correct = 0, round = 0;
  let cards, inQuiz = false, answered = false, legacy = false;
  let jokerAt = -1, picks = [], streak = 0, longest = 0;
  function pickCards() {
    return tr(window.retroQuestions, window.retroQuestionsEN).map((group, i) => {
      if (legacy) return shuffled(group.slice(0,5), Math.floor(pack/5)+i*991)[(pack+round)%5];
      // Alternate close-ups and silhouettes. Each ten-round cycle covers all 50 cards.
      const offset = (pack + round) % 10;
      const half = ((offset + i) % 2) * 5;
      const seed = Math.floor(pack/10)*41 + i*991 + half;
      return shuffled(group.slice(half,half+5),seed)[Math.floor(offset/2)];
    });
  }
  function labels() {
    const groups = tr(['Silhouette','Jeux cultes','Matériel','Culture rétro','En pratique'],
      ['Silhouette','Classics','Hardware','Retro trivia','Hands-on']);
    if (cards[index][5]) groups[0] = tr('Gros plan','Close-up');
    if (index===4 && /^@[^.]/.test(cards[index][0])) groups[4] = tr('Dernier défi','Final challenge');
    topic.textContent = groups[index];
    lifeline.disabled = answered || jokerAt >= 0;
    lifeline.textContent = jokerAt < 0 ? tr('Joker 50/50','50/50 lifeline') : tr('Joker utilisé','Lifeline used');
    lifeline.setAttribute('aria-label', jokerAt < 0 ?
      tr('Joker 50/50, éliminer une mauvaise réponse une fois par série','50/50 lifeline, remove one wrong answer per round') :
      lifeline.textContent);
    byId('total-correct').setAttribute('aria-label', tr('Bonnes réponses, ','Correct answers, ')+correct+'/5');
  }
  const orderFor = answers => shuffled(answers, pack*13+round*5+index);
  lifeline.onclick = () => {
    if (jokerAt>=0 || answered || !inQuiz) return;
    jokerAt=index;
    const answers=cards[index][2];
    const remove=answers[1+(pack+round+index)%2];
    const wrong=options.children[orderFor(answers).indexOf(remove)];
    wrong.classList.add('out');
    wrong.disabled=true;
    labels();
    focusOn(options.querySelector('button:not(:disabled)'));
  };
  function verdictText(hit, answer) {
    return hit ? tr('Bien vu ! ', 'Nice one! ') :
      tr('La bonne réponse était « ' + answer + ' ». ', 'The correct answer was “' + answer + '”. ');
  }
  function nextLabel() { return index === 4 ? tr('Voir mon score', 'See my score') : tr('Question suivante →', 'Next question →'); }
  function roundLabel() {
    byId('round-no').textContent = 'Question ' + (index + 1) + tr(' sur 5',' of 5');
    caption(quizButton).textContent = tr('Continuer · ', 'Continue · ') + (index+1) + '/5';
  }
  function replayLabel() { caption(quizButton).textContent = tr('Rejouer · ', 'Play again · ') + correct + '/5'; }
  function launchQuiz() {
    changeView('quiz', tr('Quiz rétro', 'Retro quiz'));
    if (!inQuiz) {
      cards = pickCards();
      correct = streak = longest = 0;
      jokerAt = -1;
      picks = [];
      index = 0;
      progress.forEach(e=>e.className='');
      inQuiz = true;
      showQuestion();
    } else {
      focusOn(answered ? explanation : question);
      if (answered) next.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function showQuestion() {
    const [clue, text, choices, , alternative, zoom] = cards[index];
    answered = false;
    roundLabel();
    labels();
    byId('total-correct').textContent = correct + ' / 5';
    progress[index].className = 'active';
    const img = byId('clue-image'), symbol = byId('clue-sign');
    const hasImage = !clue.startsWith('@');
    img.onerror = null;
    img.removeAttribute('src');
    img.hidden = !hasImage;
    clueBox.className = 'clue' + (zoom?' detail':alternative?' mystery':'');
    if(zoom) {
      img.style.setProperty('--fx', zoom[0]+'%');
      img.style.setProperty('--fy', zoom[1]+'%');
      img.style.setProperty('--magnify', (zoom[2] || 180)+'%');
    }
    symbol.setAttribute('aria-hidden','true');
    symbol.textContent = hasImage ? '' : clue.slice(1);
    question.textContent = text;
    if (hasImage) {
      img.alt = alternative || '';
      img.onerror = () => {
        if (cards[index][0]!==clue) return;
        img.hidden = true;
        clueBox.className = 'clue fallback';
        symbol.textContent = answered && alternative ? choices[0] : tr('Indice','Clue');
        if (alternative) question.textContent = alternative + ' ' + text;
        question.removeAttribute('aria-describedby');
      };
      img.src = 'assets/' + clue + '.webp';
    }
    if (!hasImage) {
      symbol.removeAttribute('aria-hidden');
      question.setAttribute('aria-describedby', 'clue-sign');
    } else if (alternative) question.setAttribute('aria-describedby', 'clue-image');
    else question.removeAttribute('aria-describedby');
    options.replaceChildren();
    byId('solution').hidden = true;
    const order = orderFor(choices);
    order.forEach((value,i) => {
      const btn = document.createElement('button'), letter = document.createElement('span');
      btn.type = 'button';
      btn.className = 'option';
      letter.textContent = 'ABC'[i];
      letter.setAttribute('aria-hidden','true');
      btn.append(letter,document.createTextNode(value));
      btn.onclick = () => choose(btn, value===choices[0], order.indexOf(choices[0]));
      options.append(btn);
    });
    room.scrollTop = 0;
    focusOn(question);
  }
  function choose(button, hit, answerIndex) {
    if (answered || button.disabled) return;
    window.ovnisAudience?.arcade?.('retro_start');
    answered = true;
    picks[index] = Array.from(options.children).indexOf(button);
    streak = hit ? streak+1 : 0;
    longest = Math.max(longest,streak);
    const [, , answers, reason, mystery] = cards[index];
    if (mystery) {
      const img = byId('clue-image');
      clueBox.classList.remove('mystery','detail');
      clueBox.classList.add('revealed');
      img.alt = answers[0];
      byId('clue-sign').textContent = img.hidden ? answers[0] : '';
    }
    for (const b of options.children) {
      b.setAttribute('aria-disabled','true');
      b.tabIndex = -1;
    }
    const answer = options.children[answerIndex];
    answer.classList.add('correct');
    answer.firstChild.textContent = '✓';
    if (hit) correct++;
    else {
      button.classList.add('wrong');
      button.firstChild.textContent = '×';
    }
    labels();
    sound(hit ? 'correct' : 'wrong');
    byId('total-correct').textContent = correct + ' / 5';
    progress[index].className = hit ? 'hit' : 'miss';
    const verdict = document.createElement('strong');
    verdict.textContent = verdictText(hit, answers[0]);
    if (!hit) verdict.className = 'retry';
    explanation.replaceChildren(verdict,document.createTextNode(reason));
    byId('solution').hidden = false;
    next.textContent = nextLabel();
    focusOn(explanation);
    if (next.getBoundingClientRect().bottom > room.getBoundingClientRect().bottom - 8)
      room.scrollTop = room.scrollHeight;
  }
  next.onclick = () => {
    if (!answered) return;
    if (index < 4) { index++; showQuestion(); return; }
    inQuiz = false;
    replayLabel();
    const award = tr(
      ['Premier essai','En route','Sur la bonne piste','Bon réflexe','Presque parfait','Sans faute !'],
      ['First try','Off the mark','On the right track','Nice work','Almost perfect','Perfect score!']
    )[correct];
    showScore('quiz',correct,award,(legacy?'#quiz-':'#quiz-v2-')+pack+'-'+round);
    if (legacy) {legacy=false; pack=startOfDay; round=0;}
    else if (++round===10) {round=0;pack=(pack+10)%100000;}
  };

  let game, state = 'idle', frame = 0, previous = 0, countdown = 0;
  let track = null;
  const lives = byId('lives'), speedometer = byId('pace');
  function freshTrack() {
    // Change the opening move too. Sharing and rematches keep the same seed.
    const options = mode==='saut' ? 3 : 2;
    const seed = Math.floor(Math.random()*99996);
    return track!==null && seed%options===track%options ? (seed+1)%99996 : seed;
  }
  function report(points, hearts, seconds, speed) {
    const pace = speed.toFixed(1);
    const gear = String(1 + Math.min(3,Math.floor((40-seconds)/10)));
    if (speedometer.dataset.gear!==gear) speedometer.dataset.gear = gear;
    if (speedometer.getAttribute('aria-valuenow') !== pace) {
      speedometer.setAttribute('aria-valuenow',pace);
      speedometer.textContent = '×' + tr(pace.replace('.',','), pace);
    }
    byId('points').textContent = points + (points===1 ? ' pt':' pts');
    byId('remaining').textContent = seconds + ' s';
    lives.setAttribute('aria-label',hearts + tr(hearts>1 ? ' vies' : ' vie', hearts===1 ? ' life' : ' lives'));
    Array.from(lives.children).forEach((e,i)=>e.classList.toggle('lost',i>=hearts));
  }
  function stopFrame() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function tick(now) {
    const elapsed = Math.min(.09,Math.max(0,(now-previous)/1000));
    previous = now;
    if (state === 'count') {
      countdown -= elapsed;
      pauseLabel.textContent = String(Math.max(1,Math.ceil(countdown/.73)));
      if (countdown <= 0) {
        overlay.hidden = true;
        state = 'running';
        window.ovnisAudience?.arcade?.('game_start');
        sound('start');
      }
    } else if (state === 'running') {
      const result = game.advance(elapsed);
      if (result) {
        state = 'end';
        caption(gameButton).textContent = tr('Rejouer', 'Play again');
        showScore('game',result.points,result.finished?tr('Arrivée !', 'Finish line!'):tr('Fin de partie', 'Game over'),'#arcade-'+track,result.finished);
        return;
      }
    } else return;
    frame = requestAnimationFrame(tick);
  }
  function countIn(seconds) {
    stopFrame();
    state = 'count';
    resume.textContent = tr('Reprendre', 'Resume');
    pause.hidden = false;
    overlay.hidden = false;
    overlay.classList.add('countdown');
    resume.hidden = true;
    countdown = seconds;
    previous = performance.now();
    pauseLabel.textContent = String(Math.ceil(countdown/.73));
    focusOn(title);
    frame = requestAnimationFrame(tick);
  }
  function suspend() {
    if (state !== 'running' && state !== 'count') return;
    stopFrame();
    state = 'paused';
    overlay.hidden = false;
    overlay.classList.remove('countdown');
    pauseLabel.textContent = tr('En pause', 'Paused');
    pause.hidden = true;
    resume.hidden = false;
    if (room.open) focusOn(resume);
  }
  function launchGame(readyOnly=false, courseId=null) {
    changeView('game',gameTitle);
    caption(gameButton).textContent = tr('Reprendre', 'Resume');
    if (state === 'paused') {
      if (readyOnly) { pause.hidden = true; focusOn(resume); }
      else countIn(1.46);
      return;
    }
    track = courseId===null ? freshTrack() : courseId;
    if (location.hash.startsWith('#arcade-') && !readyOnly)
      history.replaceState(history.state,'','#arcade-'+track);
    game = window.makeRetroGame(canvas,mode,track,report,sound);
    if (readyOnly) {
      state = 'count';
      suspend();
      pauseLabel.textContent = tr('Prêt à jouer ?', 'Ready to play?');
      resume.textContent = tr('Jouer', 'Play');
    } else countIn(2.19);
  }
  const unpause = () => {
    if (state !== 'paused') return;
    pause.hidden = false;
    resume.textContent = tr('Reprendre', 'Resume');
    countIn(1.46);
  };
  pause.onclick = suspend;
  resume.onclick = unpause;
  document.addEventListener('visibilitychange',() => { if (document.hidden) suspend(); });
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  room.addEventListener('close',() => {
    suspend();
    if (location.hash.match(/^#(?:quiz|arcade)(?:-|$)/)) {
      history.replaceState(history.state,'','#defis');
    }
  });
  function act(command) {
    if (state !== 'running') return;
    game.action(command);
    const button = actionButtons.find(e=>e.dataset.do===command);
    if (!button) return;
    button.classList.add('pressed');
    setTimeout(()=>button.classList.remove('pressed'),105);
  }
  for (const button of actionButtons) {
    button.addEventListener('pointerdown',e=>{
      if (e.isPrimary && e.button===0) act(button.dataset.do);
    });
    button.addEventListener('click',e=>{ if (!e.detail || !window.PointerEvent) act(button.dataset.do); });
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    const box = canvas.getBoundingClientRect();
    act(mode==='saut'?'jump':e.clientX<box.left+box.width/2?'left':'right');
    focusOn(title);
  });
  room.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (room.dataset.view==='quiz') {
      if (e.repeat || e.isComposing) return;
      const key=e.key.toLowerCase();
      const choice='abc'.includes(key) ? 'abc'.indexOf(key) : '123'.indexOf(key);
      if (!answered && choice>=0) {
        e.preventDefault();
        options.children[choice]?.click();
      } else if (answered && key==='enter' && e.target===explanation) {
        e.preventDefault();
        next.click();
      }
      return;
    }
    if (room.dataset.view!=='game') return;
    if (e.key.toLowerCase()==='p') {
      e.preventDefault();
      if (!e.repeat) state==='paused'?unpause():suspend();
      return;
    }
    if (state === 'paused' || (e.code==='Space' && e.target.tagName==='BUTTON' && !e.target.dataset.do)) return;
    const command = mode==='saut' ? ({Space:'jump',ArrowUp:'jump'})[e.code] :
      ({ArrowLeft:'left',ArrowRight:'right'})[e.code];
    if (command) {
      e.preventDefault();
      if (!e.repeat) act(command);
    }
  });
  // Only a public puzzle / track number travels in a shared URL, never a score or visitor token.
  review.onclick = () => {
    mistakes.hidden = !mistakes.hidden;
    review.setAttribute('aria-expanded',String(!mistakes.hidden));
    review.textContent = mistakes.hidden ? tr('Mes erreurs (', 'My mistakes (') + (5-correct) + ')' : tr('Masquer le détail', 'Hide details');
    if (!mistakes.hidden) review.scrollIntoView({block:'start',behavior:'instant'});
  };
  function showScore(type, score, award, hash, finished=false) {
    window.ovnisAudience?.arcade?.(type === 'quiz' ? 'retro_result' : 'game_result');
    scoreType = type;
    const quiz = type==='quiz';
    const name = quiz ? tr('Quiz rétro', 'Retro quiz') : gameTitle;
    const unit = quiz ? ' / 5' : ' pts';
    const previousBest = medals[type];
    medals[type] = Math.max(score,previousBest||0);
    const record = previousBest !== null && score > previousBest;
    const cover = (quiz ? quizButton : gameButton).querySelector('img');
    byId('results-art').src = cover.currentSrc || cover.src;
    const breakdown = byId('breakdown');
    breakdown.hidden = !quiz;
    if (quiz) {
      breakdown.replaceChildren();
      const summary=tr('Meilleure série · ','Best streak · ')+longest+
        (jokerAt<0?tr('   /   Sans joker','   /   No lifeline'):tr('   /   Joker utilisé','   /   Lifeline used'));
      breakdown.append(document.createTextNode(summary));
    }
    review.hidden = !quiz || correct===5;
    byId('same-track').hidden = quiz;
    room.dataset.result = type;
    share.classList.toggle('solo',quiz && review.hidden);
    review.setAttribute('aria-expanded','false');
    mistakes.hidden = true;
    mistakes.replaceChildren();
    if (!review.hidden) {
      review.textContent = tr('Mes erreurs (', 'My mistakes (') + (5-correct) + ')';
      cards.forEach(([art, prompt, answers, reason],i)=>{
        if (!progress[i].classList.contains('miss')) return;
        const item = document.createElement('article');
        const q = document.createElement('h4'), a = document.createElement('strong');
        q.textContent = (i+1) + '. ' + (art.startsWith('@') ? art.slice(1)+' · ' : '') + prompt;
        const chosen = shuffled(answers,pack*13+round*5+i)[picks[i]];
        const miss = document.createElement('p');
        miss.textContent = tr('Ton choix · ','Your answer · ')+chosen;
        a.textContent = tr('Réponse · ','Answer · ')+answers[0];
        item.append(q);
        if (!art.startsWith('@')) {
          const image = new Image();
          image.alt = '';
          image.src = 'assets/' + art + '.webp';
          item.append(image);
        }
        item.append(miss,a,document.createTextNode(reason));
        mistakes.append(item);
      });
    }
    byId('award').textContent = award;
    byId('final-score').textContent = score + unit;
    best.textContent = record ? tr('Nouveau record sur cette page !', 'New personal best!') :
      previousBest !== null ? tr('Meilleur score ici · ', 'Best score here · ') + medals[type] + unit :
      quiz ? tr('Une autre série de cinq questions ?', 'Another five questions?') : tr('Une revanche ou un autre parcours ?', 'Try again or play a new course?');
    byId('replay').textContent = quiz ? tr('Autre série', 'New questions') : tr('Autre parcours', 'New course');
    byId('switch-mode').textContent = quiz ? (state==='paused'?tr('Reprendre le jeu', 'Resume game'):gameTitle) : (inQuiz?tr('Continuer le quiz', 'Continue quiz'):tr('Quiz rétro', 'Retro quiz'));
    byId('switch-mode').hidden = (quiz ? gameButton : quizButton).hidden;
    shareLink = document.querySelector('link[rel=canonical]').href + hash;
    shareText = tr('J’ai fait ' + score + unit + ' sur ' + name + ' dans Game OverTime. À toi de jouer !',
      'I scored ' + score + unit + ' on ' + name + ' in Game OverTime. Can you beat me?');
    byId('sent').textContent = '';
    byId('share-copy').hidden = true;
    changeView('result',name);
    focusOn(byId('final-score'));
    if (!quiz && !finished) sound('over',.23);
    else if (score>0) sound('win');
  }
  byId('same-track').onclick = () => launchGame(false,track);
  byId('replay').onclick = () => scoreType==='quiz' ? launchQuiz() : launchGame();
  byId('switch-mode').onclick = () => scoreType==='quiz' ? launchGame() : launchQuiz();
  share.onclick = async () => {
    const canonical = shareLink;
    const link = window.ovnisAudience?.challenge(canonical) ?? canonical;
    const message = shareText;
    if (navigator.share) {
      try {
        await navigator.share({text:message,url:link});
        return;
      } catch (e) { if (e.name==='AbortError') return; }
    }
    const value = message + ' ' + link;
    try {
      await navigator.clipboard.writeText(value);
      if (shareLink===canonical) byId('sent').textContent=tr('Score et lien du défi copiés.', 'Score and challenge link copied.');
    } catch {
      const field = byId('share-copy');
      field.hidden = false;
      field.value = value;
      field.select();
      byId('sent').textContent=tr('Copie le texte pour envoyer le défi.', 'Copy the text to send your challenge.');
    }
  };

  gameButton.hidden = !window.makeRetroGame || !canvas.getContext('2d');
  // The dialog is closed when the visitor changes language. Keep the active
  // draw, selected answer, paused game and scores intact when they reopen it.
  document.addEventListener('game-language', () => {
    gameTitle = gameButton.querySelector('strong').textContent;
    if (state === 'paused') {
      caption(gameButton).textContent = tr('Reprendre','Resume');
      pauseLabel.textContent = tr('En pause','Paused');
      resume.textContent = tr('Reprendre','Resume');
      const pace = speedometer.getAttribute('aria-valuenow');
      if (pace) speedometer.textContent = '×' + tr(pace.replace('.',','), pace);
    } else if (state === 'end') caption(gameButton).textContent = tr('Rejouer','Play again');
    if (!inQuiz) {
      if (medals.quiz !== null) replayLabel();
      return;
    }
    cards = pickCards();
    labels();
    const [clue, text, answers, reason, alt] = cards[index];
    const img = byId('clue-image');
    roundLabel();
    question.textContent = (img.hidden && alt ? alt + ' ' : '') + text;
    if (alt) img.alt = answered ? answers[0] : alt;
    if (clue.startsWith('@')) byId('clue-sign').textContent = clue.slice(1);
    const order = orderFor(answers);
    Array.from(options.children).forEach((btn, i) => { btn.lastChild.textContent = order[i]; });
    if (answered) {
      explanation.firstElementChild.textContent = verdictText(progress[index].classList.contains('hit'), answers[0]);
      explanation.lastChild.textContent = reason;
      next.textContent = nextLabel();
    }
  });

  quizButton.hidden = !window.retroQuestions;
  if (gameButton.hidden && quizButton.hidden) return;
  section.hidden = false;
  document.querySelectorAll('.to-challenges,.defis-shortcut').forEach(e=>e.hidden=false);
  gameButton.onclick = () => launchGame();
  quizButton.onclick = launchQuiz;
  if (new URLSearchParams(location.search).get('audience_test')==='1') {
    byId('other-game').search='?audience_test=1';
  }
  function directChallenge() {
    if (room.open) return;
    const modern = /^#quiz-v2-(\d{1,5})-([0-9])$/.exec(location.hash);
    const quiz = modern || /^#quiz(?:-(\d{1,5})-([0-4]))?$/.exec(location.hash);
    const race = /^#arcade(?:-(\d{1,5}))?$/.exec(location.hash);
    if (!quiz && !race) return;
    section.scrollIntoView({block:'start',behavior:'instant'});
    if (quiz && !quizButton.hidden) {
      if (quiz[1]) {
        legacy = !modern;
        pack = Number(quiz[1]);
        round = Number(quiz[2]);
        inQuiz = false;
      }
      focusOn(quizButton);
      launchQuiz();
    } else if (race && !gameButton.hidden) {
      const requested = race[1]===undefined ? null : Number(race[1]);
      if (requested!==null && requested!==track) state = 'idle';
      focusOn(gameButton);
      launchGame(true,requested);
    }
  }
  window.addEventListener('hashchange',directChallenge);
  directChallenge();
})();
