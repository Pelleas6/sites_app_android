/* Saut orbital • side-scrolling pixel art.
   This layer only paints. The shared clock, jump physics, collision windows
   and seeded track in jeux.js remain authoritative on every screen. */
(() => {
  'use strict';
  const baseURL = new URL('images/',document.currentScript.src);
  const tr = window.gameLanguage?.text ?? (fr=>fr);
  const {min,max,sin,cos,floor,round,sqrt,PI,abs}=Math;
  const tau=PI*2, clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,f)=>a+(b-a)*f;
  const mod=(a,n)=>a-floor(a/n)*n;
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const cover=document.querySelector('[data-launch="saut"]');
  const sector=document.getElementById('sector');
  const sides=[-1,1];
  let pending, art, repaint, kit;
  function refresh(){
    if(repaint&&document.querySelector('#playroom[open][data-view="game"]'))repaint();
  }
  function load(){
    return pending ||= Promise.all(['orbite','zenith','iles','terrain'].map(file=>
      new Promise((ok,fail)=>{
        const img=new Image();
        img.decoding='async';
        img.onload=()=>ok(img);
        img.onerror=fail;
        img.src=new URL(file+'.webp',baseURL).href;
      })
    )).then(images=>{
      art=images;
      document.documentElement.classList.add('orbit-ready');
      refresh();
    },()=>{pending=null}); // The tiny built-in scene is available on slow or offline loads.
  }
  if(cover && 'IntersectionObserver' in window) {
    const near=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      near.disconnect();
      load();
    },{rootMargin:'160px'});
    near.observe(cover);
  }
  window.addEventListener('resize',refresh);
  function bitmap(w,h,draw){
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    draw(sheet.getContext('2d'));
    return sheet;
  }
  function poly(c,fill,pts,edge,width=1) {
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
    c.fillStyle=fill;c.fill();
  }
  function line(c,x,y,u,v,col,size=1){
    c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function oval(c,x,y,w,h,fill,edge,weight=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}
  }
  function halo(ink){
    return bitmap(96,96,c=>{
      const g=c.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,ink+'ff');g.addColorStop(.24,ink+'aa');
      g.addColorStop(.5,ink+'45');g.addColorStop(1,ink+'00');
      c.fillStyle=g;c.fillRect(0,0,96,96);
    });
  }
  function glint(c,x,y,r,col){
    x=round(x);y=round(y);r=round(r);
    c.fillStyle=col;c.fillRect(x-r,y-.4,2*r+.8,.8);
    c.fillRect(x-.4,y-r,.8,2*r+.8);
    c.fillStyle='#fffeee';c.fillRect(x-.7,y-.7,1.4,1.4);
  }
  const ink='#0b0925';
  function makeStar(){
    return bitmap(54,54,c=>{
      const v=[];
      for(let j=0;j<10;j++) {
        const a=j*PI/5-PI*.5,r=j%2?12:24;
        v.push(27+r*cos(a),28+r*sin(a));
      }
      c.lineJoin='round';
      poly(c,'#f09411',v,'#391033',6);
      poly(c,'#ffb914',v,'#fff192',2.4);
      for(let j=0;j<10;j++){
        const a=j*2,b=(a+2)%20;
        poly(c,['#ffd813','#ed8c0c','#fed116','#ff9409','#ff6d03','#fff087','#ffae09','#fff7ad','#fffdd1','#fff179'][j],
          [27,27,v[a],v[a+1],v[b],v[b+1]]);
      }
      poly(c,'#fffbb0',[26,19,29,25,35,27,29,29,26,34,24,29,19,27,25,25]);
    });
  }

  // Hard edges and reflected light distinguish hazards from the gold pickups.
  function makeCrystal(tall) {
    const height=tall?72:26, width=tall?35:27;
    return bitmap(width*3,height*3+9,c=>{
      c.scale(3,3);c.translate(width/2,height+1);c.lineJoin='round';
      function shard(x,tip,w,h){
        poly(c,'#ac073c',[x-w,0,x-w,-h*.64,tip,-h,x+w,-h*.78,x+w,0],ink,2.1);
        poly(c,'#ff3e54',[x-w,-h*.62,tip,-h,x+w,-h*.78,x+1,-h*.59]);
        poly(c,'#ffc7a6',[x-w,-h*.64,tip,-h,x+1,-h*.59]);
        poly(c,'#ffd9a1',[x+1,-h*.59,tip,-h,x+2,-h*.62]);
        poly(c,'#ef123c',[x-w,0,x-w,-h*.64,x+1,-h*.59]);
        poly(c,'#720c52',[x-w,0,x+1,-h*.28,x+w,-h*.78,x+w,0]);
        line(c,x-w,-h*.63,tip,-h,'#fffade',1);
        line(c,tip,-h,x+w,-h*.78,'#ff744d',.9);
        line(c,x+1,-h*.58,x-1,-h*.2,'#ff4a4b',.7);
      }
      shard(0,tall?1:2,tall?8:5.5,height-1);
      shard(tall?-7:-6,tall?-15:-11,tall?6:4,height*.60);
      shard(tall?8:6,tall?15:11,tall?6:4,height*.48);
      if(tall){
        poly(c,'#510928',[-8,-32,0,-38,8,-32,8,-9,0,-6,-8,-9],ink,2);
        for(let y of [-30,-21])poly(c,'#fff785',[-6,y,0,y-4,6,y,6,y+4,0,y,-6,y+4]);
      }
      poly(c,'#2d133b',[-width/2,1,-10,-3,-5,-2,0,-5,4,-3,9,-4,width/2,1]);
      line(c,-7,0,6,0,'#ff4834',1);
    });
  }
  function makeSaucer(){
    return bitmap(132,70,c=>{
      c.scale(3,3);c.translate(22,12);c.lineJoin='round';
      poly(c,'#383258',[-19,1,-12,-2,-6,-10,5,-10,10,-3,16,-3,21,2,18,6,10,7,5,10,-8,10,-14,6,-20,5],ink,2.3);
      poly(c,'#191537',[-12,-2,-6,-10,5,-10,10,-2],'#9271ad',1);
      poly(c,'#ff2248',[-10,-2,-6,-8,1,-8,5,-3]);
      poly(c,'#ffc98d',[-8,-4,-5,-8,-1,-8,-3,-6]);
      poly(c,'#a8a2c6',[-20,1,-10,-3,11,-3,20,1,13,3,-15,3]);
      poly(c,'#f7f2eb',[-19,1,-10,-3,0,-3,-6,-1]);
      poly(c,'#171430',[-19,2,20,2,17,5,10,5,6,8,-6,8,-12,5,-18,5]);
      for(let x=-15;x<=16;x+=5)line(c,x,3.8,x+2,3.8,'#ff7041',1.45);
      poly(c,'#ff3047',[-5,8,6,8,3,10,-3,10]);
      line(c,-3,8.5,3,8.5,'#fff1c1',1.6);
    });
  }
  function inventory(){
    return kit ||= {
      shade:halo('#080627'),blue:halo('#04b5ff'),red:halo('#ff163f'),gold:halo('#ffbd24'),
      goldStar:makeStar(),rock:makeCrystal(false),tower:makeCrystal(true),saucer:makeSaucer()
    };
  }

  // The runner is articulated: the foot stays fixed on a patch of ground
  // during its contact phase. Both knees are solved from hip and ankle, so
  // the strides can lengthen without stretching the armour.
  const metal=['#43436e','#8186bb','#c6d6f1','#fffdf0'];
  const distant=['#191c39','#3c416d','#7784ac','#b2bcdd'];
  function piston(c,x,y,u,v,r,palette) {
    const dx=u-x,dy=v-y,len=sqrt(dx*dx+dy*dy);
    if(len<.01)return;
    const [dark,mid,light,hi]=palette;
    c.save();c.transform(dx/len,dy/len,-dy/len,dx/len,x,y);
    line(c,0,0,len,0,ink,r*1.8);
    poly(c,mid,[.8,-r*.6,.38*len,-r,len-.7,-r*.52,len-.6,.52*r,.42*len,r,1,.69*r],ink,1.8);
    poly(c,light,[1,-.66*r,len*.39,-r,len-.9,-r*.54,len-1,.12*r,len*.38,.44*r,1,.2*r]);
    poly(c,dark,[1,.22*r,len*.52,.24*r,len-.9,0,len-1,.65*r,len*.36,r,1,.6*r]);
    line(c,1,-r*.6,len*.49,-r*.86,hi,.72);
    oval(c,0,0,r*.81,r*.81,ink);
    oval(c,0,0,r*.52,r*.52,dark);
    if(palette===metal)oval(c,0,0,.72,.72,'#51edff');
    c.restore();
  }
  function footTarget(p,period,air,fwd,drop,reach) {
    // Measured positions in the takeoff leg's plane, relative to ground level.
    const span=period*.255;
    let x,y,angle;
    if(p<.255){
      x=span*.43-period*p;y=-2.2;
      angle=-.15+.46*(p/.255);
    }else{
      const k=(p-.255)/.745;
      const swing=sin(PI*k);
      x=mix(-span*.57,span*.43,ease(k))-9*sin(tau*k);
      y=-2.2-swing*(10+4*cos(PI*k));
      angle=.31+.88*sin(tau*k)-.46*k;
    }
    const tx=fwd?14+5*reach-8*drop:-17+6*drop;
    const ty=fwd?-9-7*reach+11*drop:-13-3*drop;
    return [mix(x,tx,air),mix(y,ty,air),mix(angle,fwd?-.33+.44*drop:.82,air)];
  }
  function leg(c,y,to,palette,thrust,t){
    let [x,fy,a]=to;
    let dy=fy-y,len=max(.15,sqrt(x*x+dy*dy));
    const r=11.8;
    if(len>2*r){x*=2*r/len;dy*=2*r/len;fy=y+dy;len=2*r}
    const k=sqrt(max(0,r*r-len*len/4))/len;
    const kx=x*.5+dy*k, ky=y+dy*.5-x*k;
    piston(c,0,y,kx,ky,3.55,palette);
    piston(c,kx,ky,x,fy,2.52,palette);
    c.save();c.translate(x,fy);c.rotate(a);
    if(thrust>0){
      const size=thrust*(8+3*cos(t*63+x));
      poly(c,'#2699ff',[-2,1,2.6,1,-3,3+size,-2,4,-5,2+size*.7]);
      poly(c,'#8effff',[-2,1,2.2,1,-2,4+size*.61]);
      line(c,-1,2,-1.7,2+size*.39,'#fff',1.45);
    }
    poly(c,palette[1],[-2.2,-2.1,1,-2,3.2,-.4,5.6,.1,6.1,1.7,4.4,2.2,-2.3,1.8],ink,1.5);
    line(c,0,-1.2,4.8,.65,palette[3],1.2);
    line(c,-2,1.35,1,1.35,'#33eaff',.65);
    c.restore();
  }
  function arm(c,x,y,swing,air,front,palette){
    const ang=mix(swing*.99-.41,front?1.38:-1.45,air);
    const ex=x+7.7*sin(ang),ey=y+7.7*cos(ang);
    const wrist=mix(ang+1.47,front?1.83:-.69,air);
    const wx=ex+7*sin(wrist),wy=ey+7*cos(wrist);
    piston(c,x,y,ex,ey,2.4,palette);
    piston(c,ex,ey,wx,wy,1.94,palette);
    oval(c,wx,wy,1.93,2.05,ink);
    line(c,wx-.6,wy-.9,wx+1,wy-.7,palette[1],1.2);
    if(air>.7&&front)line(c,wx+.9,wy-.7,wx+4.1,wy-1.6,ink,.88);
  }
  function helmet(c,x,y){
    c.save();c.translate(x,y);
    line(c,-4,-1,-8,-9,ink,1.3);
    oval(c,-8,-9,.85,.85,'#a4fdff',ink,.8);
    poly(c,'#deddf2',[-7,-1,-6,-5,-3,-7,2,-7,6,-5,8,-2,7,3,4,6,-2,6,-6,3],ink,2.1);
    poly(c,'#8384b9',[-7,1,-6,-4,-3,-5,-2,1,5,4,4,6,-3,5]);
    poly(c,'#fffdec',[-5,-4,-3,-6.5,2,-6.5,5,-4.7,1,-5.2,-1,-4]);
    poly(c,'#191536',[-3,-7,-1,-7,1,-3,.4,-1]);
    poly(c,'#090927',[0,-2.3,5,-4,8,-2,7,3,4,5,.3,2],ink,1.2);
    poly(c,'#214790',[1,-1.9,5,-3,7,-2,4,-1.8,1,1]);
    line(c,3,-.6,7,-1.3,'#00cbff',2.4);
    line(c,4,-1,7,-1.4,'#e1ffff',1);
    oval(c,-3.7,0,2.6,2.6,'#30365d',ink,1.5);
    oval(c,-3.7,0,1.42,1.42,'#0f183c','#3ce6ff',.83);
    c.restore();
  }
  function drawPilot(c,phase,period,t,h,velocity,jumps,compression,thrust,hurt){
    c.lineJoin='round';
    const air=jumps?ease(h/13):0;
    const drop=clamp(-velocity/308),reach=clamp(1-abs(velocity)/330);
    const bob=-1.38*cos((phase-.122)*2*tau);
    const hip=-21.8-bob*(1-air)+compression*3.1-air*1.4;
    const sx=4.2+compression*2+air*1.35-hurt*4,sy=hip-10.2+compression*1.8;
    const swing=cos((phase+.092)*tau),fwd=jumps!==2;
    const a=footTarget(phase,period,air,fwd,drop,reach);
    const b=footTarget((phase+.5)%1,period,air,!fwd,drop,reach);
    arm(c,sx+1,sy,swing,air,fwd,distant);
    leg(c,hip,b,distant,thrust,t);
    poly(c,'#202243',[-4,hip,-3,hip-7,sx-4,sy-2,sx+5,sy-2,sx+5,sy+3,4,hip-2,4,hip+2,-1,hip+3],ink,2);
    for(let i=0;i<3;i++)line(c,-2+i*.75,hip-3-i*2.15,3+i*.72,hip-2-i*2.15,'#636594',.86);
    poly(c,'#eceafa',[sx-6,sy-2,sx,sy-4,sx+5,sy-3,sx+6,sy+1,sx,sy+6,sx-4,sy+3],ink,1.3);
    poly(c,'#8184b8',[sx-6,sy-2,sx+3,sy+3,sx,sy+6,sx-5,sy+3]);
    line(c,sx+2,sy+3.4,sx+5,sy+1,'#08d8ff',1.38);
    leg(c,hip,a,metal,thrust,t);
    arm(c,sx-1,sy,-swing,air,!fwd,metal);
    oval(c,sx-1,sy,3.26,3.18,'#8d8fbf',ink,1.42);
    poly(c,'#f9f8ff',[sx-4,sy,sx-2.7,sy-2.8,sx+.3,sy-3,sx+2,sy-1.4,sx+.1,sy+1.4]);
    helmet(c,sx+2,sy-9);
    // Two tails move with a delay, lifting on descent and trailing on ascent.
    const ax=sx-1,ay=sy-4.1;
    const flow=clamp(velocity/285,-.84,.85)*air;
    for(const tail of [1,0]){
      const len=tail?29:38;
      const edge=[],inner=[];
      for(let j=0;j<=14;j++){
        const s=j/14;
        const x=ax-s*(len-5*abs(flow));
        const y=ay + s*(-5+tail*7+flow*15)+(.35+s*.95)*2.5*sin(t*16-s*9+tail);
        edge.push(x,y);inner.unshift(x,y+(.5+4.1*(1-s))*(tail?.6:1));
      }
      poly(c,tail?'#96052b':'#f51a29',edge.concat(inner),'#560b35',1.2);
      if(!tail){
        c.beginPath();c.moveTo(ax,ay);
        for(let i=2;i<edge.length;i+=2)c.lineTo(edge[i],edge[i+1]);
        c.strokeStyle='#ff7550';c.lineWidth=.9;c.stroke();
      }
    }
    poly(c,'#d80929',[sx-6,ay-1.2,sx+6,ay+1,sx+5,ay+5,sx,ay+3.3,sx-5,ay+1.5],'#691331',1.3);
    line(c,sx-4,ay-.3,sx+5,ay+1.3,'#ff553b',1.3);
  }

  window.orbitScene = (canvas,redraw) => {
    repaint=redraw;
    load();
    const c=canvas.getContext('2d');
    const pilot=bitmap(198,166,()=>{}), rig=pilot.getContext('2d');
    const sectorFR=['Îles suspendues','Viaducs anciens','Récifs de cristal','Porte stellaire'];
    const sectorEN=['Sky islands','Ancient bridges','Crystal ridge','Star gate'];
    let width=0,height=0,W=384,H=208,ground=169,px=72,pixel=1;
    let lastZone='',prevJumps=0,kick=-2,footfall=-2,lift=0,launchD=0;
    let flash,veil,haze;
    function layout(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return false;
      if(w===width && h===height)return true;
      width=w;height=h;
      const ratio=min(window.devicePixelRatio||1,2.5,1450/w,1060/h);
      canvas.width=round(w*ratio);canvas.height=round(h*ratio);
      // Extra sky on phones; never stretch the jump or crop a high pickup.
      const aspect=w/h;
      W=max(211*aspect,clamp(314+(aspect-1)*76,308,394));
      H=W/aspect;
      ground=round(H-clamp(.177*H,35,55));
      px=round(W*.198);
      pixel=canvas.width/W;
      c.setTransform(pixel,0,0,canvas.height/H,0,0);
      c.imageSmoothingEnabled=true;
      c.lineJoin='round';
      const gradient=(start,end,a,b)=>{
        const grad=c.createLinearGradient(0,start,0,end);
        grad.addColorStop(0,a);grad.addColorStop(1,b);return grad;
      };
      veil=gradient(ground*.41,ground,'#070d3a00','#0a083689');
      haze=gradient(ground-46,ground,'#3b55c300','#6875d851');
      flash=gradient(ground+5,H,'#0b052400','#06051bba');
      return true;
    }
    const snap=x=>round(x*pixel)/pixel;
    function light(asset,x,y,w,h,opacity=1){
      c.globalAlpha=opacity;c.drawImage(asset,x-w/2,y-h/2,w,h);c.globalAlpha=1;
    }
    function sky(t,d,night){
      const w=max(W*1.155,ground*2.03),h=w/2;
      const x=-min(w-W,max(0,w*.68-W*(.734-.148*d/9344)));
      const y=-min(h*.064,(h-ground)*.16);
      if(night<1)c.drawImage(art[0],x,y,w,h);
      if(night>0){
        c.globalAlpha=night;
        c.drawImage(art[1],x,y,w,h);
        c.globalAlpha=1;
      }
      if(!calm.matches){
        for(let i=0;i<34;i++){
          const pulse=sin(i*13.8+t*2.8);
          if(pulse<.58)continue;
          c.globalAlpha=(pulse-.58)*1.83;
          glint(c,mod(i*113.77-.4*t,W),(.03+.36*mod(i*.617,1))*ground,pulse*1.75,'#b3edff');
        }
        c.globalAlpha=1;
        const u=mod(t+.25,4.7);
        if(u<1.6){
          const a=W*(1.13-((floor((t+.25)/4.7)*.213)%.54))-u*167,b=7+u*58;
          const power=clamp(sin(u*1.96));
          for(let j=1;j<=20;j++){
            c.globalAlpha=(1-j/21)*power;
            line(c,a+j*3,b-j*1.04,a+j*3-3,b-j*1.04+1.04,'#bfefff',1.22-j/21);
          }
          glint(c,a,b,2,'#dafbff');
          light(kit.blue,a,b,18,14,power*.85);
        }
      }
      c.fillStyle=veil;c.fillRect(0,0,W,ground);
    }
    const slices=[[42,117,694,336],[950,0,410,510],[15,518,736,494],[834,528,629,477]];
    function island(index,x,y,w,t,opacity) {
      const [a,b,sw,sh]=slices[index], h=w*sh/sw;
      const s=art[2].width/1536;
      if(x+w<0||x>W)return;
      if(index===0){
        const fx=x+w*.643,fy=y+h*.74;
        const flow=w*.02,bottom=min(ground,fy+w*.63);
        c.globalAlpha=opacity*.75;
        c.fillStyle='#34bed4';c.fillRect(fx-flow*.5,fy,flow,bottom-fy);
        c.fillStyle='#b8ffff';c.fillRect(fx-flow*.4,fy,flow*.24,bottom-fy);
        for(let i=0;i<11 && bottom>fy+6;i++){
          const sy=fy+mod(i*13.32+t*56,bottom-fy-3);
          c.fillRect(fx+(i%3-1)*flow*.4,sy,.74,2+i%4);
        }
      }
      c.globalAlpha=opacity;
      c.drawImage(art[2],a*s,b*s,sw*s,sh*s,x,y,w,h);
      c.globalAlpha=1;
      if(index===1)light(kit.blue,x+w*.58,y+h*.106,w*.32,h*.3,opacity*(.56+.2*sin(t*4)));
      if(index===2)light(kit.blue,x+w*.529,y+h*.33,w*.36,w*.36,opacity*(.3+.19*sin(t*2)));
    }
    // Positions repeat outside the view. Foreground, falls, ruins and distant
    // islands scroll at different rates; none of them are collision geometry.
    const scenery=[
      [0,0,.47,90],[1,158,.43,47],[3,281,.57,87],[2,455,.52,77],
      [1,607,.36,73],[0,756,.37,116],[3,915,.52,100],[2,1107,.37,116]
    ];
    const cliffs=[
      [1,15,85,79],[0,202,99,154],[3,451,94,153],[1,683,111,113],
      [2,867,99,166],[3,1128,102,148],[0,1365,76,157],[1,1584,108,97],
      [3,1729,105,182],[2,1960,110,184]
    ];
    function ruins(t,d,night) {
      const clock=calm.matches?0:t;
      for(const [type,at,level,w] of scenery){
        const x=mod(at-d*.076+w,1316)-w;
        island(type,x,ground*level+2*sin(at+clock*.68),w,clock,.47+night*.14);
      }
      for(const [type,at,level,w] of cliffs){
        const x=mod(at-d*.21+w,2280)-w;
        island(type,x,ground-level+4*sin(at+clock*.88),w,clock,.83);
      }
      c.fillStyle=haze;c.fillRect(0,ground-46,W,46);
      c.fillStyle=veil;c.fillRect(0,ground*.4,W,ground*.6);
      if(!calm.matches){
        for(let j=0;j<21;j++){
          const x=mod(j*85.741-d*(.27+(j%3)*.07),W);
          const y=ground-4-mod(j*79.17+t*(4+j%4),72)+3*sin(j+t);
          const radius=sin(j*3+t*2);
          c.globalAlpha=.6+.34*radius;
          c.fillStyle=j%3?'#8afaff':'#ffeeb9';
          c.fillRect(round(x),round(y),.95+radius*.4,1.1);
        }
        c.globalAlpha=1;
      }
    }
    const strips=[[43,351],[360,677],[684,1020]];
    const boundaries=[0,1679,3796,6351];
    function trail(d,t){
      const h=H-ground;
      c.fillStyle='#0c0824';c.fillRect(0,ground,W,h);
      // Place transitions in world space so they pass under the runner.
      const w=247;
      for(let i=floor(d/w);i*w<d+W+1;i++){
        const at=i*w,x=snap(at-d);
        const j=at<boundaries[1]?0:at<boundaries[2]?1:at<boundaries[3]?2:1;
        const [a,b]=strips[j],scale=art[3].height/1024;
        const end=snap(at+w-d);
        c.save();c.translate(i%2?end:x,ground);
        if(i%2)c.scale(-1,1);
        c.drawImage(art[3],0,a*scale,art[3].width,(b-a)*scale,0,0,end-x+1/pixel,max(h,49));
        if(j===0){
          c.fillStyle='#d2ff54';
          for(let k=0;k<52;k++){
            const start=(k*7.37)%w,l=2+sin(k*491)*1.7;
            c.fillRect(start,-1.3,1.2,2);
            c.fillRect(start-.8,-l,1,l);
          }
        }else{
          c.fillStyle=j===1?'#bdfff1':'#fff0ff';c.fillRect(0,0,w,.94);
          c.fillStyle=j===1?'#21fcff':'#fa70fa';
          c.fillRect(mod(t*47,221),1.25,17,.8);
        }
        c.restore();
      }
      c.fillStyle=flash;c.fillRect(0,ground,W,h);
      if(!calm.matches){
        for(let k=0;k<6;k++){
          const x=mod(k*68.7-d*1.31,W+99)-47;
          const y=H-(6+(k%4)*2.8);
          poly(c,'#060623b3',[x,H,x+5,y,x+16,y-3,x+24,y+4,x+39,H]);
        }
      }
    }

    function stars(x,y,t,item){
      const offset=calm.matches?0:sin(t*5+item.at*.87);
      y+=offset*1.6;
      light(kit.shade,x,y,28,30,.67);
      light(kit.gold,x,y,33,32,.81+.12*offset);
      const w=17.6+offset*1.2;
      c.drawImage(kit.goldStar,x-w/2,y-9,w,18);
      if(offset>.22)glint(c,x+4.4,y-5.8,offset*2.7,'#fffaae');
    }
    function hazard(x,item,t) {
      if(item.kind==='drone'){
        const y=ground-69+(calm.matches?0:sin(t*4.9+item.at)*1.5);
        for(const dx of item.pair?[-23,23]:[0]){
          const u=x+dx;
          light(kit.red,u,y,53,31,.56);
          light(kit.shade,u,ground,46,5,.65);
          c.drawImage(kit.saucer,u-22,y-12,44,23.33);
          const f=calm.matches?0:cos(37*t);
          poly(c,'#f52867',[u-6,y+8,u-2,y+14+f,u+1,y+11,u+4,y+15+f,u+6,y+8]);
          line(c,u-4,y+9,u+4,y+9,'#ffecaf',1.8);
          light(kit.red,u-3,y-3,18,14,.9);
          line(c,u-10+mod(t*22,16),y+3.4,u-7+mod(t*22,16),y+3.4,'#ffe2a6',1.6);
          if(!calm.matches)for(let i=0;i<3;i++){
            const start=u+14+mod(t*64+i*7,16);
            line(c,start,y+i*4-4,start+5,y+i*4-4,'#ffa3879c',.8);
          }
        }
        return;
      }
      const tall=item.kind==='tower', wide=item.width===3;
      light(kit.red,x,ground-6,wide?90:50,tall?97:42,.8);
      light(kit.shade,x,ground+1,wide?76:49,10,.88);
      if(tall){
        c.drawImage(kit.tower,x-17.5,ground-73,35,75);
        light(kit.red,x,ground-63,30,34,.53);
        glint(c,x+1,ground-72,2+sin(t*7),'#fffdd1');
      }else{
        if(wide)for(const side of sides)c.drawImage(kit.rock,x-12+side*18,ground-26,24,28);
        const size=wide?32:26;
        c.drawImage(kit.rock,x-13.5,ground-size-1,27,size+3);
      }
      if(!calm.matches)for(let i=0;i<5;i++){
        const dy=mod(i*13.8+t*28,tall?61:27);
        c.fillStyle=i%2?'#ff4669':'#ffb18e';
        c.fillRect(x+sin(i*43.4+dy*.071)*(tall?15:11),ground-3-dy,1.12,1.2);
      }
    }
    function gate(x,t) {
      if(x>W+83)return;
      const y=ground-77;
      light(kit.blue,x,y,132,186,.81);
      oval(c,x,y,42,76,'#58fdff26',ink,9);
      oval(c,x,y,42,76,null,'#38619d',6);
      oval(c,x,y,39,74,null,'#7cfbff',2.2);
      oval(c,x,y,45,79,null,'#339de1',1.8);
      for(let j=0;j<20;j++){
        const a=t*.46+j*tau/20;
        const u=x+43*cos(a),v=y+76*sin(a);
        glint(c,u,v,j%3?1.4:3,'#27ebff');
      }
      for(const side of sides)for(let i=0;i<2;i++){
        const u=x+side*(12+i*11);
        poly(c,'#9bffff',[u-5,y-14,u+4,y-4,u-5,y+6,u-5,y+1,u,y-4,u-5,y-9]);
      }
      label(tr('Arrivée','Finish'),x,y-33,11,'#ebffff');
    }
    function runner(t,d,h,velocity,jumps,immunity){
      if(jumps && jumps!==prevJumps){kick=t;lift=h;launchD=d}
      if(jumps<prevJumps)footfall=t;
      prevJumps=jumps;
      const age=t-kick,land=t-footfall;
      const compression=land<.16?sin(PI*land/.16):0;
      const hurt=clamp((immunity-.90)*3.9);
      const thrust=clamp(1-age*(jumps===2?3.7:5.7));
      const x=px,y=ground-h;
      const period=68+t*.78;
      // Integral of distance' / period keeps the contact foot planted.
      const factor=4.38/.78;
      const phase=mod(factor*t+(146-68*factor)/.78*Math.log(period/68)+.33,1);
      light(kit.shade,px,ground+.45,41-h*.14,7,1-h*.005);
      if(!calm.matches){
        if(age<.32){
          const wave=(age/.32),cx=x-(d-launchD)*.54;
          c.globalAlpha=1-wave;
          oval(c,cx,ground-lift-1,7+wave*21,2+wave*3,null,lift?'#3aedff':'#ffeda1',2-wave);
          c.globalAlpha=1;
        }
        if(!h||land<.22){
          for(let j=0;j<10;j++){
            const u=mod(j*.724+t*3.1,1);
            const sx=x-5-42*u+cos(j*105)*4;
            const sy=ground-1-(3+(j%5)*1.2+(land<.22?6:0))*sin(u*PI);
            c.globalAlpha=.89*(1-u);
            c.fillStyle=j%3?'#fbf8de':'#90ffef';c.fillRect(sx,sy,1+3*u,1.1+u);
          }
          c.globalAlpha=1;
        }
        if(t>9)for(let j=0;j<4;j++){
          const u=mod(t*2.8+j*.217,1);
          const start=x-18-29*u;
          line(c,start,y-14-j*5,start-(6+j*1.7),y-14-j*5+velocity*.012,'#8efaff9a',.67);
        }
      }
      if(immunity>0){
        const power=clamp(immunity*5);
        light(kit.red,x,y-21,63,70,(.4+hurt*.42)*power);
        oval(c,x,y-21,23,27,'#f6658728','#ffac95',1.35);
      }
      // A deliberately small sprite buffer keeps hard pixel edges on HiDPI displays.
      rig.setTransform(2.5,0,0,2.5,115,143);
      rig.clearRect(-46,-58,81,69);
      drawPilot(rig,phase,period,t,h,velocity,jumps,compression,thrust,hurt);
      c.imageSmoothingEnabled=false;
      if(immunity>0)c.globalAlpha=.74+.15*sin(t*24);
      c.drawImage(pilot,snap(x-46),snap(y-57.2),79.2,66.4);
      c.globalAlpha=1;c.imageSmoothingEnabled=true;
    }
    function label(value,x,y,size,color) {
      c.textAlign='center';c.font='800 '+size+'px Cartouche, sans-serif';
      c.strokeStyle='#090725';c.lineWidth=size*.23;
      c.strokeText(value,x,y);c.fillStyle=color;c.fillText(value,x,y);
    }
    function effects(next,t,h,immunity,particles,popup) {
      if(!calm.matches)for(const p of particles){
        const x=px+p.x-72, y=ground+p.y-169;
        c.globalAlpha=clamp(p.life*4);
        glint(c,x,y,1.2+p.life*2,p.good?'#fff097':'#ff6957');
      }
      c.globalAlpha=1;
      if(popup&&t-popup.time<.54){
        const age=t-popup.time;
        const u=px+(popup.combo?26:14);
        const v=clamp(ground+popup.y-169-39-29*age,42,ground-46);
        c.globalAlpha=clamp((.54-age)*6);
        label(popup.text,u,v,popup.combo?13.5:12.5,popup.color);
        c.globalAlpha=1;
      }
      if(immunity>.93){
        c.globalAlpha=clamp((immunity-.93)*3.8);
        c.strokeStyle='#ff5570';c.lineWidth=6;c.strokeRect(0,0,W,H);c.globalAlpha=1;
      }
      let msg,col='#fff7c0';
      if(next){
        const delay=next.at-t;
        if(delay>.14 && delay<1.24){
          if(next.kind==='drone'){msg=tr('Au sol','Stay low');col='#aaffee'}
          else if(next.kind==='tower'&&delay<.89&&prevJumps<2)
            msg=prevJumps===1?tr('Encore !','Jump again'):tr('Double saut','Double jump');
          else if(next.kind==='rock'&&t<9&&delay<.73&&h===0)msg=tr('Saute','Jump');
        }
      }
      if(msg){
        const size=clamp(W*.037,12,16),y=clamp(ground-146,32,49);
        c.font='800 '+size+'px Cartouche, sans-serif';
        const w=c.measureText(msg).width+18;
        c.fillStyle='#080720cd';c.fillRect(W/2-w/2,y-size-4,w,size+10);
        c.fillStyle=col;c.fillRect(W/2-w/2,y+5,w,1.25);
        label(msg,W/2,y,size,col);
      }
      c.fillStyle='#0a0a23';c.fillRect(0,H-3,W,3);
      c.fillStyle='#c6ff54';c.fillRect(0,H-3,W*t/40,3);
      for(let i=1;i<4;i++){c.fillStyle='#000016';c.fillRect(W*i/4-1,H-3,2,3)}
    }
    return ({t,d,finish,h,velocity,jumps,immunity,items,particles,popup})=>{
      if(!art || !layout())return false;
      inventory();
      const stage=min(3,floor(t/10)),name=tr(sectorFR,sectorEN)[stage];
      if(name!==lastZone){
        lastZone=name;
        sector.textContent='0'+(stage+1)+'  /  '+name;
      }
      const night=ease((t-8)/18);
      sky(t,d,night);
      ruins(t,d,night);
      gate(px+finish-d,t);
      trail(d,t);
      let next=null;
      for(const item of items) {
        const x=px+item.world-d;
        if(x< -68||x>W+64)continue;
        if(item.hazard){
          hazard(x,item,t);
          if(!next&&x>px&&x<W-4)next=item;
        }else if(!item.done)stars(x,ground-item.position,t,item);
      }
      runner(t,d,h,velocity,jumps,immunity);
      effects(next,t,h,immunity,particles,popup);
      return true;
    };
  };
})();

