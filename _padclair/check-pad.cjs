/* Runs in Node, with a stub controller, no browser or network calls. */
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync(process.argv[2]||"pad.js","utf8");
const root='https://padclair.srv1768682.hstgr.cloud/';
function run({lang='fr',dnt=false,fail=false,no=false,test=false,denied=false,referrer='',from='',source='direct',section='home',sharing='none'}={}){
 const byId={},events={},sent=[],dirs=[],vals=[],meters=[],storage={};
 let now=10,pads=[],task;const shared=[],feedbacks=[];
 const el=()=>{const state=new Set();return {textContent:'',disabled:false,hidden:false,attrs:{},
   nextElementSibling:{},dataset:{},replaceChildren(...args){this.list=args;},
   getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},
   classList:{toggle:(k,on)=>on?state.add(k):state.delete(k),remove:k=>state.delete(k),contains:k=>state.has(k)},
   addEventListener(k,f){this[k]=f;}}};
 const id=k=>byId[k]??=el();
 const sellerField={value:'',selected:false,select(){this.selected=true;}};
 id('copySeller').hidden=true;id('copySeller').querySelector=()=>sellerField;
 id('copy').hidden=true;id('copy').querySelector=()=>({value:'',select(){}});
 id('play').href='https://play.google.com/store/apps/details?id=app.cartouche.player';
 id('returnBox').hidden=id('thanks').hidden=true;
 id('lang').href=root+'en.html';id('discover').href=new URL('../game-overtime/?lang=fr#salon',root).href;
 for(let i=0;i<17;i++){const e=el();e.dataset.b=String(i);dirs.push(e);}
 for(let i=0;i<2;i++){vals.push(el());meters.push(el());}
 const doc={hidden:false,referrer,documentElement:{lang},getElementById:id,querySelectorAll:q=>({'meter':meters,'[data-b]':dirs,'.axis-row output':vals}[q]||[]),body:el(),addEventListener:(k,fn)=>events[k]=fn};
 doc.body.dataset.page=section;
 const window={addEventListener:(k,fn)=>events[k]=fn};
 const env={document:doc,window,URL,URLSearchParams,Option:class{},location:new URL(root+(section==='used'?(lang==='fr'?'tester-manette-occasion/':'en/used-controller-check/'):'')+'?email=private'+(test?'&audience_test=1':'')+(from?'&from='+from:'')),
    navigator:{...(sharing==='native'?{share:async v=>{shared.push(v)}}:{}),...(sharing==='clip'?{clipboard:{writeText:async v=>{shared.push(v)}}}:{}),doNotTrack:dnt?'1':'0',getGamepads:no?undefined:()=>{if(fail)throw Error('disabled');return pads;}},
    localStorage:{getItem:k=>{if(denied)throw Error('unavailable');return storage[k]},setItem:(k,v)=>storage[k]=v},
    performance:{now:()=>now},setTimeout:f=>task=f,requestAnimationFrame:f=>task=f,clearTimeout(){},cancelAnimationFrame(){},
    fetch:async (url,options)=>{if(url==='/feedback'){feedbacks.push(JSON.parse(options.body));return {ok:true,status:test?200:204}} assert.equal(url,'/events');const event=options.body.split('.')[0];assert.match(event,/^[a-z]+$/);assert.equal(options.body,[event,section,source,lang].join('.'));sent.push(event);return {ok:true}}};
 vm.runInNewContext(code,env);
 return {id,sent,dirs,meters,vals,doc,events,shared,sellerField,feedbacks,set(p){pads=p;events.gamepadconnected()},replace(p){pads=p},disconnect(p,removed){pads=p;events.gamepaddisconnected({gamepad:removed})},step(ms=16){now+=ms;task()}};
}
const pad=(index=0,mapping='standard')=>({index,connected:true,mapping,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]});
for(const lang of ['fr','en']){
 const b=run({lang,test:true}),first=pad(),other=pad(1);
 const centre=()=>{b.id('rest').onclick();for(let j=0;j<127;j++)b.step();assert.equal(b.id('trials').hidden,false)};
 first.axes[0]=.23;
 b.set([first,other]);centre();
 const previous=b.id('trials').textContent;
 assert.match(previous,/23%/);
 b.disconnect([first,null],other);
 assert.equal(b.id('trials').textContent,previous);
 assert.equal(b.id('trials').hidden,false);
 b.disconnect([],first);
 assert.equal(b.id('trials').hidden,true,lang+' stale result on disconnect');
 b.set([pad()]);
 assert.equal(b.id('trials').hidden,true);
 centre();
 assert.doesNotMatch(b.id('trials').textContent,/23%/);
 b.set([first,other]);b.disconnect([null,other],first);
 assert.equal(b.id('trials').hidden,true);
 centre();
 b.doc.hidden=true;b.events.visibilitychange();
 b.disconnect([],other);
 b.doc.hidden=false;b.events.visibilitychange();
 assert.equal(b.id('trials').hidden,true,lang+' stale result after resume');
 assert.deepEqual(b.sent,[]);
}
console.log('OK: FR/EN selected and secondary controller disconnect, replacement, reconnect, hidden tab and QA');
for(const [host,source] of [
 ['launch.ignlab.net','ignlab'],['toolalternatives.com','toolalt'],['www.nosignuptools.com','nstools'],
    ['game-nav.com','gamenav'],['ggatlas.app','ggatlas'],['keyboardtester.click','keytest'],
    ['toolatlas.io','tatlas'],['pcgamingtools.com','pctools'],
 ['techtools.cz','techtools'],['www.freenosignup.com','freens'],
 ['techtools.cz.invalid','referral'],['freenosignup.com.invalid','referral'],
 ['nosignuptools.com.invalid','referral'],['www.google.fr','search'],['padclair.srv1768682.hstgr.cloud','inside']
]){
 const referrer='https://'+host+'/some/path?x=private';
 const b=run({referrer,source,lang:'en'});b.set([pad()]);
 b.id('play').click({isTrusted:true,button:0});
 assert.deepEqual(b.sent,['open','start','shop']);
 assert(!b.id('play').href.includes('private'));
 if(['ignlab','toolalt','nstools','gamenav','ggatlas','keytest','tatlas','pctools','techtools','freens'].includes(source))
   assert.equal(new URL(b.id('play').href).searchParams.get('utm_content'),'home-en-referral');
 for(const prefs of [{test:true},{dnt:true},{denied:true},{from:'legacy'}])
   assert.deepEqual(run({referrer,...prefs}).sent,[]);
 assert.deepEqual(run({referrer,from:'shared',source:'shared'}).sent,['open']);
}
assert.deepEqual(run({from:'ignlab',source:'direct'}).sent,['open']);
console.log('OK: directory hosts, no URL or label shared with store, opt-out, legacy, QA and referral spoofing by query parameter');
let a=run({}),p=pad();
assert.deepEqual(a.sent,['open']);
assert.equal(new URL(a.id('play').href).searchParams.get('utm_campaign'),'padclair-v1');
assert.equal(new URLSearchParams(new URL(a.id('play').href).searchParams.get('referrer')).get('utm_campaign'),'padclair-v1');
assert(!a.id('play').href.includes('private'));
a.id('demo').onclick();a.step();assert(!a.id('demoFlag').hidden);assert(a.id('rest').disabled);
a.set([null,p]);assert(a.id('demoFlag').hidden);assert.equal(a.id('hits').textContent,'0');
p.buttons[0].pressed=true;a.step();for(let j=0;j<125;j++)a.step();
assert.equal(a.id('hits').textContent,'1');assert.equal(a.id('held').textContent,'2.0 s');assert(a.dirs[0].classList.contains('lit'));
p.buttons[0].pressed=false;a.step();p.buttons[0].pressed=true;a.step();
assert.equal(a.id('hits').textContent,'2');
p.buttons[6].value=.4;p.axes[0]=-.18;p.axes[3]=.05;a.step();assert.equal(a.meters[0].value,.4);
a.id('rest').onclick();for(let j=0;j<127;j++)a.step();assert.match(a.id('result').textContent,/18%.*5%/);
a.id('reset').onclick();a.step();assert.equal(a.id('hits').textContent,'0');
a.id('rest').onclick();a.step(800);assert.match(a.id('result').textContent,/interrompue/);
const two=pad(1,'');two.buttons[3].pressed=true;
a.set([p,two]);assert.equal(a.id('devices').hidden,false);a.id('devices').value='1';a.id('devices').onchange({target:a.id('devices')});
assert(!a.id('raw').hidden);assert.match(a.id('raw').textContent,/B3/);assert(a.id('axes').hidden);
a.set([]);assert.equal(a.id('hits').textContent,'0');assert(a.id('rest').disabled);assert.match(a.id('message').textContent,/déconnectée/);
a.id('play').click({isTrusted:true,button:0});a.id('play').click({isTrusted:true,button:0});
assert.deepEqual(a.sent,['open','demo','start','centre','shop']);
a.id('toggle').onclick();assert(!a.id('play').href.includes('utm_'));assert(!a.id('discover').href.includes('utm_'));
for(const pref of [{test:true},{dnt:true},{denied:true}]){
 const b=run(pref);b.set([p]);b.id('play').click({isTrusted:true,button:0});
 assert.deepEqual(b.sent,[]);assert(!b.id('play').href.includes('utm_'));
}
for(const pref of [{fail:true},{no:true}]){
 const b=run({...pref,lang:'en'});assert.equal(b.id('status').textContent,'API unavailable');b.id('demo').onclick();assert.equal(b.id('status').textContent,'Preview');
}
// No real navigation, events or purchases. Check the voluntary response after a store visit.
const genuine={isTrusted:true,button:0};
const visit=(b,ms=20000)=>{
 b.id('play').click(genuine);
 assert(b.id('returnBox').hidden);
 b.doc.hidden=true;b.events.visibilitychange();b.step(ms);
 b.doc.hidden=false;b.events.visibilitychange();
};
const yes=run();
yes.id('report').onclick(genuine);assert.deepEqual(yes.sent,['open']);
visit(yes);assert(!yes.id('returnBox').hidden);
yes.id('report').onclick({isTrusted:false});assert(!yes.sent.includes('report'));
yes.id('report').onclick(genuine);yes.id('report').onclick(genuine);
assert(yes.id('returnBox').hidden);assert(!yes.id('thanks').hidden);
visit(yes);assert(yes.id('returnBox').hidden);
assert.deepEqual(yes.sent,['open','shop','report']);
const skip=run();visit(skip);skip.id('skip').onclick();visit(skip);assert(skip.id('returnBox').hidden);
assert.deepEqual(skip.sent,['open','shop']);
const revoke=run();visit(revoke);revoke.id('toggle').onclick();assert(revoke.id('returnBox').hidden);
revoke.id('report').onclick(genuine);assert(!revoke.sent.includes('report'));
const expired=run();visit(expired,3600001);assert(expired.id('returnBox').hidden);
for(const pref of [{test:true},{dnt:true},{denied:true}]){
 const b=run(pref);visit(b);assert(b.id('returnBox').hidden);assert.deepEqual(b.sent,[]);
}
console.log("Passed: demo/standard, hold, release, sticks, triggers, reset, interrupted sampling, multiple pads, raw mode, disconnect, UTM, privacy, deduplication, fallback and optional reply (closed, accepted, expired, disabled).");

for (const opts of [{},{test:true},{dnt:true},{from:'legacy'}]){
 const a=run(opts);
 for(let i=0;i<2;i++){a.id('clip').playing();a.id('clip').ended();a.id('tryclip').click();}
 assert.deepEqual(a.sent,Object.keys(opts).length?[]:['open','video','finish','tryvid']);
}
console.log('OK: video starts, ends, return to test, no duplicates or QA activity');

(async()=>{
 const fr=run({section:'used',sharing:'native'});
 await fr.id('shareSeller').onclick();
 assert.match(fr.shared[0].text,/vendeur|manette/i);
 assert.equal(fr.shared[0].url,root+'tester-manette-occasion/?from=shared');
 assert.deepEqual(fr.sent,['open','share']);
 const en=run({lang:'en',section:'used',sharing:'clip',dnt:true});
 await en.id('shareSeller').onclick();
 assert.match(en.shared[0],/controller/i);
 assert.match(en.shared[0],/https:\/\/padclair\.srv1768682\.hstgr\.cloud\/en\/used-controller-check\/$/);
 assert(!en.shared[0].includes('private'));assert.deepEqual(en.sent,[]);
 const fallback=run({section:'used'});await fallback.id('shareSeller').onclick();
 assert(!fallback.id('copySeller').hidden);assert(fallback.sellerField.selected);assert.match(fallback.sellerField.value,/https:/);assert.deepEqual(fallback.sent,['open']);
 const home=run({sharing:'clip'});await home.id('share').onclick();
 assert.equal(home.shared[0],root+'?from=shared');
 console.log('OK: used-controller invitation, FR/EN, native and clipboard sharing, and opt-out');
})().catch(err=>{console.error(err);process.exitCode=1;});

(async()=>{
 const a=run({dnt:true});a.id('feedbackTopic').value='buttons';a.id('feedbackMessage').value='Double appui';
 await a.id('feedbackSend').onclick({isTrusted:false});assert.equal(a.feedbacks.length,0);
 await a.id('feedbackSend').onclick({isTrusted:true});await a.id('feedbackSend').onclick({isTrusted:true});
 assert.deepEqual(a.feedbacks,[{lang:'fr',topic:'buttons',message:'Double appui',qa:false}]);
 assert.deepEqual(a.sent,[]);assert(a.id('feedbackSend').disabled);
 const b=run({test:true,lang:'en'});b.id('feedbackTopic').value='missing';b.id('feedbackMessage').value='QA';
 await b.id('feedbackSend').onclick({isTrusted:true});assert.deepEqual(b.feedbacks,[{lang:'en',topic:'missing',message:'QA',qa:true}]);
 const c=run();c.id('feedbackTopic').value='unknown';c.id('feedbackMessage').value='invalid';await c.id('feedbackSend').onclick({isTrusted:true});assert.equal(c.feedbacks.length,0);
 console.log('OK: voluntary private feedback in both languages and QA separation');
})().catch(err=>{console.error(err);process.exitCode=1;});

// A held input at initial detection, after switching controllers or after a reset
// is a baseline state, not a counted new press. A hidden/replaced pad must not
// retain another device's three trial rows. These tests are offline and QA-only.
let regressionPassed=0, regressionFailed=[];
for(const lang of ['fr','en']){
 const scenarios={
  'held at first detection'(){const b=run({lang,test:true}),p=pad();p.buttons[0].pressed=true;b.set([p]);assert.equal(b.id('hits').textContent,'0');assert(b.dirs[0].classList.contains('lit'));assert.deepEqual(b.sent,[])},
  'next genuine press'(){const b=run({lang,test:true}),p=pad();p.buttons[0].pressed=true;b.set([p]);p.buttons[0].pressed=false;b.step();p.buttons[0].pressed=true;b.step();assert.equal(b.id('hits').textContent,'1')},
  'reset while held'(){const b=run({lang,test:true}),p=pad();b.set([p]);p.buttons[0].pressed=true;b.step();b.id('reset').onclick();b.step();assert.equal(b.id('hits').textContent,'0');assert(b.dirs[0].classList.contains('lit'))},
  'raw controller held'(){const b=run({lang,test:true}),p=pad(0,'');p.buttons[3].pressed=true;b.set([p]);assert.equal(b.id('hits').textContent,'0');assert.match(b.id('raw').textContent,/B3/);assert(!b.dirs[3].classList.contains('lit'))},
  'selected controller changed while held'(){const b=run({lang,test:true}),p=pad(),q=pad(1);q.buttons[2].pressed=true;b.set([p,q]);b.id('devices').onchange({target:{value:'1'}});assert.equal(b.id('hits').textContent,'0');assert(b.dirs[2].classList.contains('lit'))},
  'reconnection held'(){const b=run({lang,test:true}),p=pad(),q=pad();b.set([p]);b.disconnect([],p);q.buttons[0].pressed=true;b.set([q]);assert.equal(b.id('hits').textContent,'0')},
  'resume with held button'(){const b=run({lang,test:true}),p=pad();b.set([p]);b.doc.hidden=true;b.events.visibilitychange();p.buttons[0].pressed=true;b.doc.hidden=false;b.events.visibilitychange();assert.equal(b.id('hits').textContent,'0');assert(b.dirs[0].classList.contains('lit'))},
  'replacement with same index while hidden'(){const b=run({lang,test:true}),p=pad(),q=pad();p.axes[0]=.23;b.set([p]);b.id('rest').onclick();for(let i=0;i<127;i++)b.step();assert.match(b.id('trials').textContent,/23%/);b.doc.hidden=true;b.events.visibilitychange();b.replace([q]);b.doc.hidden=false;b.events.visibilitychange();assert(b.id('trials').hidden);assert.doesNotMatch(b.id('trials').textContent,/23%/)},
  'pagehide and restore'(){const b=run({lang,test:true}),p=pad();p.axes[0]=.23;b.set([p]);b.id('rest').onclick();for(let i=0;i<127;i++)b.step();b.events.pagehide();p.buttons[0].pressed=true;b.events.pageshow();assert(b.id('trials').hidden);assert.equal(b.id('hits').textContent,'0')},
  'normal demo'(){const b=run({lang,test:true});b.id('demo').onclick();b.step();assert(!b.id('demoFlag').hidden);assert(b.id('rest').disabled);assert.deepEqual(b.sent,[])}
 };
 for(const [name,check] of Object.entries(scenarios)){try{check();regressionPassed++}catch(e){regressionFailed.push(lang+' '+name+': '+e.message)}}
}
console.log('Controller state regression: '+regressionPassed+'/'+(regressionPassed+regressionFailed.length));
for(const failure of regressionFailed) console.error(failure);
if(regressionFailed.length)process.exitCode=1;
