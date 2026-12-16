(() => {
  'use strict';
  const base = 'https://brochure.srv1768682.hstgr.cloud';
  const id = name => document.getElementById(name);
  const form = id('formulaire-pdf');
  const email = id('email-pdf');
  const opt = id('actualites-pdf');
  const submit = id('envoyer-pdf');
  const status = id('statut-pdf');
  const result = id('resultat-pdf');
  const notice = id('donnees');
  let fileUrl = '', timer;
  function showMessage(message,state='') {
    status.dataset.state=state;
    status.textContent=message;
  }
  function forget() {
    clearTimeout(timer);
    result.replaceChildren();
    result.hidden=true;
    if(fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl='';
  }
  async function post(path,data) {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    try {
      return await fetch(base+path,{
        method:'POST', mode:'cors', credentials:'omit', cache:'no-store',
        referrerPolicy:'no-referrer', redirect:'error', signal:controller.signal,
        headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
      });
    } finally {clearTimeout(timeout)}
  }
  email.addEventListener('input',()=>{email.setCustomValidity('');forget();showMessage('')});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(submit.disabled)return;
    const address=email.value.trim();
    if(!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(address)){
      email.setCustomValidity('Indique une adresse e-mail complète.');
      email.reportValidity();return;
    }
    const marketing=opt.checked;
    const payload={email:address,marketing,notice:opt.labels[0].querySelector('span').textContent.trim()};
    forget();
    form.setAttribute('aria-busy','true');
    submit.disabled=email.disabled=opt.disabled=true;
    showMessage('Préparation du fichier…');
    try {
      const r=await post('/demande',payload);
      if (r.status===422) return showMessage('Vérifie ton adresse e-mail et réessaie.','error');
      if (r.status===429) return showMessage('Plusieurs demandes ont été faites. Réessaie dans une minute.','error');
      if (!r.ok || !r.headers.get('content-type')?.startsWith('application/pdf'))throw new Error();
      const pdf=await r.blob();
      if(pdf.size<50000 || await pdf.slice(0,5).text()!=='%PDF-')throw new Error();
      fileUrl=URL.createObjectURL(pdf);
      const a=document.createElement('a');
      a.href=fileUrl;
      a.download='Anatomias-Decouverte.pdf';
      a.textContent='Relancer le téléchargement';
      a.className='more';
      result.replaceChildren(a);result.hidden=false;
      a.click();
      email.value=''; opt.checked=false;
      showMessage('Ton PDF est prêt.'+(marketing?' Ton accord pour les actualités d’Anatomias a été enregistré.':''),'success');
      timer=setTimeout(forget,120000);
    } catch {showMessage('Le téléchargement est momentanément indisponible. Tu peux toujours lire la brochure sur cette page.','error')}
    finally {
      submit.disabled=email.disabled=opt.disabled=false;
      form.removeAttribute('aria-busy');
    }
  });
  const open=id('ouvrir-demande');
  open.hidden=false;
  window.addEventListener('pagehide',()=>{forget();email.value='';opt.checked=false;showMessage('')});
  document.querySelectorAll('a[href="#donnees"]').forEach(a=>a.addEventListener('click',()=>{notice.open=true}));
  id('retour-demande').addEventListener('click',()=>{
    notice.open=false;
    if(id('demande-pdf').hidden)open.click();
    else {id('demande-pdf').scrollIntoView({block:'center'});email.focus({preventScroll:true})}
  });
  function privacy() {
    if(location.hash==='#donnees')notice.open=true;
    const match=/^#retrait=([a-f0-9]{48})$/.exec(location.hash);
    if(!match)return;
    const confirm=id('retrait-confirmer'), msg=id('retrait-info');
    history.replaceState(null,'',location.pathname+'#donnees');
    notice.open=true;id('retrait').hidden=false;
    confirm.onclick=async()=>{
      confirm.disabled=true;
      try {
        const response=await post('/retrait',{token:match[1]});
        if(response.status!==204)throw new Error();
        msg.textContent='Ta demande de désinscription a été prise en compte.';
        confirm.hidden=true;
      } catch {
        msg.textContent='Réessaie ou écris à ovnis.app@gmail.com pour te désinscrire.';
        confirm.disabled=false;
      }
    };
    confirm.focus();confirm.scrollIntoView({block:'center'});
  }
  window.addEventListener('hashchange',privacy);
  privacy();
})();
