(async()=>{
const f=document.querySelector('iframe'),out=document.querySelector('output'),t=document.querySelector('tbody');
const params=new URLSearchParams(location.search);
const info=document.querySelector('#qaInfo');
if(params.get('view')==='mobile'){
 const target=(params.get('lang')==='en'?'/en/':'/')+'?audience_test=1';
 document.title='PadClair';
 if(innerWidth<=520){location.replace(target);return;}
 f.hidden=false;f.title='PadClair';f.removeAttribute('height');f.width=393;f.height=820;
 document.body.style.margin='0';f.style.cssText='position:static;display:block;margin:20px auto;border:7px solid #33425a;border-radius:24px;max-width:100%;';f.src=target;return;
}
info.hidden=false;f.hidden=false;
let n=0,passed=0,clips=0;
for(const url of ['/', '/en/', '/test-drift-manette/', '/en/stick-drift-test/', '/double-appui-manette/', '/en/double-input-test/', '/tester-manette-occasion/', '/en/used-controller-check/']){
 const r=t.insertRow(); r.insertCell().textContent=url;
 await new Promise(resolve=>{f.onload=resolve;f.src=url+'?audience_test=1'});
 const d=f.contentDocument;
 const feedback=d.querySelector('#feedback');if(feedback)feedback.open=true;
 for (const w of [320,360,393,430,768,790,1024,1440]){
   f.width=w;const gap=d.documentElement.scrollWidth-d.documentElement.clientWidth;
   r.insertCell().textContent=gap>0?'+'+gap:'OK';if(gap<=0)n++;
 }
 const start=d.querySelector('.quick-start'),help=d.querySelector('.help.connect');
 const demo=d.querySelector('#demo');demo.click();
 let valid=d.querySelector('#demoFlag').hidden===false && !!start && start.children.length===3 && !!help && help.hash==='#aide' && !!feedback && d.querySelector('#feedbackTopic').options.length===7 && d.querySelector('#feedbackMessage').maxLength===280;
 demo.click();valid=valid&&d.querySelector('#demoFlag').hidden&&d.querySelector('#play').href==='https://play.google.com/store/apps/details?id=app.cartouche.player'&&d.querySelectorAll('.tabs a').length===4&&[...d.querySelectorAll('.tabs a')].every(a=>a.href.includes('audience_test=1'))&&!d.querySelector('a[href*="game-overtime"]');
 if(url.includes('drift')){
   const panels=d.querySelectorAll('.tune');
   for(const box of panels){
     const x=box.querySelector('input'),record=box.querySelector('[data-result="ok"]');
     x.value='12';record.click();x.value='8';record.click();
     valid=valid && box.querySelector('p').textContent.includes('8%');
     box.querySelector('[data-result="drift"]').click();
     valid=valid && box.querySelector('p').textContent.includes('12%');
   }
   d.querySelector('#clearTune').click();
   valid=valid && panels.length===2 && [...panels].every(p=>!p.querySelector('input').value && !p.querySelector('small').textContent);
 }
 const checks=[...d.querySelectorAll('.inspect')];
 if(url.includes('occasion')||url.includes('used-controller')){for(const c of checks)c.click();valid=valid&&checks.length===4&&d.querySelector('#completed').textContent.startsWith('4 / 4');}
 const v=d.querySelector('#clip');
 if(v){
   const subject=url.includes('drift')?'drift':url.includes('double-')?'press':(url.includes('occasion')||url.includes('used-controller'))?'used':'connect';
   const expected=subject==='press'?16:24;
   const poster=new Image();poster.src=v.poster;
   let posterOK=false;try{await poster.decode();posterOK=poster.naturalWidth===540 && poster.naturalHeight===960}catch{}
   const loaded=await new Promise(resolve=>{
     const done=x=>{clearTimeout(timer);resolve(x)};
     const timer=setTimeout(()=>done(false),10000);
     v.onloadeddata=()=>done(true);v.onerror=()=>done(false);v.preload='auto';v.load();
   });
   if(loaded && posterOK && v.videoWidth===540 && v.videoHeight===960 && Math.abs(v.duration-expected)<1 && d.querySelector('#tryclip').hash==='#test' && v.src.endsWith('/media/'+subject+'-'+d.documentElement.lang+'.mp4') && v.poster.endsWith('/media/'+subject+'-'+d.documentElement.lang+'.jpg') && d.querySelectorAll('#clip').length===1 && d.querySelectorAll('#tryclip').length===1)clips++;
   else valid=false;
 }else valid=false;
 if(valid)passed++;
 r.insertCell().textContent=valid?'OK':'Erreur';
}
out.textContent=n+' / 64 largeurs conformes · '+passed+' / 8 parcours vérifiés · '+clips+' / 8 vidéos décodées';
f.remove()
for(const test of ['open.home.search.fr','shop.used.direct.en','report.drift.referral.fr','open.home.ignlab.en','start.press.toolalt.en','shop.used.nstools.fr','video.press.gamenav.fr','finish.home.ggatlas.en','tryvid.press.keytest.fr','open.home.tatlas.en','start.home.pctools.en','open.home.techtools.en','start.home.freens.fr']){
 const resp=await fetch('/events',{method:'POST',credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain'},body:'qa:'+test});
 if(!resp.ok){out.textContent+=' · Mesure indisponible '+resp.status;return}
 const check=await resp.json();if(check.counted!==false || check.valid!==true){out.textContent+=' · Mesure à revoir';return}
}
out.textContent+=' · 13 contrôles de mesure sans comptage';
for(const lang of ['fr','en']){const resp=await fetch('/feedback',{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang,topic:'works',message:'QA',qa:true})});
 if(!resp.ok || (await resp.json()).saved!==false){out.textContent+=' · Feedback à revoir';return}}
out.textContent+=' · 2 retours privés de contrôle non enregistrés'
})().catch(err=>{document.querySelector('output').textContent='Échec du contrôle '+err.message})
