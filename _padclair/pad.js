(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const tr = (fr,en) => document.documentElement.lang === 'fr' ? fr : en;
  const display = (node, val) => {if(node.textContent !== val) node.textContent = val;};
  const page = new URL(location.href);
  const testing = page.searchParams.get('audience_test') === '1' || navigator.webdriver;
  const root = 'https://padclair.srv1768682.hstgr.cloud'+page.pathname;
  const section = document.body.dataset.page || 'home';
  const language = tr('fr','en');
  const play = $('play').href, guide = $('discover').href;
  const preference = 'padclairOptOut';
  const signal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let optOut = true;
  const recorded = new Set();
  // Voluntary feedback is separate from billing. Keep navigation state only in this tab.
  let leftAt = null, switched = false, dismissed = false;
  const previewReply = page.searchParams.get('audience_test') === '1' && page.hash === '#returnBox';
  const forgetTrip = () => {
    leftAt = null;
    switched = false;
    $('returnBox').hidden = true;
  };
  const localSetting = () => {try{return localStorage.getItem(preference) === '1';}catch{return true;}};
  // Only an allowlisted label can leave this page. Keep the existing Play tags.
  const directories = new Map([
    ['launch.ignlab.net','ignlab'],
    ['toolalternatives.com','toolalt'],
    ['nosignuptools.com','nstools'],
    ['game-nav.com','gamenav'],['ggatlas.app','ggatlas'],['keyboardtester.click','keytest'],
    ['toolatlas.io','tatlas'],['pcgamingtools.com','pctools'],
    ['techtools.cz','techtools'],['freenosignup.com','freens']
  ]);
  const origin = (detail=false) => {
    const from = page.searchParams.get('from');
    if (['home8','home5','legacy'].includes(from)) return 'legacy';
    if(from==='shared')return 'shared';
    let host = '';
    try {host = new URL(document.referrer).hostname;} catch {}
    if(host===page.hostname)return 'inside';
    if(host==='pelleas6.github.io')return 'legacy';
    if(!host)return 'direct';
    const directory = directories.get(host.replace(/^www\./,''));
    if(directory)return detail ? directory : 'referral';
    return /(^|\.)(bing\.com|google\.(?:[a-z]{2,3}|com?\.[a-z]{2}|com)|duckduckgo\.com|ecosia\.org|search\.yahoo\.com|search\.brave\.com|qwant\.com)$/.test(host) ? 'search' : 'referral';
  };
  const measure = name => {
    if (optOut || testing || location.hostname !== 'padclair.srv1768682.hstgr.cloud' || origin()==='legacy' || recorded.has(name) || document.hidden) return;
    recorded.add(name);
    fetch('/events',{
      method:'POST',credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain'},body:[name,section,origin(true),language].join('.')
    }).catch(()=>{});
  };
  if ($('clip')) {
    $('clip').addEventListener('playing', () => measure('video'));
    $('clip').addEventListener('ended', () => measure('finish'));
    $('tryclip').addEventListener('click', () => measure('tryvid'));
  }
  const build = (base,store) => {
    const address = new URL(base);
    if (store && !optOut && !testing && origin()!=='legacy') {
      const tags = new URLSearchParams({utm_source:'padclair',utm_medium:'referral',utm_campaign:'padclair-v1',utm_content:[section,language,origin()].join('-')});
      tags.forEach((v,k)=>address.searchParams.set(k,v));
      if (store) address.searchParams.set('referrer', tags.toString());
    }
    if (!store && testing) address.searchParams.set('audience_test','1');
    return address.href;
  };
  const apply = off => {
    optOut = signal || off;
    if(optOut) forgetTrip();
    $('play').href = build(play,true);
    $('discover').href = build(guide,false);
    $('toggle').hidden = false;
    $('toggle').disabled = !!signal;
    $('toggle').textContent = signal ? tr('Mesure bloquée par ton navigateur','Browser opt-out active') :
      optOut ? tr('Autoriser la mesure','Allow analytics') : tr('Désactiver la mesure','Turn off analytics');
    measure('open');
  };
  const openPrivacy=()=>{if(location.hash==='#privacy')$('privacy').open=true;};
  window.addEventListener('hashchange',openPrivacy);openPrivacy();
  apply(localSetting());
  $('toggle').onclick = () => {
    if(signal) return;
    try{localStorage.setItem(preference,optOut?'0':'1');}catch{}
    apply(!optOut);
  };
  window.addEventListener('storage',e=>{if(!e.key||e.key===preference)apply(localSetting());});
  window.addEventListener('pageshow',()=>apply(localSetting()));
  if(testing || origin()==='legacy') for (const a of document.querySelectorAll('a[href^="/"]')){
    const u=new URL(a.href);
    if(u.origin!==page.origin) continue;
    if(testing)u.searchParams.set('audience_test','1');
    if(origin()==='legacy')u.searchParams.set('from','legacy');
    a.href=u.href;
  }
  for(const [id,event] of [['play','shop'],['discover','guide']]){
    for (const type of ['click','auxclick']) $(id).addEventListener(type, e=>{
      if(!e.isTrusted || (e.button!==0 && e.button!==1) || e.defaultPrevented) return;
      measure(event);
      if(id==='play' && !optOut && !testing && !dismissed && !document.hidden){
        forgetTrip();
        leftAt=performance.now();
      }
    });
  }
  const returnCheck=()=>{
    if(leftAt===null) return;
    if(document.hidden){switched=true;return;}
    if(optOut || localSetting() || performance.now()-leftAt>3600000){forgetTrip();return;}
    if(switched && !dismissed) $('returnBox').hidden=false;
  };
  if(previewReply) $('returnBox').hidden=false;
  $('skip').onclick=()=>{dismissed=true;forgetTrip();};
  $('report').onclick=e=>{
    if(!e.isTrusted || $('returnBox').hidden || dismissed || document.hidden) return;
    if(!previewReply){
      returnCheck();
      if(!switched || leftAt===null || !recorded.has('shop') || $('returnBox').hidden) return;
      measure('report');
    }
    dismissed=true;
    forgetTrip();
    $('thanks').hidden=false;
  };
  const shareLink = async (seller=false) => {
    const address=new URL(root);
    if(!optOut)address.searchParams.set('from','shared');
    if(testing)address.searchParams.set('audience_test','1');
    const url=address.href;
    const button=$(seller?'shareSeller':'share');
    const message=seller?tr('Bonjour, peux-tu vérifier la manette avec PadClair et me partager les résultats avant l’achat ?', 'Hi, could you check the controller with PadClair and share the results with me before purchase?'):'';
    const copyText=message?message+' '+url:url;
    try{
      if(navigator.share) {
        const data={title:document.title,url};
        if(message)data.text=message;
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(copyText);
        button.textContent=seller?tr('Message copié','Message copied'):tr('Lien copié','Link copied');
      }
      measure('share');
    }catch(error){
      if(error.name==='AbortError')return;
      const panel=$(seller?'copySeller':'copy');
      panel.hidden=false;
      const field=panel.querySelector('input');field.value=copyText;field.select();
    }
  };
  $('share').onclick=()=>shareLink();
  if(section==='used' && $('shareSeller')) $('shareSeller').onclick=()=>shareLink(true);
  const sheet = $('print');
  if (sheet && document.body.dataset.page === 'used') {
    const checks=Array.from(document.querySelectorAll('.inspect'));
    const reflect=()=>{
      const n=checks.filter(c=>c.checked).length;
      display($('completed'),n+' / 4 '+tr('vérifiés','checked'));
      if(n===4)measure('checked');
    };
    for(const c of checks)c.addEventListener('change',reflect);
    window.addEventListener('pageshow',reflect);
    sheet.onclick=e=>{if(e.isTrusted){measure('print');window.print();}};
    reflect();
  }
  const feedbackButton=$('feedbackSend');
  if(feedbackButton){
    const topics=['works','connection','buttons','sticks','missing','other'];
    feedbackButton.onclick=async(e)=>{
      if(!e.isTrusted||feedbackButton.disabled)return;
      const topic=$('feedbackTopic').value,field=$('feedbackMessage'),message=field.value.trim(),status=$('feedbackStatus');
      if(!topics.includes(topic)||message.length>280){status.textContent=tr('Choisis un sujet et limite le message à 280 caractères.','Choose a topic and keep the message under 280 characters.');return;}
      feedbackButton.disabled=true;
      try{
        const response=await fetch('/feedback',{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:language,topic,message,qa:Boolean(testing)})});
        if(!response.ok)throw Error('feedback');
        field.value='';status.textContent=testing?tr('Test du formulaire validé (non enregistré).','Feedback form checked (not recorded).'):tr('Merci ! Ton retour privé a été transmis.','Thank you! Your private feedback was sent.');
      }catch{feedbackButton.disabled=false;status.textContent=tr('Le retour n’a pas pu être envoyé. Réessaie plus tard.','Feedback could not be sent. Please try again later.');}
    };
  }
  const trials=[];
  const model = Array.from(document.querySelectorAll('[data-b]'));
  const axes = [...document.querySelectorAll('.axis-row output')];
  const meters = [...document.querySelectorAll('meter')];
  const names = ['A','B','X','Y','L1','R1','L2','R2','−','+','L3','R3','↑','↓','←','→','Home'];
  const idle=$('message').textContent, normal=$('action').textContent, hint=$('result').textContent;
  const demoText=$('demo').textContent;
  let api = typeof navigator.getGamepads==='function';
  let active='', selection=-1, signature='', demo=0, frame=0, timer=0, seenPad=false;
  let last=-1, counts=[], down=[], start=[], held=[], sample=null, previousFrame=0;
  let raw=false, latest=null;
  function uncover(){
    for(const id of ['s0','s1']) $(id).removeAttribute('transform');
    model.forEach(el=>el.classList.remove('lit'));
    for (const node of axes) display(node,'—');
    meters.forEach(m=>{m.value=0;display(m.nextElementSibling,'—');});
  }
  function clear(){
    down=[];last=-1;counts=[];held=[];start=[];sample=null;previousFrame=0;
    $('last').textContent='—';$('hits').textContent='0';$('held').textContent='0.0 s';
    $('result').textContent=hint;
    $('raw').textContent='';
    $('rest').disabled=!latest || raw || latest.axes.length<4 || !!demo;
    uncover();
  }
  function clearTrials(){
    trials.length=0;$('trials').hidden=true;$('trials').textContent='';
  }
  function setMode(pad){
    const key = pad ? (demo?'demo':'live-'+pad.index+'-'+pad.mapping+'-'+pad.buttons.length+'-'+pad.axes.length) : 'idle';
    if(key===active)return;
    if(active)clearTrials();
    active=key;latest=pad;raw=!!pad && pad.mapping!=='standard';
    document.body.classList.toggle('live',!!pad&&!demo);
    document.body.classList.toggle('sim',!!demo);
    $('demo').hidden=!!pad&&!demo;
    $('demo').textContent=demo?tr('■ Arrêter','■ Stop'):demoText;
    $('demo').setAttribute('aria-pressed',String(!!demo));
    $('demoFlag').hidden=!demo;
    $('reset').disabled=!pad||!!demo;
    $('axes').hidden=raw;
    $('raw').hidden=!raw;
    $('action').textContent=raw?tr('Disposition non standard. Les numéros ci-dessous viennent du navigateur. Le dessin reste inactif.','Non-standard layout. Browser button and axis numbers are shown below. The diagram is inactive.'):normal;
    $('status').textContent=demo?tr('Démonstration','Preview'):pad?raw?tr('Mode brut','Raw mode'):tr('Connectée','Connected'):!api?tr('API indisponible','API unavailable'):tr('En attente','Waiting');
    $('message').textContent=demo?tr('Exemple animé. Connecte une manette pour la tester.','Example only. Connect a controller to test it.'):
      pad?raw?tr('Manette détectée. Lis les numéros dans le tableau.','Controller detected. Check the numbered inputs.'):
      tr('Teste la croix, les boutons et les deux sticks.','Try the D-pad, buttons and both sticks.'):
      !api?tr('Ouvre cette page dans un navigateur compatible avec les manettes.','Open this page in a browser with gamepad support.'):
      seenPad?tr('Manette déconnectée. Rebranche-la et presse une touche.','Disconnected. Reconnect and press any button.'):idle;
    clear();
    if(pad&&!demo){
      down=pad.buttons.map(k=>!!k.pressed);
      if(!raw)for(const node of model)node.classList.toggle('lit',!!down[Number(node.dataset.b)]);
      seenPad=true;measure('start');
    }
    if(demo) {
      $('action').textContent=tr('Simulation d’un appui maintenu, de la croix et des gâchettes. Les chiffres sont fictifs.','Simulating a hold, D-pad and triggers. All values are illustrative.');
      $('result').textContent=tr('Mesure réservée à une manette connectée.','Connect a controller for a real reading.');
    }else if(pad&&!raw&&pad.axes.length<4){
      $('result').textContent=tr('Deux sticks ne sont pas disponibles ici.','Two sticks are not available here.');
    }
  }
  function preview(now){
    const t=(now-demo)/1000;
    const k=Math.floor(t/2)%6, v=t%2;
    const buttons=Array.from({length:17},(_,i)=>{
      const value= i===[0,12,3,7,15,6][k] && v<1.6 ? (i===6||i===7?Math.sin(v*Math.PI/1.6):1) : 0;
      return {value,pressed:value>.4};
    });
    return {mapping:'standard',buttons,axes:[Math.cos(t*2)*.9,Math.sin(t*2)*.9,Math.sin(t*2.7)*.64,Math.cos(t*2.7)*.64]};
  }
  const pct=v=>Math.round(v*100)+'%';
  const signed=v=>Math.round(v*100)>0?'+'+pct(v):pct(v);
  function paint(pad,now){
    const values=pad.axes, keys=pad.buttons;
    if(previousFrame && now-previousFrame>300 && sample){
      sample=null;$('rest').disabled=false;
      display($('result'),tr('Lecture interrompue. Relance le test.','Reading interrupted. Try again.'));
    }
    previousFrame=now;
    let changed=false;
    for(let i=0;i<keys.length;i++){
      const on=!!keys[i].pressed;
      if(on&&!down[i]){
        counts[i]=(counts[i]||0)+1;last=i;start[i]=now;
        if(!demo)measure('start');
      }
      if((on||down[i]) && start[i]!==undefined)held[i]=now-start[i];
      if(on!==!!down[i])changed=true;
      down[i]=on;
    }
    if(last!==-1){
      display($('last'),raw?'B'+last:names[last]||'B'+last);
      display($('hits'),String(counts[last]));
      display($('held'),(held[last]/1000).toFixed(1)+' s');
    }
    if(raw){
      const on=keys.map((b,i)=>b.pressed?'B'+i:'').filter(Boolean).join(' ');
      display($('raw'),tr('Actifs ','Active ')+(on||'—')+'\n'+values.map((v,i)=>'['+i+'] '+signed(v)).join('  '));
      return;
    }
    if(changed) for(const node of model)node.classList.toggle('lit',!!down[Number(node.dataset.b)]);
    for(let i=0;i<2;++i){
      const x=values[2*i],y=values[2*i+1],m=meters[i],b=keys[6+i];
      if(b){
        if(m.value!==b.value)m.value=b.value;
        display(m.nextElementSibling,pct(b.value));
      }
      if(!Number.isFinite(x)||!Number.isFinite(y)) continue;
      const pos='translate('+Math.round(13*x)+' '+Math.round(13*y)+')';
      if($('s'+i).getAttribute('transform')!==pos)$('s'+i).setAttribute('transform',pos);
      display(axes[i],'X '+signed(x)+'  Y '+signed(y));
      if(sample)sample.max[i]=Math.max(sample.max[i],Math.abs(x),Math.abs(y));
    }
    if(sample && now-sample.since>=2000){
      const [left,right]=sample.max;
      $('result').textContent=tr('Écart maximal · gauche ','Max offset · left ')+pct(left)+tr(' / droit ',' / right ')+pct(right)+'.';
      trials.push([left,right]);
      if(trials.length>3)trials.shift();
      $('trials').textContent=tr('Derniers essais   ·   Gauche / Droite    ','Last checks   ·   Left / Right    ')+trials.map((p,j)=>String(j+1)+' → '+pct(p[0])+' / '+pct(p[1])).join('     ·     ');
      $('trials').hidden=false;
      measure('centre');
      sample=null;$('rest').disabled=false;
    }
  }
  function stop(){
    clearTimeout(timer);cancelAnimationFrame(frame);
  }
  function suspend(){
    stop();demo=0;latest=null;active='';clearTrials();clear();
  }
  function poll(){
    stop(); if(document.hidden)return;
    let all=[];
    try{if(api)all=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected!==false);}catch{api=false;}
    const now=performance.now(),menu=$('devices');
    const sig=all.map(p=>p.index).join(',');
    if(sig!==signature){
      signature=sig;
      if(!all.some(p=>p.index===selection))selection=all[0]?.index??-1;
      menu.replaceChildren(...all.map((p,i)=>new Option(tr('Manette ','Pad ')+(i+1),String(p.index))));
      menu.value=String(selection);menu.hidden=all.length<2;
    }
    if(all.length)demo=0;
    latest=all.find(p=>p.index===selection)||(demo?preview(now):null);
    setMode(latest);
    if(latest){ paint(latest,now);frame=requestAnimationFrame(poll); }
    else if(api) timer=setTimeout(poll,650);
  }
  $('rest').onclick=()=>{
    if(!latest||raw||demo||latest.axes.length<4||sample)return;
    sample={since:performance.now(),max:[0,0]};
    $('rest').disabled=true;$('result').textContent=tr('Mesure en cours… Ne touche pas les sticks.','Measuring… Leave the sticks alone.');
  };
  $('reset').onclick=()=>{clearTrials();clear();down=latest?.buttons.map(k=>k.pressed)??[];
    if(!raw)for(const node of model)node.classList.toggle('lit',!!down[Number(node.dataset.b)]);
  };
  $('devices').onchange=e=>{selection=Number(e.target.value);poll();};
  $('demo').onclick=()=>{
    demo=demo?0:performance.now()||1;
    if(demo)measure('demo');
    poll();
  };
  window.addEventListener('gamepadconnected',poll);
  window.addEventListener('gamepaddisconnected',event=>{
    // A hidden tab skips polling, and another controller can reuse the same index.
    if(document.hidden && event.gamepad.index===selection)clearTrials();
    poll();
  });
  document.addEventListener('visibilitychange',()=>{
    returnCheck();
    if(document.hidden){suspend();}
    else {measure('open');poll();}
  });
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',poll);
  poll();
})();

// Manual in-game comparisons are local and independent of browser axis values.
(() => {
  const tr=(fr,en)=>document.documentElement.lang==='fr'?fr:en;
  for(const panel of document.querySelectorAll('.tune')){
    const field=panel.querySelector('input'),status=panel.querySelector('p'),history=panel.querySelector('small');
    const initial=status.textContent, trials=new Map();
    for(const button of panel.querySelectorAll('button')){
      button.addEventListener('click',()=>{
        if(!field.reportValidity())return;
        const level=field.valueAsNumber,kind=button.dataset.result;
        trials.delete(level);
        trials.set(level,{kind,label:button.textContent});
        const list=[...trials],good=list.filter(([,v])=>v.kind==='ok').map(([x])=>x);
        let hint=kind==='drift'?tr('Monte d’un cran dans le jeu et réessaie.','Raise it one step in game and retest.'):
          kind==='slow'?tr('Baisse d’un cran et vérifie que le stick reste stable.','Lower it one step and check for drift.'):
          tr('Vérifie à nouveau après quelques mouvements.','Repeat after a few movements.');
        status.textContent=(good.length?tr('Plus bas réglage stable testé','Lowest stable value tested')+' · '+Math.min(...good)+'%. ':'')+hint;
        history.textContent=list.slice(-5).reverse().map(([n,v])=>n+'% '+v.label).join(' · ');
      });
    }
    document.getElementById('clearTune').addEventListener('click',()=>{
      trials.clear();field.value='';status.textContent=initial;history.textContent='';
    });
  }
})();
