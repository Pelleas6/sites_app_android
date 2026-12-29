// Run with node --test metrics/test_audience.cjs. No calls to the live site.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {webcrypto} = require('node:crypto');
const vm = require('node:vm');
const source = require('fs').readFileSync(__dirname + '/audience.js','utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));
async function visit(page, opts={}) {
  const values = opts.values || new Map();
  const localStorage = {getItem: k=>values.get(k) || null, removeItem: k=>values.delete(k),
    setItem(k,v) { if (opts.blocked) throw Error(); values.set(k,v); }};
  const listeners = {};
  const register = (type,cb) => listeners[type] = cb;
  const nodes = {};
  const get = k => nodes[k] ||= {textContent:'',firstChild:{textContent:''},addEventListener(type, cb){this[type] = cb}};
  const box = {querySelector:get,contains:()=>false};
  const link = {href:'https://play.google.com/store/apps/details?id='+(page==='anatomias'?'fr.pelleas.anatomias':'app.gameovertime.sega'),dataset:{store:'menu'},hasAttribute:()=>false,closest:()=>null};
  const document = {querySelector:()=>({append(){}}), querySelectorAll:s=>s==='a[href]'?[link]:[],
    createElement:()=>box, addEventListener:register,visibilityState:'visible',documentElement:{lang:opts.lang || 'fr'}};
  const location = new URL('https://pelleas6.github.io/sites_app_android/' + (page==='anatomias'?'anatomias':'game-overtime') +
    (page==='sega'?'-siga':'') + '/' + (opts.lang==='en'?'en.html':'') + (opts.query||''));
  const reads=[], posts=[];
  const fetch = async (url, init) => {
    assert.equal(init.credentials,'omit');
    assert.equal(init.referrerPolicy,'no-referrer');
    if(init.method==='POST') { posts.push(JSON.parse(init.body)); return {ok:true}; }
    reads.push(url);
    return {ok:!opts.failed, json:async()=>({unique_visitors:17,today:4,views:129,since:'2026-12-06',unique_from:'2026-12-27',through:'2026-12-29'})};
  };
  const ctx = {URL, URLSearchParams,AbortController,document,location,localStorage, fetch, setTimeout, clearTimeout,
    setInterval(){}, addEventListener:register, crypto:webcrypto,performance,
    navigator:{globalPrivacyControl:!!opts.gpc,doNotTrack:opts.dnt,locks:{request:async (name, fn)=>fn()}},
    gameLanguage:{text:(fr,en)=>document.documentElement.lang==='en'?en:fr}};
  ctx.window=ctx;
  vm.runInNewContext(source,ctx); await settle();
  return {values,link,get,posts,reads,ctx,fire: (event) =>listeners[event]({isTrusted:true,target:{closest:()=>link}})};
}
test('reloads and translations share a key only within their edition, never passed to Play',async()=>{
  const values=new Map();
  const a=await visit('sega',{values});
  const b=await visit('sega',{values,lang:'en'});
  const c=await visit('nintendo',{values});
  assert.ok(a.posts[0].visitor);
  assert.notEqual(a.posts[0].token,b.posts[0].token);
  assert.equal(a.posts[0].visitor,b.posts[0].visitor);
  assert.notEqual(a.posts[0].visitor,c.posts[0].visitor);
  assert.equal(b.posts[0].lang,'en');
  assert.equal(b.get('[data-people]').textContent,'Unique visitors');
  assert.ok(!a.link.href.includes(a.posts[0].visitor));
  const k='ovnis.reach.sega', old=JSON.parse(values.get(k));
  values.set(k,JSON.stringify({...old,until:Date.now()-1}));
  assert.notEqual((await visit('sega',{values})).posts[0].visitor, old.id);
  a.get('[data-audience-toggle]').click();
  assert.equal(values.size,1);
  assert.equal(values.get('ovnisAudienceOff'),'1');
  assert.equal(a.get('[data-total]').textContent,'17');
  assert.ok(!a.link.href.includes('utm_'));
});
test('GPC, DNT, opt-out and manual tests still display totals without recording',async()=>{
  for (const opts of [{gpc:true},{dnt:'1'},{values:new Map([['ovnisAudienceOff','1']])},{query:'?audience_test=1'}]) {
    const v=await visit('nintendo',opts);
    v.ctx.ovnisAudience.arcade('game_start');v.fire('click');await settle();
    assert.equal(v.posts.length,0); assert.equal(v.reads.length,1);
    assert.ok(!v.values.has('ovnis.reach.nintendo'));
    assert.equal(v.get('[data-total]').textContent,'17');assert.equal(v.get('[data-today]').textContent,'4');
  }
});
test('a failed read is not zero, and storage failure never creates a new unique visitor per view',async()=>{
  const v=await visit('nintendo',{blocked:true,failed:true});
  assert.equal(v.get('[data-total]').textContent,'—');
  assert.equal(v.get('[data-retry]').hidden,false);
  assert.equal(v.posts[0].visitor,undefined);
});
test('only previous steps are attached to a Play click and only a view carries the random key',async()=>{
  const v=await visit('sega',{query:'?utm_source=youtube&utm_medium=organic&utm_campaign=ovnis-test'});
  v.ctx.ovnisAudience.arcade('game_start'); v.fire('click');
  v.ctx.ovnisAudience.arcade('retro_start'); v.fire('click');
  await settle();
  assert.deepEqual(v.posts.filter(r=>r.event==='store_click').map(r=>r.after),[['game_start'],['game_start','retro_start']]);
  assert.ok(v.posts.slice(1).every(r=>!r.visitor));
  assert.equal(v.posts[0].medium,'organic');
});

test('Anatomias isolates the browser key, quiz stages, placement and e-mail campaign',async()=>{
  const values=new Map();
  const game=await visit('sega',{values});
  const v=await visit('anatomias',{values,query:'?utm_source=email&utm_medium=email&utm_campaign=ovnis-anatomias-mail-p01-c-a-midi'});
  const second=await visit('anatomias',{values});
  assert.ok(v.posts[0].visitor);
  assert.equal(v.posts[0].visitor,second.posts[0].visitor);
  assert.notEqual(v.posts[0].visitor,game.posts[0].visitor);
  v.ctx.ovnisAudience.arcade('game_start');
  v.ctx.ovnisAudience.quizStart();
  v.ctx.ovnisAudience.quizResult();
  v.link.dataset.store='quiz-result';v.fire('click');await settle();
  assert.deepEqual(v.posts.map(x=>x.event),['view','quiz_start','quiz_result','quiz_store_click']);
  assert.ok(v.posts.every(x=>x.page==='anatomias'&&x.source==='email'&&x.medium==='email'));
  assert.equal(v.posts.at(-1).placement,'quiz-result');
  assert.deepEqual(v.posts.at(-1).after,['quiz_start','quiz_result']);
  assert.ok(v.posts.slice(1).every(x=>x.visitor===undefined));
  assert.ok(!v.link.href.includes(v.posts[0].visitor));
  v.get('[data-audience-toggle]').click();
  assert.equal(values.size,1);assert.equal(values.get('ovnisAudienceOff'),'1');
  for (const opts of [{gpc:true},{dnt:'1'},{values},{query:'?audience_test=1'}]) {
    const v=await visit('anatomias',opts);
    v.ctx.ovnisAudience.quizStart();v.ctx.ovnisAudience.quizResult();v.fire('click');await settle();
    assert.equal(v.posts.length,0);assert.equal(v.reads.length,1);
    assert.ok(!v.values.has('ovnis.reach.anatomias'));
  }
});
