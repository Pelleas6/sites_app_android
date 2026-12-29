// A short, unscored introduction. The atlas opens only on an explicit request.
(() => {
  'use strict';
  const root = document.getElementById('declic');
  if (!root) return;
  const steps = [
    {
      organ: 'coeur',
      prompt: 'Le sang revient de tes jambes. Où le côté droit de ton cœur l’envoie-t-il ?',
      choices: ['Vers tes jambes', 'Vers tes poumons', 'Vers ton cerveau'],
      correct: 1,
      why: 'Le ventricule droit envoie le sang vers tes poumons. C’est là qu’il va se recharger en oxygène.'
    },
    {
      organ: 'poumons',
      prompt: 'Tu inspires. Où l’oxygène passe-t-il de l’air au sang ?',
      choices: ['Dans les alvéoles', 'Dans les bronches', 'Dans la trachée'],
      correct: 0,
      why: 'L’air traverse la trachée et les bronches. Au bout du chemin, l’oxygène franchit la fine paroi qui sépare les alvéoles du sang.'
    },
    {
      organ: 'coeur',
      prompt: 'Dernière foulée ! Quelle partie du cœur propulse le sang vers les muscles de tes jambes ?',
      choices: ['Le ventricule droit', 'L’oreillette gauche', 'Le ventricule gauche'],
      correct: 2,
      why: 'Le sang chargé d’oxygène revient des poumons dans l’oreillette gauche. Le ventricule gauche le propulse ensuite dans l’aorte. Tes jambes prennent le relais !'
    }
  ];
  const find = cls => root.querySelector('.lesson-' + cls);
  const options = [...root.querySelectorAll('.lesson-option')];
  const prompt = find('question');
  const count = find('count');
  const message = find('feedback');
  const next = find('next');
  const sheet = find('sheet');
  const card = key => document.querySelector('.organ[data-view="' + key + '"]');
  let step = 0;
  let answered = false;

  function draw() {
    const item = steps[step];
    root.dataset.organ = item.organ;
    root.dataset.step = String(step + 1);
    count.textContent = 'Question ' + (step + 1) + ' sur ' + steps.length;
    prompt.textContent = item.prompt;
    find('quiz').hidden = true;
    message.textContent = '';
    delete message.dataset.state;
    sheet.hidden = next.hidden = true;
    options.forEach((button, i) => {
      button.disabled = false;
      delete button.dataset.state;
      button.querySelector('.lesson-text').textContent = item.choices[i];
    });
    answered = false;
  }

  function choose(choice, keyboard) {
    if (answered) return;
    answered = true;
    const item = steps[step];
    const ok = choice === item.correct;
    const last = step === steps.length - 1;
    options.forEach(button => { button.disabled = true; });
    options[item.correct].dataset.state = 'correct';
    if (!ok) options[choice].dataset.state = 'wrong';
    message.dataset.state = ok ? 'correct' : 'wrong';
    message.textContent = (ok ? 'Bien vu ! ' : 'La bonne réponse est « ' + item.choices[item.correct] + ' ». ') + item.why;
    sheet.querySelector('span').textContent = item.organ === 'coeur' ? 'Voir la fiche du cœur' : 'Voir la fiche des poumons';
    sheet.hidden = !card(item.organ);
    next.querySelector('span').textContent = last ? 'Recommencer' : 'Question suivante';
    next.hidden = false;
    next.querySelector('use').setAttribute('href',last ? '#reset' : '#stack');
    find('quiz').hidden = !last;
    if (keyboard) (sheet.hidden ? next : sheet).focus();
  }

  options.forEach((button, i) => {
    button.addEventListener('click', event => choose(i, event.detail === 0));
  });
  sheet.addEventListener('click', () => {
    if (!answered) return;
    sheet.focus({preventScroll: true});
    card(steps[step].organ)?.click();
  });
  next.addEventListener('click', () => {
    if (!answered) return;
    step = (step + 1) % steps.length;
    draw();
    prompt.focus();
  });
  draw();
  root.hidden = false;
})();
