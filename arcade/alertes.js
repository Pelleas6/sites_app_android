// Une seule instance du formulaire, disponible dans la page et dans la fenêtre d'alerte.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const container = byId('alerte-contenu');
  const edition = container.dataset.edition;
  const config = new Map([
    ['8-consoles', ['game-overtime', 'alerte8.srv1768682.hstgr.cloud', '8 Consoles']],
    ['pixel-retro', ['game-overtime-siga', 'alertepixel.srv1768682.hstgr.cloud', 'Pixel Rétro']]
  ]);
  const [folder, host, label] = config.get(edition);
  const place = byId('alerte-place'), zone = byId('alerte-zone');
  const dialog = byId('alerte-dialog'), withdrawal = byId('retrait-zone');
  const form = byId('alerte-form'), email = byId('alerte-email'), marketing = byId('alerte-offres');
  const status = byId('alerte-statut'), again = byId('autre-alerte');
  const send = form.querySelector('button');
  if (!location.pathname.replace(/index\.html$/,'').endsWith('/'+folder+'/')) {
    status.textContent = 'Cette page ne correspond pas à l’édition demandée. Contacte ovnis.app@gmail.com.';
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
    if (code === 429) return 'Trop de tentatives. Réessaie dans une minute.';
    if (!navigator.onLine) return 'Tu es hors ligne. Reconnecte-toi puis réessaie.';
    return 'La demande n’a pas pu être confirmée. Réessaie ou écris à ovnis.app@gmail.com.';
  }
  const reset = () => {
    form.reset();
    marketing.checked=false;
    form.hidden=false;
    status.textContent='';
    status.className='';
    again.hidden=true;
  };
  reset();
  again.onclick=()=>{reset();email.focus()};
  email.oninput=()=>email.setCustomValidity('');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if (send.disabled || form.hidden) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      email.setCustomValidity('Indique une adresse e-mail complète.');
      email.reportValidity();
      return;
    }
    const choice=marketing.checked;
    send.disabled=email.disabled=marketing.disabled=true;
    status.className='';
    status.textContent='Enregistrement en cours…';
    try {
      await post('alerte',{
        email:email.value.trim(),marketing:choice,
        launch:byId('alerte-but').textContent.trim(),
        offers:choice?form.querySelector('.alerte-choix span').textContent.trim():''
      });
      form.reset();
      form.hidden=true;
      status.className='ok';
      status.textContent='Alerte activée pour '+label+' ! Tu recevras le lien Google Play à la sortie.'+
        (choice?' Tu as aussi choisi les nouveautés et les offres de cette édition.':'');
      again.hidden=false;
      if (dialog.open || container.contains(document.activeElement))status.focus({preventScroll:true});
    } catch (error) {
      status.className='error';
      status.textContent=error===422?'Vérifie ton adresse e-mail et réessaie.':message(error);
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
    if (dialog.open)place.append(container);
    withdrawal.hidden=false;
    feedback.textContent='';
    button.hidden=button.disabled=false;
    if (dialog.showModal) { if(!dialog.open)dialog.showModal(); }
    else { place.prepend(withdrawal);withdrawal.scrollIntoView(); }
    button.onclick=async()=>{
      button.disabled=true;
      try {
        await post('retrait',{token:match[1]});
        feedback.textContent='Désinscription traitée pour '+label+'.';
        button.hidden=true;
        reset();
        feedback.focus();
      } catch (error) { feedback.textContent=message(error);button.disabled=false; }
    };
  }
  showWithdrawal();
  window.addEventListener('hashchange',showWithdrawal);
})();
