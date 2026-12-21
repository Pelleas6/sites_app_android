(async()=>{
const f=document.querySelector('iframe'),out=document.querySelector('output'),t=document.querySelector('tbody');
let n=0,passed=0;
for(const url of ['/', '/en/', '/test-drift-manette/', '/en/stick-drift-test/', '/double-appui-manette/', '/en/double-input-test/', '/tester-manette-occasion/', '/en/used-controller-check/']){
 const r=t.insertRow(); r.insertCell().textContent=url;
 await new Promise(resolve=>{f.onload=resolve;f.src=url+'?audience_test=1'});
 const d=f.contentDocument;
 for (const w of [320,360,393,430,768,790,1024,1440]){
   f.width=w;const gap=d.documentElement.scrollWidth-d.documentElement.clientWidth;
   r.insertCell().textContent=gap>0?'+'+gap:'OK';if(gap<=0)n++;
 }
 const demo=d.querySelector('#demo');demo.click();
 let valid=d.querySelector('#demoFlag').hidden===false;
 demo.click();valid=valid&&d.querySelector('#demoFlag').hidden&&d.querySelector('#play').href==='https://play.google.com/store/apps/details?id=app.cartouche.player'&&d.querySelectorAll('.tabs a').length===4&&[...d.querySelectorAll('.tabs a')].every(a=>a.href.includes('audience_test=1'))&&!d.querySelector('a[href*="game-overtime"]');
 const checks=[...d.querySelectorAll('.inspect')];
 if(url.includes('occasion')||url.includes('used-controller')){for(const c of checks)c.click();valid=valid&&checks.length===4&&d.querySelector('#completed').textContent.startsWith('4 / 4');}
 if(valid)passed++;
 r.insertCell().textContent=valid?'OK':'Erreur';
}
out.textContent=n+' / 64 largeurs conformes · '+passed+' / 8 parcours vérifiés';
f.remove()
for(const test of ['open.home.search.fr','shop.used.direct.en','report.drift.referral.fr','open.home.ignlab.en','start.press.toolalt.en','shop.used.nstools.fr']){
 const resp=await fetch('/events',{method:'POST',credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain'},body:'qa:'+test});
 if(!resp.ok){out.textContent+=' · Mesure indisponible '+resp.status;return}
 const check=await resp.json();if(check.counted!==false || check.valid!==true){out.textContent+=' · Mesure à revoir';return}
}
out.textContent+=' · 6 contrôles de mesure sans comptage'
})().catch(err=>{document.querySelector('output').textContent='Échec du contrôle '+err.message})
