const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('preview.js','utf8');
function run(width,lang){const iframe={hidden:true,style:{},removeAttribute(){}},info={hidden:true},output={textContent:''},table={},body={style:{}},document={title:'PadClair · Validation',body,querySelector(q){return {'iframe':iframe,'output':output,'tbody':{},'#qaInfo':info,'table':table}[q]}};
  const location={search:'?view=mobile&lang='+lang,replace(url){this.redirected=url;}};
  vm.runInNewContext(code,{document,location,innerWidth:width,URLSearchParams});
  return {iframe,info,output,location,document};}
for(const lang of ['fr','en']){const desktop=run(1300,lang);assert(desktop.info.hidden);assert.equal(desktop.output.textContent,'');assert.equal(desktop.document.title,'PadClair');assert(!desktop.iframe.hidden);assert.equal(desktop.iframe.src,(lang==='en'?'/en/':'/')+'?audience_test=1');
const mobile=run(393,lang);assert(mobile.info.hidden);assert.equal(mobile.location.redirected,(lang==='en'?'/en/':'/')+'?audience_test=1');assert(mobile.iframe.hidden);}
console.log('OK: clean FR/EN desktop preview; mobile user goes straight to the site');
