// Run with Node 20+ from the repository root. No browser, network or credentials required.
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
const root=new URL('../../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const html=read('anatomias/index.html'), inline=html.match(/<script>([\s\S]+?)<\/script>/)[1];
const collector=read('metrics/audience.js');
const book=read('anatomias/brochure.js'), pages=read('anatomias/brochure/pages.js'), form=read('anatomias/demande.js');
const tick=()=>new Promise(setImmediate);
const site='https://pelleas6.github.io/sites_app_android/anatomias/';
const play='https://play.google.com/store/apps/details?id=fr.pelleas.anatomias&hl=fr';
assert.match(html,/brochure\.js\?v=[0-9]+/);assert.match(html,/name="referrer" content="no-referrer"/);
assert.equal(html.match(/<html lang="fr"/g).length,1);
assert.ok(html.indexOf(inline)<html.indexOf('metrics/audience.js'));
assert.match(read('anatomias/site.js'),/let persistent = !new URLSearchParams\(location.search\).has\('apercu'\)/);
const ctas=html.match(/<a [^>]+data-store="[^"]+"[^>]*>/g);
assert.ok(ctas.length >= 4);
for(const place of ['menu','accueil','application','quiz-result'])assert.ok(ctas.some(row=>row.includes('data-store="'+place+'"')));
for(const cta of ctas)assert.equal(cta.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&'),play);
assert.ok(!/checked/i.test(html.match(/<input[^>]+id="actualites-pdf"[^>]+>/)[0]));
const test=async(q='',opts={})=>{
 let location=new URL(site+q),map=new Map(),storage=new Map(),requests=[],listener={},timers=[];
 if(opts.off)storage.set('ovnisAudienceOff','1');
 const listen=(name,fn)=>{(listener[name]??=[]).push(fn)};
 const emit=(name,e={})=>{for(const fn of listener[name]||[])fn(e)};
 function make(tag='div'){
  const cache={},handlers={};
  return {tag,style:{},hidden:false,dataset:{},classList:{toggle(){},contains(){return false}},contains:()=>false,firstChild:{textContent:''},textContent:'',
   focus(){},scrollIntoView(){},setAttribute(n,v){this[n]=v},hasAttribute(n){return n in this},querySelector(q){return cache[q]??=make()},
   append(){},closest(q){return q==='a[href]'?this:null},replaceChildren(...args){this.children=args},
   addEventListener(n,f){(handlers[n]??=[]).push(f)},fire(n='click',e={preventDefault(){}}){for(const f of handlers[n]||[])f(e)},
   showModal(){this.open=true},close(){this.open=false}};
 }
 const stores=ctas.map(s=>({...make('a'),dataset:{store:s.match(/data-store="([^"]+)"/)[1]},href:play}));
 const donor=stores.find(s=>s.dataset.store==='application'), id=n=>{if(!map.has(n))map.set(n,make());return map.get(n)};
 const box=make(),opener=make('a');
 function dynamic(){return [...id('lecture-zones').children??[],...id('lecture-liens').children??[]].filter(a=>a.tag==='a'&&a.href?.includes('play.google.com'))}
 const document={documentElement:{lang:'fr'},visibilityState:'visible',getElementById:id,addEventListener:listen,
  querySelector(q){if(q==='footer .wrap')return id('footer');
   if(q==='link[rel="canonical"]')return {href:site};
   if(q.includes('#application'))return opts.noDonor?null:donor;return null},
  querySelectorAll(q){return q==='a[href]'?[...stores,...dynamic()]:q==='a[data-store][href]'?stores:q==='[data-read-brochure]'?[opener]:[]},
  createElement(t){return t==='div'?box:make(t)}};
 const c={location,document,window:null,history:{state:null,replaceState(a,b,url){location.href=new URL(url,location).href}},
 navigator:{globalPrivacyControl:!!opts.gpc,doNotTrack:opts.dnt?'1':'0'},addEventListener:listen,crypto:webcrypto,URL,URLSearchParams,Intl,
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 performance:{now:()=>1},AbortController, setTimeout:(fn,ms)=>{timers.push(ms);return 1},clearTimeout:()=>{},setInterval(){},
 fetch:async(path,o={})=>{requests.push({path,body:o.body?JSON.parse(o.body):null});return{ok:true,json:async()=>({views:12,since:'2026-12-01'})}}};
 c.window=c;vm.createContext(c);
 for(const js of [inline,opts.noCollector?'':collector,pages,book,form])vm.runInContext(js,c);
 await tick();
 const click=target=>emit('click',{isTrusted:true,target});
 const open=()=>{opener.fire();assert.equal(id('lecteur-brochure').open,true);
  for(let k=1;k<c.ANATOMIAS_PAGES.length;k++)id('lecture-suivante').fire();
  assert.equal(id('lecteur-brochure').dataset.page,'6');
  assert.equal(dynamic().length,4);return dynamic()};
 const events=()=>requests.filter(r=>r.body).map(r=>r.body);
 return {click,stores,dynamic,events,c,open,id,requests,toggle:()=>box.querySelector('[data-audience-toggle]').fire()};
};
function check(u,hl,campaign){
 const url=new URL(u);
 assert.equal(url.origin,'https://play.google.com');assert.equal(url.pathname,'/store/apps/details');
 assert.equal(url.searchParams.get('id'),'fr.pelleas.anatomias');assert.equal(url.searchParams.get('hl'),hl);
 if(!campaign)assert.deepEqual([...url.searchParams.keys()],['id','hl']);
 else {
  assert.equal(url.searchParams.get('utm_campaign'),campaign);
  const tags=new URLSearchParams(url.searchParams.get('referrer'));
  for(const name of ['utm_source','utm_medium','utm_campaign','utm_content'])assert.equal(tags.get(name),url.searchParams.get(name));
 }
}
const movies=await test();
movies.c.ovnisAudience.lessonVideo('video_open');
movies.c.ovnisAudience.lessonVideo('not_allowed');
movies.c.ovnisAudience.lessonVideo('video_complete');
movies.click(movies.stores.find(el=>el.dataset.store==='organes'));await tick();
assert.deepEqual(movies.events().map(e=>e.event),['view','video_open','video_complete','store_click']);
assert.deepEqual(movies.events().at(-1).after,['video_open','video_complete']);
assert.equal(movies.events().at(-1).placement,'organes');
assert.ok(movies.events().every(e=>e.page==='anatomias'));
const direct=await test();assert.equal(direct.events().length,1);
for(const link of direct.stores)check(link.href,'fr','ovnis-anatomias-vitrine-'+link.dataset.store);
for(const link of direct.open())check(link.href,'fr','ovnis-anatomias-vitrine-brochure');
direct.click(direct.dynamic()[0]);direct.c.ovnisAudience.quizStart();direct.c.ovnisAudience.quizResult();
direct.click(direct.stores.find(link=>link.dataset.store==='quiz-result'));await tick();
assert.deepEqual(direct.events().map(e=>e.event),['view','store_click','quiz_start','quiz_result','quiz_store_click']);
assert.ok(direct.events().every(e=>e.page==='anatomias'));
assert.ok(direct.events()[0].visitor);
assert.ok(direct.events().slice(1).every(e=>e.visitor===undefined));
assert.equal(direct.events()[1].placement,'brochure');
assert.deepEqual(direct.events()[1].after,[]);
assert.equal(direct.events().at(-1).placement,'quiz-result');
assert.deepEqual(direct.events().at(-1).after,['quiz_start','quiz_result']);
assert.ok(!direct.requests.some(r=>r.path.includes('flux-test')||r.path.includes('/demande')||r.path.includes('/retrait')));
direct.toggle();for(const link of [...direct.stores,...direct.dynamic()])check(link.href,'fr');
direct.toggle();await tick();for(const link of direct.dynamic())check(link.href,'fr','ovnis-anatomias-vitrine-brochure');
console.log('Liens principaux, lecteur image et texte, classement du quiz, refus et réactivation validés.');
const tag='ovnis-anatomias-yt-es-2z9sdne-dg-desc';
const campaign='?utm_source=youtube&utm_medium=video&utm_campaign='+tag+'&utm_content=-2Z9sDNe_dg&gclid=prive&email=prive%40example.org';
const es=await test(campaign);
for(const link of [...es.stores,...es.open()]){
 check(link.href,'es',tag);assert.equal(new URL(link.href).searchParams.get('utm_content'),'-2Z9sDNe_dg');assert.ok(!link.href.includes('prive'));
}
es.click(es.dynamic()[2]);await tick();assert.equal(es.events()[1].campaign,tag);assert.equal(es.events()[1].medium,'paid');
assert.ok(!JSON.stringify(es.requests).includes('prive'));
for(const [q,hl] of [['?lang=en','en'],['?hl=es-419','es'],['?lang=en&hl=FR','fr'],['?lang=foo','fr'],[campaign+'&hl=fr','fr']]){
 const t=await test(q);for(const l of [...t.stores,...t.open()])assert.equal(new URL(l.href).searchParams.get('hl'),hl)
}
for(const opt of [{gpc:true},{off:true},{dnt:true},{noCollector:true},{noDonor:true}]){
 const t=await test(campaign,opt);
 for(const l of t.open())check(l.href,'es');
 if(!opt.noDonor){for(const l of t.stores)check(l.href,'es');assert.equal(t.events().length,0)}
}
for(const q of ['?apercu=5','?audience_test=1','#retrait='+'a'.repeat(48)]){
 const t=await test(q);for(const l of [...t.stores,...t.open()])check(l.href,'fr');
 assert.equal(t.events().length,0);assert.ok(!t.requests.some(r=>r.path.includes('brochure.')));
 if(q.startsWith('#')){assert.equal(t.c.location.hash,'#donnees');assert.ok(typeof t.id('retrait-confirmer').onclick==='function')}
 else assert.ok(t.c.location.searchParams.has('apercu')&&t.c.location.searchParams.get('audience_test')==='1');
}
console.log('Vidéo ES, langue explicite, tags, confidentialité, repli, aperçus et retrait validés. Aucun accès réseau.');
