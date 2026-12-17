// Un service, un volume privé et un répertoire d'export par édition.
// Aucun fichier de contacts n'est servi en HTTP. Ce processus n'envoie pas de courriel.
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');
const {DatabaseSync} = require('node:sqlite');
const {domainToASCII} = require('node:url');
const ORIGIN = 'https://pelleas6.github.io';
const editions = new Map([
  ['8-consoles', ['8 Consoles', 'game-overtime']],
  ['pixel-retro', ['Pixel Rétro', 'game-overtime-siga']]
]);
const DAY = 86400000;
function wording(id) {
  const [name, slug] = editions.get(id);
  return {
    id, name, page: ORIGIN + '/sites_app_android/' + slug + '/',
    launch:'Préviens-moi par e-mail dès que Game OverTime – '+name+' sera disponible sur Google Play.',
    offers:'Je souhaite aussi recevoir par e-mail les nouveautés et les offres d’OVNIS.APP pour '+name+'.'
  };
}
function replace(name, bytes) {
  const temp = name + '.' + crypto.randomBytes(10).toString('hex');
  fs.writeFileSync(temp, bytes, {flag:'wx',mode:0o600,flush:true});
  fs.renameSync(temp,name);
}
function emailAddress(value) {
  if (typeof value !== 'string'|| value.length > 254 || /[\x00-\x20\x7f]/.test(value)) return '';
  const [user,raw,...rest]=value.toLowerCase().split('@');
  if (rest.length || !user || !raw || user.length>64 || user.startsWith('.') || user.endsWith('.') ||
      user.includes('..') || !/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+$/.test(user) || /[\\/:?#%\[\]]/.test(raw)) return '';
  const host=domainToASCII(raw);
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(host)
     || user.length+1+host.length>254 || /\.(test|local|invalid|example|localhost)$/.test(host)) return '';
  return user+'@'+host;
}

function register(dir,kit,id) {
  const info=wording(id);
  function check() {
    if (fs.readFileSync(kit+'/Lisez-moi.txt','utf8').split(/\r?\n/)[0].trim()!==id) throw Error('Dossier incorrect');
  }
  check();
  const marker=dir+'/edition';
  if (!fs.existsSync(marker)) fs.writeFileSync(marker,id,{flag:'wx',mode:0o600});
  if (fs.readFileSync(marker,'utf8')!==id) throw Error('Volume incorrect');
  const db=new DatabaseSync(dir+'/'+id+'.sqlite');
  db.exec('PRAGMA secure_delete=ON; PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL;');
  const lists=['alertes','prospects'];
  const sql=lists.map(table=>{
    db.exec('CREATE TABLE IF NOT EXISTS '+table+' (email TEXT PRIMARY KEY, at INTEGER NOT NULL, token TEXT NOT NULL UNIQUE, consent TEXT NOT NULL)');
    return {
      insert:db.prepare('INSERT INTO '+table+' VALUES (?,?,?,?) ON CONFLICT(email) DO UPDATE SET at=excluded.at, consent=excluded.consent'),
      del:db.prepare('DELETE FROM '+table+' WHERE email=?'),
      purge:db.prepare('DELETE FROM '+table+' WHERE at<=?'),
      find:db.prepare('SELECT email FROM '+table+' WHERE token=?'),
      all:db.prepare('SELECT * FROM '+table+' ORDER BY at')
    };
  });
  const clean=now=>sql.reduce((a,t)=>a+t.purge.run(now-365*DAY).changes,0);
  let dirty=true;
  function refresh() {
    dirty=true;
    check();
    const stamp=new Date().toISOString();
    lists.forEach((list,i)=>{
      const rows=sql[i].all.all().map(row=>({
        edition:id, application:'Game OverTime – '+info.name, finalite:i?'nouveautes_et_offres':'alerte_unique_google_play',
        email:row.email, consentement:true, date_utc:new Date(row.at).toISOString(),
        expiration_utc:new Date(row.at+365*DAY).toISOString(), texte_accepte:row.consent,
        origine:info.page+'#android', verification_boite_mail:false, desinscription:info.page+'#retrait='+row.token
      }));
      replace(kit+'/'+list+'.json',JSON.stringify({
        edition:id, mise_a_jour:stamp,
        usage:(i?'Nouveautés et offres uniquement pour ':'Un seul e-mail de disponibilité Google Play uniquement pour ')+info.name+
          '. Accord déclaré, adresse non vérifiée. Vérifier les oppositions et la date avant usage. Aucun envoi automatique.',
        [list]:rows
      },null,2)+'\n');
    });
    dirty=false;
  }
  function maintenance(now=Date.now()) {
    check();
    if(clean(now)) dirty=true;
    for(const kind of ['retraits','notifies']) {
      const file=kit+'/'+kind+'.txt';
      if(!fs.existsSync(file))continue;
      const stat=fs.lstatSync(file);
      if(!stat.isFile()||!stat.size||stat.size>65536)continue;
      const contents=fs.readFileSync(file,'utf8');
      const pending=[];
      for (const line of contents.split(/\r?\n/)) {
        const address=emailAddress(line.trim());
        if (!address) {if(line.trim())pending.push(line);continue}
        sql[0].del.run(address);
        if (kind==='retraits')sql[1].del.run(address);
        dirty=true;
      }
      if (dirty) refresh();
      if (contents===fs.readFileSync(file,'utf8') && pending.join('\n')!==contents)replace(file,pending.join('\n'));
    }
    if(dirty)refresh();
  }
  function record(email,marketing,now=Date.now()) {
    check();
    db.exec('BEGIN IMMEDIATE');
    try {
      clean(now);
      for(const i of marketing?[0,1]:[0]) {
        sql[i].insert.run(email,now,crypto.randomBytes(24).toString('hex'),i?info.offers:info.launch);
      }
      db.exec('COMMIT');
    }catch(error){db.exec('ROLLBACK');throw error}
    refresh();
  }
  function remove(token) {
    check();
    const row=sql[0].find.get(token)||sql[1].find.get(token);
    if(row) for(const t of sql)t.del.run(row.email);
    refresh();
  }
  maintenance();
  return {record,remove,maintenance,info,close:()=>db.close()};
}
function serve(registry) {
  let minute=0,addresses=new Map(),key=crypto.randomBytes(32),count=0;
  const server=http.createServer({maxHeaderSize:8192,requestTimeout:12000,headersTimeout:9000},(req,res)=>{
    const end=(status,body='')=>{res.statusCode=status;res.end(body)};
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'");
    res.setHeader('Vary','Origin');
    if(req.url==='/health'&&req.method==='GET')return end(200,'ok '+registry.info.id);
    if(req.url!=='/alerte'&&req.url!=='/retrait')return end(404);
    if(req.headers.origin!==ORIGIN)return end(403);
    res.setHeader('Access-Control-Allow-Origin',ORIGIN);
    if (req.method==='OPTIONS'){
      res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
      return end(204);
    }
    if(req.method!=='POST')return end(405);
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return end(415);
    if(!req.headers['content-length'] || Number(req.headers['content-length'])>2048)return end(413);
    const now=Math.floor(Date.now()/60000);
    if(now!==minute){minute=now;addresses.clear();count=0;key=crypto.randomBytes(32)}
    const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress);
    const id=crypto.createHmac('sha256',key).update(ip).digest('hex');
    const hits=(addresses.get(id)||0)+1;
    if(++count>300||hits>12){res.setHeader('Retry-After','60');return end(429)}
    addresses.set(id,hits);
    let bytes=0;const chunks=[];
    req.on('data',chunk=>{bytes+=chunk.length;if(bytes<=2048)chunks.push(chunk)});
    req.on('error',()=>{if(!res.headersSent)end(400)});
    req.on('end',()=>{
      if(res.writableEnded)return;
      if(bytes>2048)return end(413);
      let body;
      try {body=JSON.parse(Buffer.concat(chunks).toString('utf8'))} catch{return end(400)}
      if(!body || typeof body!=='object' || Array.isArray(body))return end(400);
      try {
        const info=registry.info;
        if(body.edition!==info.id)return end(422);
        if(req.url==='/retrait') {
          if(Object.keys(body).length!==2||typeof body.token!=='string'|| !/^[a-f0-9]{48}$/.test(body.token))return end(400);
          registry.remove(body.token);
          return end(204);
        }
        const email=emailAddress(body.email);
        if(!email||typeof body.marketing!=='boolean'||body.launch!==info.launch||
           body.offers!==(body.marketing?info.offers:'')||Object.keys(body).length!==5)return end(422);
        // Les copies en cache de la vitrine 8 Consoles ne doivent plus inscrire de contacts.
        // Le retrait reste disponible pour les adresses déjà inscrites.
        if (info.id==='8-consoles') return end(410);
        registry.record(email,body.marketing);
        return end(204);
      } catch { console.warn('Echec de stockage');return end(503) }
    });
  });
  server.maxConnections=64;
  server.setTimeout(15000);
  return server;
}
async function boot() {
  process.umask(0o077);
  const registry=register('/data','/kit',process.env.EDITION);
  setInterval(()=>{try{registry.maintenance()}catch{console.warn('Actualisation impossible')}},15000).unref();
  const server=serve(registry);
  server.listen(8080,'0.0.0.0',()=>console.log(registry.info.id+' | OK | base et listes privées prêtes'));
  process.on('SIGTERM',()=>server.close(()=>{registry.close();process.exit(0)}));
}
module.exports={boot,wording,register,serve,ORIGIN};
