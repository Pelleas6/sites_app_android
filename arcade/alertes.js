// Les liens de retrait restent actifs après la fermeture des inscriptions.
(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const byId = id => document.getElementById(id);
  const container = byId('alerte-contenu');
  const edition = container?.dataset.edition ?? byId('retrait-zone')?.dataset.edition;
  const config = new Map([
    ['8-consoles', ['game-overtime', 'alerte8.srv1768682.hstgr.cloud', '8 Consoles']],
    ['pixel-retro', ['game-overtime-siga', 'alertepixel.srv1768682.hstgr.cloud', 'Pixel Rétro']]
  ]);
  if (!config.has(edition)) return;
  const [folder, host, label] = config.get(edition);
  const place = byId('alerte-place'), zone = byId('alerte-zone');
  const dialog = byId('alerte-dialog'), withdrawal = byId('retrait-zone');
  const form = byId('alerte-form'), email = byId('alerte-email'), marketing = byId('alerte-offres');
  const status = byId('alerte-statut'), again = byId('autre-alerte');
  if (!location.pathname.replace(/(?:index|en)\.html$/,'').endsWith('/'+folder+'/')) {
    if (status) status.textContent = tr('Cette page ne correspond pas à l’édition demandée. Contacte ovnis.app@gmail.com.', 'This page is for a different edition. Email ovnis.app@gmail.com for help.');
    return;
  }
  async function post(route, data) {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    try {
      const result = await fetch('https://'+host+'/'+route, {
        method:'POST', headers:{'Content-Type':'application/json'},
        credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer',
        body: JSON.stringify({edition,...data}), signal:controller.signal
      });
      if (result.status !== 204) throw result.status;
    } finally { clearTimeout(timeout); }
  }
  function message(code) {
    if (code === 429) return tr('Trop de tentatives. Réessaie dans une minute.', 'Too many attempts. Try again in a minute.');
    if (!navigator.onLine) return tr('Tu es hors ligne. Reconnecte-toi puis réessaie.', 'You’re offline. Reconnect and try again.');
    return tr('La demande n’a pas pu être confirmée. Réessaie ou écris à ovnis.app@gmail.com.', 'We couldn’t confirm your request. Try again or email ovnis.app@gmail.com.');
  }
  function reset() {
    form.reset();
    marketing.checked=false;
    form.hidden=false;
    notify(() => '');
    status.className='';
    again.hidden=true;
  }
  // Installer le retrait même si la page ne contient plus de formulaire.
  showWithdrawal();
  window.addEventListener('hashchange',showWithdrawal);
  if (!form) return;
  const send = form.querySelector('button');
  let statusCopy = () => '';
  function notify(copy) {
    statusCopy = copy;
    status.textContent = copy();
  }
  function invalidAddress() { return tr('Indique une adresse e-mail complète.', 'Enter a complete email address.'); }
  email.addEventListener('invalid', () => email.setCustomValidity(invalidAddress()));
  document.addEventListener('game-language', () => {
    status.textContent = statusCopy();
    if (email.validity.customError) email.setCustomValidity(invalidAddress());
  });
  reset();
  again.onclick=()=>{reset();email.focus()};
  email.oninput=()=>email.setCustomValidity('');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if (send.disabled || form.hidden) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      email.setCustomValidity(invalidAddress());
      email.reportValidity();
      return;
    }
    const choice=marketing.checked;
    send.disabled=email.disabled=marketing.disabled=true;
    status.className='';
    notify(() => tr('Enregistrement en cours…', 'Saving your alert…'));
    try {
      await post('alerte',{
        email:email.value.trim(),marketing:choice,
        // The API validates the canonical wording for both translations.
        launch:'Préviens-moi par e-mail dès que Game OverTime – '+label+' sera disponible sur Google Play.',
        offers:choice?'Je souhaite aussi recevoir par e-mail les nouveautés et les offres d’OVNIS.APP pour '+label+'.':''
      });
      document.dispatchEvent(new Event('got-alert-saved'));
      form.reset();
      form.hidden=true;
      status.className='ok';
      notify(() => tr(
        'Alerte activée pour '+label+' ! Tu recevras le lien Google Play à la sortie.'+
          (choice?' Tu as aussi choisi les nouveautés et les offres de cette édition.':''),
        'You’re on the list for '+label+'! We’ll email you the Google Play link at launch.'+
          (choice?' You also signed up for news and offers for this edition.':'')
      ));
      again.hidden=false;
      if (dialog.open || container.contains(document.activeElement))status.focus({preventScroll:true});
    } catch (error) {
      status.className='error';
      notify(() => error===422 ? tr('Vérifie ton adresse e-mail et réessaie.', 'Check your email address and try again.') : message(error));
    } finally {
      send.disabled=email.disabled=marketing.disabled=false;
    }
  });
  const links=document.querySelectorAll('a[data-alerte]');
  if (dialog.showModal) for (const link of links) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.button!==0||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
      e.preventDefault();
      if (dialog.open)return;
      link.closest('dialog[open]')?.close();
      place.style.minHeight=place.offsetHeight+'px';
      zone.append(container);
      withdrawal.hidden=true;
      dialog.showModal();
      dialog.scrollTop=0;
      if(form.hidden)status.focus({preventScroll:true});
      else if(matchMedia('(pointer: fine)').matches)email.focus({preventScroll:true});
    });
  }
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    withdrawal.hidden=true;
    byId('alerte-donnees').open=false;
    place.append(container);
    place.style.minHeight='';
  });
  // Un fragment individuel n'est jamais envoyé à Pages ni à la mesure d'audience.
  // Une ouverture automatique par un lecteur d'e-mails ne vaut pas demande de retrait.
  function showWithdrawal() {
    const match=/^#retrait=([a-f0-9]{48})$/.exec(location.hash);
    if(!match)return;
    history.replaceState(null,'',location.pathname+location.search+'#android');
    const button=withdrawal.querySelector('button'), feedback=withdrawal.querySelector('[role=status]');
    if (dialog.open && container)place.append(container);
    withdrawal.hidden=false;
    feedback.textContent='';
    button.hidden=button.disabled=false;
    if (dialog.showModal) { if(!dialog.open)dialog.showModal(); }
    else { (place ?? byId('android')).prepend(withdrawal);withdrawal.scrollIntoView(); }
    button.onclick=async()=>{
      button.disabled=true;
      try {
        await post('retrait',{token:match[1]});
        feedback.textContent=tr('Désinscription traitée pour ', 'You’ve unsubscribed from ')+label+'.';
        button.hidden=true;
        if (form) reset();
        feedback.focus();
      } catch (error) { feedback.textContent=message(error);button.disabled=false; }
    };
  }
})();
