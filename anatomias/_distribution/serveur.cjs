// Service de remise de la brochure. Aucun serveur de fichiers, aucune route de lecture des contacts.
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');
const {DatabaseSync} = require('node:sqlite');
const {domainToASCII} = require('node:url');
const ORIGIN = 'https://pelleas6.github.io';
const SITE = ORIGIN + '/sites_app_android/anatomias/';
const CONSENT = 'J’accepte de recevoir par e-mail des actualités et offres d’Anatomias de la part d’OVNIS.APP.';
const NAME = 'Anatomias-Decouverte.pdf';
const FINGERPRINT = 'cbbf9bdfb9ba0e9222c98b4dad9c521e10cffa5b6506976ecc2c04a3920e0252';
const SEALED = 'https://raw.githubusercontent.com/Pelleas6/sites_app_android/fea1be61b6240d8bf98d3e7ace6ea994d73ab153/anatomias/_distribution/brochure.gcm';
const DAY = 86400000;
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const good = data => data.length === 1720602 && sha(data) === FINGERPRINT;
function unseal(data, key) {
  const d = crypto.createDecipheriv('aes-256-gcm',Buffer.from(key,'hex'),data.subarray(0,12));
  d.setAuthTag(data.subarray(-16));
  const file = Buffer.concat([d.update(data.subarray(12,-16)), d.final()]);
  if (!good(file)) throw Error('Empreinte invalide');
  return file;
}
function replace(name, bytes) {
  const temp = name + '.' + crypto.randomBytes(10).toString('hex');
  fs.writeFileSync(temp, bytes, {flag:'wx',mode:0o600,flush:true});
  fs.renameSync(temp,name);
}
async function document(dataDir) {
  const path = dataDir+'/'+NAME;
  if (fs.existsSync(path)) {
    const file = fs.readFileSync(path);
    if (good(file)) return file;
  }
  const r = await fetch(SEALED,{signal:AbortSignal.timeout(25000),redirect:'error'});
  if (!r.ok) throw Error('Archive indisponible '+r.status);
  const bytes = unseal(Buffer.from(await r.arrayBuffer()),process.env.DOC_KEY);
  replace(path,bytes);
  return bytes;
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
function register(dataDir,nodDir) {
  const db=new DatabaseSync(dataDir+'/demandes.db');
  db.exec('PRAGMA secure_delete=ON; PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL; '+
    'CREATE TABLE IF NOT EXISTS demandes (email TEXT PRIMARY KEY, at INTEGER NOT NULL);'+
    'CREATE TABLE IF NOT EXISTS optin (email TEXT PRIMARY KEY, at INTEGER NOT NULL, token TEXT UNIQUE, consent TEXT NOT NULL);');
  const purge=now=>{
    db.prepare('DELETE FROM demandes WHERE at<=?').run(now-7*DAY);
    const expired=db.prepare('DELETE FROM optin WHERE at<=?').run(now-365*DAY).changes;
    return expired;
  };
  const exportList=()=>{
    const prospects=db.prepare('SELECT * FROM optin ORDER BY at').all().map(row=>({
      email:row.email, consentement:true, date_utc:new Date(row.at).toISOString(),
      expiration_utc:new Date(row.at+365*DAY).toISOString(), texte_accepte:row.consent,
      origine:SITE+'#brochure', verification_boite_mail:false, desinscription:SITE+'#retrait='+row.token
    }));
    replace(nodDir+'/prospects.json', JSON.stringify({
      usage:'Anatomias uniquement. Consentements déclarés, adresses non vérifiées. Vérifier la liste active et les oppositions avant tout usage. Aucun envoi automatique.',
      mise_a_jour:new Date().toISOString(), prospects
    },null,2)+'\n');
  };
  function maintenance(now=Date.now()) {
    purge(now);
    // Fichier interne facultatif, une adresse par ligne pour les demandes de retrait traitées par l’équipe.
    const path=nodDir+'/retraits.txt';
    if (fs.existsSync(path) && fs.lstatSync(path).isFile() && fs.statSync(path).size<65536) {
      const entries=fs.readFileSync(path,'utf8').trim();
      if(entries) {
        const remove=entries.split(/\r?\n/).map(x=>emailAddress(x.trim())).filter(Boolean);
        for (const address of remove) {
          db.prepare('DELETE FROM optin WHERE email=?').run(address);
          db.prepare('DELETE FROM demandes WHERE email=?').run(address);
        }
        exportList();
        if (entries===fs.readFileSync(path,'utf8').trim()) replace(path,'');
      }
    }
    exportList();
  }
  function record(address, marketing, at=Date.now()) {
    db.exec('BEGIN IMMEDIATE');
    try {
      purge(at);
      db.prepare('INSERT OR REPLACE INTO demandes(email,at) VALUES (?,?)').run(address,at);
      if (marketing) {
        db.prepare('INSERT INTO optin(email,at,token,consent) VALUES (?,?,?,?) ON CONFLICT(email) DO UPDATE SET at=excluded.at,consent=excluded.consent')
          .run(address,at,crypto.randomBytes(24).toString('hex'),CONSENT);
      }
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK');throw e }
    if(marketing)exportList();
  }
  function remove(token) {
    db.prepare('DELETE FROM optin WHERE token=?').run(token);
    exportList();
  }
  maintenance();
  return {record,remove,maintenance,close:()=>db.close()};
}
function serve(pdf,registry) {
  if(!good(pdf))throw Error('Document invalide');
  let minute=0,addresses=new Map(),key=crypto.randomBytes(32),count=0;
  const server=http.createServer({maxHeaderSize:8192,requestTimeout:12000,headersTimeout:9000},(req,res)=>{
    const end=(status,body='')=>{res.statusCode=status;res.end(body)};
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'");
    res.setHeader('Vary','Origin');
    if(req.url==='/health'&&req.method==='GET')return end(200,'ok');
    if(req.url!=='/demande'&&req.url!=='/retrait')return end(404);
    if(req.headers.origin!==ORIGIN)return end(403);
    res.setHeader('Access-Control-Allow-Origin',ORIGIN);
    if (req.method==='OPTIONS'){
      res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
      return end(204);
    }
    if(req.method!=='POST')return end(405);
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return end(415);
    if(!req.headers['content-length'] || Number(req.headers['content-length'])>1024)return end(413);
    const now=Math.floor(Date.now()/60000);
    if(now!==minute){minute=now;addresses.clear();count=0;key=crypto.randomBytes(32)}
    const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress);
    const id=crypto.createHmac('sha256',key).update(ip).digest('hex');
    const hits=(addresses.get(id)||0)+1;
    if(++count>300||hits>12){res.setHeader('Retry-After','60');return end(429)}
    addresses.set(id,hits);
    let bytes=0;const chunks=[];
    req.on('data',chunk=>{bytes+=chunk.length;if(bytes<=1024)chunks.push(chunk)});
    req.on('error',()=>{if(!res.headersSent)end(400)});
    req.on('end',()=>{
      if(res.writableEnded)return;
      if(bytes>1024)return end(413);
      let body;
      try {body=JSON.parse(Buffer.concat(chunks).toString('utf8'))} catch{return end(400)}
      if(!body || typeof body!=='object' || Array.isArray(body))return end(400);
      try {
        if(req.url==='/retrait') {
          if(typeof body.token!=='string'|| !/^[a-f0-9]{48}$/.test(body.token))return end(400);
          registry.remove(body.token);
          return end(204);
        }
        const email=emailAddress(body.email);
        if(!email || typeof body.marketing!=='boolean'|| Object.keys(body).some(k=>!['email','marketing','notice'].includes(k))
           || (body.marketing && body.notice!==CONSENT))return end(422);
        registry.record(email,body.marketing);
        res.setHeader('Content-Type','application/pdf');
        res.setHeader('Content-Disposition','attachment; filename="'+NAME+'"');
        res.setHeader('Content-Length',pdf.length);
        return end(200,pdf);
      } catch { console.warn('Echec de stockage');return end(503) }
    });
  });
  server.maxConnections=64;
  server.setTimeout(15000);
  return server;
}
async function boot() {
  process.umask(0o077);
  const nod='/kit',dir='/data';
  if(!fs.readFileSync(nod+'/Lisez-moi.txt','utf8').includes('Espace privé Anatomias'))throw Error('Dossier du kit non confirmé');
  const pdf=await document(dir);
  delete process.env.DOC_KEY;
  replace(nod+'/'+NAME,pdf);
  if(!good(fs.readFileSync(nod+'/'+NAME)))throw Error('Erreur de copie');
  const registry=register(dir,nod);
  setInterval(()=>{try{registry.maintenance()}catch{console.warn('Echec d’actualisation du kit')}},60000).unref();
  const s=serve(pdf,registry);
  s.listen(8080,'0.0.0.0',()=>console.log('Anatomias | OK | document, base privée et export Nod prêts | '+pdf.length+' octets'));
  process.on('SIGTERM',()=>s.close(()=>{registry.close();process.exit(0)}));
}
if (require.main===module)boot().catch(err=>{console.error(err.name,err.code||err.message.slice(0,110));process.exit(1)});
module.exports={boot,sha,good,unseal,emailAddress,register,serve,CONSENT,ORIGIN};
