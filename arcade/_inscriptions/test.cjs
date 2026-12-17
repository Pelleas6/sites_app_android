// node --experimental-sqlite test.cjs — uniquement des dossiers temporaires et l'interface locale.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {register,serve,ORIGIN}=require('./serveur.cjs');
const temp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'ovnis-test-'));
const email='meme+contact@example.org';
async function setup(t,id){
  const dir=temp(),kit=temp();
  fs.writeFileSync(kit+'/Lisez-moi.txt',id+'\n');
  const reg=register(dir,kit,id);
  const srv=serve(reg);
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  t.after(()=>{srv.close();reg.close();for(const d of [dir,kit])fs.rmSync(d,{recursive:true,force:true})});
  const get=(url,opt={})=>fetch('http://127.0.0.1:'+srv.address().port+url,opt);
  const post=async (data,url='/alerte',origin=ORIGIN)=>get(url,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
  const form=(marketing=false)=>({edition:id,email,marketing,launch:reg.info.launch,offers:marketing?reg.info.offers:''});
  const rows=list=>{
    const f=kit+'/'+list+'.json';
    assert.equal(fs.statSync(f).mode&0o777,0o600);
    const obj=JSON.parse(fs.readFileSync(f));
    assert.equal(obj.edition,id);
    for(const row of obj[list]){
      assert.equal(row.edition,id);
      assert.equal(row.application,'Game OverTime – '+reg.info.name);
      assert.equal(row.finalite,list==='alertes'?'alerte_unique_google_play':'nouveautes_et_offres');
    }
    return obj[list];
  };
  return {dir,kit,reg,get,post,form,a:()=>rows('alertes'),p:()=>rows('prospects')};
}
test('Deux volumes, même adresse, consentements indépendants, doublons et retrait ciblé',async t=>{
  const n=await setup(t,'8-consoles'),s=await setup(t,'pixel-retro');
  assert.throws(()=>register(n.dir,s.kit,'pixel-retro'));
  assert.throws(()=>register(n.dir,s.kit,'8-consoles'));
  assert.equal((await s.post(n.form())).status,422);
  assert.equal((await n.post(s.form(true))).status,422);
  // Données constituées avant la sortie. Les anciennes pages ne peuvent plus en ajouter.
  n.reg.record(email,true);
  assert.equal((await n.post(n.form(true))).status,410);
  assert.equal((await n.post({...n.form(),email:'nouvelle@example.org'})).status,410);
  assert.equal((await n.get('/health')).status,200);
  assert.equal((await s.post({...s.form(),email:email.toUpperCase()})).status,204);
  assert.equal((await s.post(s.form())).status,204);
  assert.deepEqual([n.a().length,n.p().length,s.a().length,s.p().length],[1,1,1,0]);
  assert.equal(n.p()[0].email,email);
  assert.notEqual(n.a()[0].desinscription,s.a()[0].desinscription);
  assert.ok(n.p()[0].desinscription.startsWith(ORIGIN+'/sites_app_android/game-overtime/#retrait='));
  const token=n.p()[0].desinscription.split('=')[1];
  assert.equal((await s.post({edition:'pixel-retro',token},'/retrait')).status,204);
  assert.equal(s.a().length,1);
  assert.equal((await n.post({edition:'8-consoles',token},'/retrait')).status,204);
  assert.deepEqual([n.a().length,n.p().length,s.a().length,s.p().length],[0,0,1,0]);
});
test('Origine, autorisation explicite, limites et absence de lecture publique',async t=>{
  const n=await setup(t,'8-consoles');
  const cors=await n.get('/alerte',{method:'OPTIONS',headers:{origin:ORIGIN}});
  assert.equal(cors.headers.get('access-control-allow-origin'),ORIGIN);
  assert.equal((await n.post(n.form(),'/alerte','https://example.org')).status,403);
  for(const payload of [{marketing:'yes'},{marketing:true},{launch:''},{email:'@example.org'},{email:'bad..addr@example.org'},{email:'test@localhost'},{foo:'x'}]){
    assert.equal((await n.post({...n.form(),...payload})).status,422);
  }
  assert.equal((await n.post({...n.form(),foo:'x'.repeat(2500)})).status,413);
  for(const item of ['alertes.json','prospects.json','8-consoles.sqlite','alerte?demo=1'])assert.equal((await n.get('/'+item)).status,404);
  assert.equal((await n.get('/alerte',{headers:{origin:ORIGIN}})).status,405);
  assert.equal(n.a().length+n.p().length,0);
  for(let i=0;i<5;i++)await n.post(n.form());
  assert.equal((await n.post(n.form())).status,429);
});
test('Persistance, fin de l’alerte, opposition de l’équipe, expiration et suppression',async t=>{
  const s=await setup(t,'pixel-retro');
  const now=Date.now();
  s.reg.record(email,true,now);
  const again=register(s.dir,s.kit,'pixel-retro');again.close();
  assert.equal(s.a()[0].email,email);
  fs.writeFileSync(s.kit+'/notifies.txt',email+'\n');
  s.reg.maintenance(now);
  assert.equal(s.a().length,0);assert.equal(s.p().length,1);
  fs.writeFileSync(s.kit+'/retraits.txt',email+'\n');
  s.reg.maintenance(now);
  assert.equal(s.p().length,0);
  assert.equal(fs.readFileSync(s.kit+'/retraits.txt','utf8'),'');
  s.reg.record(email,true,now);
  s.reg.maintenance(now+365*86400000);
  assert.equal(s.a().length+s.p().length,0);
});
