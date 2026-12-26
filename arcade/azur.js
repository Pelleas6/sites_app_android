/* Turbo Azur • perspective rendering for the forty-second course.
   Gameplay, hit boxes and the shared course number live in jeux.js. */
(() => {
  'use strict';
  const baseURL = new URL('images/',document.currentScript.src);
  const tr = window.gameLanguage?.text ?? (fr => fr);
  const {sin,cos,PI,abs,floor,min,max,round}=Math;
  const bound=(x,a=0,b=1)=>max(a,min(x,b));
  const ease=x=>{x=bound(x);return x*x*(3-2*x)};
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const directions=[-1,1];
  let loading, art, repaint;
  // A visit to the product page alone should not fetch the racing artwork.
  function preload(){
    return loading ||= Promise.all(['riviera','minuit','azur','ambre','acier'].map(file=>
      new Promise((ok,fail)=>{
        const img=new Image();
        img.decoding='async';
        img.onload=()=>ok(img);
        img.onerror=fail;
        img.src=new URL(file+'.webp?v=20261226p',baseURL).href;
      })
    )).then(images=>{
      art=images;
      refresh();
    },()=>{loading=null}); // The original lightweight game still works offline.
  }
  const cover=document.querySelector('[data-launch="turbo"]');
  if ('IntersectionObserver' in window) {
    const near=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      near.disconnect();
      preload();
    },{rootMargin:'220px'});
    near.observe(cover);
  }
  function refresh(){
    if(repaint && document.querySelector('#playroom[open][data-view="game"]')) repaint();
  }
  window.addEventListener('resize',refresh);
  function texture(w,h,paint){
    const bitmap=document.createElement('canvas');
    bitmap.width=w;bitmap.height=h;
    paint(bitmap.getContext('2d'),w,h);
    return bitmap;
  }
  function stops(gradient,...colors) {
    colors.forEach((value,i)=>{
      if(Array.isArray(value))gradient.addColorStop(...value);
      else gradient.addColorStop(i/(colors.length-1),value);
    });
    return gradient;
  }
  function radial(color) {
    return texture(128,128,c=>{
      c.fillStyle=stops(c.createRadialGradient(64,64,0,64,64,64),color+'ff',[.21,color+'90'],[.56,color+'2f'],color+'00');
      c.fillRect(0,0,128,128);
    });
  }
  // Rasterize the palm fronds, lamps and pavement grain once, never per frame.
  function makePalm() {
    return texture(390,580,c=>{
      c.translate(185,132);
      c.fillStyle='#070e1b';
      c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(22,166,81,455);
      c.lineTo(112,455);c.quadraticCurveTo(36,193,12,0);c.fill();
      c.strokeStyle='#c37b55';c.lineWidth=3;c.stroke();
      for(const side of directions){
        for(let j=0;j<8;j++){
          c.save();
          c.scale(side*(1-.07*(j%3)),1);
          c.rotate(j*.45-1.11 +side*.07);
          const len=139+42*sin(17*j+side);
          const arc=t=>-215*t*(1-t)+38*t;
          c.strokeStyle='#101529';c.lineWidth=6;
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-89,len,38);c.stroke();
          c.fillStyle=j%3===0?'#142337':'#091326';
          for(let k=0;k<37;k++){
            const t=k/37, x=len*t, y=arc(t);
            const reach=(32+11*sin(46*k))*sin(PI*t)**.65+6;
            c.beginPath();c.moveTo(x-3,y-3);
            c.quadraticCurveTo(x+14,y+3,x+reach*.49,y+reach);
            c.lineTo(x+3,y+1);c.fill();
          }
          c.restore();
        }
      }
    });
  }
  function asphalt(){
    return texture(1024,512,(c,w,h)=>{
      let seed=381;
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      c.fillStyle=stops(c.createLinearGradient(0,0,w,0),'#224066','#141832','#14182d','#29253c','#10152e','#1c203c','#17486c');
      c.fillRect(0,0,w,h);
      for(let i=0;i<13000;i++){
        c.fillStyle=i%2?'#030a17':'#d6eeff';
        c.globalAlpha=rnd()*.098;
        c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()**5*22);
      }
    });
  }
  function makeCone(){
    return texture(112,126,c=>{
      c.fillStyle='#171121';c.fillRect(1,106,110,18);
      c.fillStyle='#f9671b';c.fillRect(3,104,106,10);
      c.beginPath();c.moveTo(11,106);c.lineTo(49,4);c.lineTo(63,4);c.lineTo(101,106);c.closePath();
      c.strokeStyle='#491629';c.lineWidth=4;c.stroke();c.clip();
      const colors=['#8c1f16','#ff5519','#ffb22e','#ff5618','#aa1918'];
      c.fillStyle=stops(c.createLinearGradient(11,0,101,0),...colors);
      c.fillRect(0,0,112,112);
      c.fillStyle=stops(c.createLinearGradient(10,0,102,0),'#c8d3ec','#fff','#fff','#b7b6dc');
      c.fillRect(0,27,112,15);c.fillRect(0,64,112,17);
    });
  }
  function makeStar(){
    return texture(144,144,c=>{
      c.translate(72,73);
      c.lineJoin='round';
      c.beginPath();
      for(let i=0;i<10;i++){
        const a=i*PI/5-PI/2,r=i%2?25:57;
        c.lineTo(cos(a)*r,sin(a)*r);
      }
      c.closePath();
      c.lineWidth=13;c.strokeStyle='#5e260a';c.stroke();
      c.lineWidth=7;c.strokeStyle='#fff7bd';c.stroke();
      c.fillStyle=stops(c.createLinearGradient(0,-52,0,53),'#fffce2','#ffd333','#ff8709');c.fill();
      for(let i=0;i<10;i+=2){
        const a=i*PI/5-PI/2;
        c.fillStyle='#ed630871';c.beginPath();c.moveTo(0,0);
        c.lineTo(cos(a)*55,sin(a)*55);
        c.lineTo(cos(a+PI/5)*24,sin(a+PI/5)*24);c.fill();
      }
    });
  }
  let cache;
  function paintKit(){
    return cache ||= {
      palm:makePalm(),star:makeStar(),cone:makeCone(),road:asphalt(),shade:radial('#000312'),
      ice:radial('#39dfff'),gold:radial('#ffb438'),red:radial('#ff2416'),white:radial('#fff7d5')
    };
  }
  window.azurScene = (canvas,redraw) => {
    repaint=redraw;
    preload();
    const c=canvas.getContext('2d');
    const sector=document.getElementById('sector');
    let kit, width=0, height=0, H=0, L=0, horizon=0, roadH=0, base=0, bend=0;
    let lastZone='', previous=0, oldLane=0, bank=0, boost=-1;
    const W=1000,mid=500;
    const X=(lane,z)=>mid+bend*(1-z)**2+L*z*lane;
    const Y=z=>horizon+roadH*z;
    const proj=gap=>1/(1+gap/137);
    const line=(x,y,x2,y2,stroke,w)=>{
      c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
    };
    function light(sprite,x,y,w,h,alpha=1) {
      c.globalAlpha=alpha;
      c.drawImage(sprite,x-w*.5,y-h*.5,w,h);
      c.globalAlpha=1;
    }
    function layout(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if (!w || !h) return false;
      if(w===width && h===height)return true;
      width=w;height=h;
      const ratio=min(2.5,window.devicePixelRatio||1,1512/w,1260/h);
      canvas.width=round(w*ratio);canvas.height=round(h*ratio);
      c.imageSmoothingEnabled=true;
      H=W*h/w;
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      L=bound(212+(H-520)*.11,198,272);
      horizon=H*(H>820?.39:.43);
      base=H*(H>820?.83:.86);
      roadH=base-horizon;
      return true;
    }
    // A ribbon is bounded by two projected lane coordinates. Every roadside
    // object uses the very same X/Y as the asphalt, regardless of aspect ratio.
    function ribbon(a,b,start,end,ink,off=0,n=16){
      c.beginPath();
      for(let i=0;i<=n;i++){
        const z=start+(end-start)*i/n;
        c.lineTo(X(a,z),Y(z)-off*z);
      }
      for(let i=n;i>=0;i--){
        const z=start+(end-start)*i/n;
        c.lineTo(X(b,z),Y(z)-off*z);
      }
      c.closePath();
      if(ink){c.fillStyle=ink;c.fill()}
    }
    function sky(t,night) {
      const w=max(1170,horizon*4.15),h=w/3;
      const left=bound(mid-w*(.491-.00043*bend)+28*sin(.24*t),W-w,0);
      const top=min(0,max(-h*.161,horizon-h*.745));
      c.fillStyle='#081529';c.fillRect(0,0,W,H);
      if(night<1)c.drawImage(art[0],left,top,w,h);
      if(night>0){
        c.globalAlpha=night;
        c.drawImage(art[1],left,top,w,h);
        c.globalAlpha=1;
      }
      // Water level is below the roadway on the elevated coastal viaduct.
      c.fillStyle=stops(c.createLinearGradient(0,top+h*.80,0,top+h),'#06163400','#0a203e');
      c.fillRect(0,top+h*.80,W,H);
      if(night<.99)light(kit.gold,left+w*.382,top+h*.704,170,98,.24*(1-night));
      if(night>.2&&!calm.matches){
        c.fillStyle='#fffbe1';
        for(let j=0;j<34;j++){
          c.globalAlpha=night*(.45+.4*sin(t*3+j));
          c.fillRect(left+w*(.57+j*.012),top+h*(.731+.021*cos(j*53)),2,1.8);
        }
        c.globalAlpha=1;
      }
    }
    function highway(d,t,night){
      const floorZ=(H-horizon)/roadH+.018;
      ribbon(-1.94,1.94,0,floorZ,'#0c182b');
      ribbon(-1.59,1.59,0,floorZ);
      c.save();
      c.clip();
      const depth=H-horizon;
      c.drawImage(kit.road,0,horizon,W,depth);
      c.fillStyle=stops(c.createLinearGradient(0,horizon,0,H),'#f69a73',[.18,'#d996795c'],[.63,'#e7755520'],'#0b102631');
      c.globalAlpha=1-night;c.fillRect(0,horizon,W,depth);c.globalAlpha=1;
      light(kit.gold,mid+bend-60,horizon,246,depth*2,.75*(1-night));
      for(const side of directions){
        light(kit.ice,mid+side*411,H,193,depth*2.7,.28+night*.14);
        light(kit.red,mid+side*185,H,101,depth*1.66,.08);
      }
      light(kit.ice,mid+bend+125,horizon,410,depth*1.6,.15+.42*night);
      // Broken specular reflections move away from the vanishing point.
      for(let j=0;j<90;j++){
        const s=(j*.618033-d/1180+10)%1;
        const z=proj(s*1180-27);
        const lane=sin(j*177.43)*1.47;
        const near=proj(s*1180-27-23*z);
        const hue=j%3===0?'#84cfff3d':j%3===1?'#030a1c77':'#fee2d138';
        line(X(lane,z),Y(z),X(lane,near),Y(near),hue,.9+z*2.6);
      }
      c.restore();
      for(const side of directions){
        ribbon(side*1.47,side*1.49,0,floorZ,'#ffb545');
        ribbon(side*1.51,side*1.56,0,floorZ,'#691f32');
        ribbon(side*1.57,side*1.7,0,floorZ,'#263345');
        ribbon(side*1.32,side*1.475,0,floorZ,'#59d9ff20');
        ribbon(side*1.45,side*1.46,0,floorZ,'#ffe8a6');
      }
      const offset=(d+30)%62;
      for(let i=-1;i<22;i++){
        const gap=i*62+32-offset;
        const a=proj(gap+29), b=min(floorZ,proj(gap));
        if(a>=floorZ)continue;
        for(const side of directions){
          ribbon(side*.487,side*.513,a,b,'#f1f3ea',0,2);
          ribbon(side*1.51,side*1.56,a,b,'#f3edda',0,3);
        }
      }
    }
    function guardrails(d){
      const floorZ=(H-horizon)/(roadH-39)+.08;
      // A pair of lit guard rails, marker lights and their road reflections.
      for(const side of directions){
        const edge=side*1.69;
        ribbon(edge,side*1.78,0,floorZ,'#101c33',6);
        for(let i=0;i<20;i++){
          const gap=i*45+14-(d%45),z=proj(gap);
          if(z>floorZ+.16)continue;
          const x=X(edge,z), y=Y(z);
          c.fillStyle='#0a1125';c.fillRect(x-4*z,y-43*z,8*z,44*z);
          if(i%2===floor(d/45)%2){
            light(kit.ice,x-side*18*z,y+7*z,47*z,74*z,.52);
            light(kit.white,x,y-37*z,30*z,28*z,.8);
          }
        }
        for(const [dy,w,color] of [[25,.09,'#162439'],[32,.085,'#668094'],[34,.04,'#b4ffff'],[39,.08,'#20667a']])
          ribbon(edge,edge+side*w,0,floorZ,color,dy);
        for(let i=0;i<14;i++){
          const gap=i*90+58-(d%90);
          const z=proj(gap);
          if(z>floorZ+.15)continue;
          const x=X(edge,z),y=Y(z)-37*z;
          light(kit.ice,x,y,60*z,43*z,.86);
          c.fillStyle='#d2ffff';c.fillRect(x-6*z,y-4*z,12*z,6*z);
        }
      }
    }
    function lamp(x,y,z,side,night){
      const height=L*1.12*z;
      const arm=-side*height*.22;
      const endX=x+arm,endY=y-height;
      line(x,y,x,endY+height*.09,'#0c182b',max(1,6*z));
      line(x,endY+height*.09,endX,endY,'#142238',max(1,6*z));
      line(endX,endY,endX-arm*.35,endY+height*.025,'#fff4ce',max(2,7*z));
      light(kit.gold,endX,endY,136*z,104*z,.4+night*.53);
      light(kit.white,endX,endY,69*z,32*z,.87);
      if(night>.2)light(kit.gold,X(1.39*side,z),y,42*z,110*z,.4*night);
    }
    function gate(z,night,final){
      const y=Y(z),top=y-z*L*1.32, left=X(-1.69,z),right=X(1.69,z);
      const tint=final?'#fff5dc':night<.5?'#5ff5ff':'#8af9ff';
      c.lineJoin='round';
      for(const [weight,color] of [[.135,'#09162b'],[.064,'#315470'],[.024,tint]]){
        c.beginPath();c.moveTo(left,y);c.lineTo(left,top+z*42);c.lineTo(left+49*z,top);
        c.lineTo(right-49*z,top);c.lineTo(right,top+z*42);c.lineTo(right,y);
        c.strokeStyle=color;c.lineWidth=max(.7,weight*L*z);c.stroke();
      }
      if(final){
        const unit=(right-left-96*z)/26;
        for(let j=0;j<3;j++)for(let i=0;i<26;i++){
          c.fillStyle=(i+j)%2?'#101427':'#fff8e4';
          c.fillRect(left+48*z+i*unit,top+unit*(j-1),unit+.5,unit+.5);
        }
        return;
      }
      for(const side of directions){
        const x=X(side*1.38,z);
        light(kit.ice,x,top,135*z,85*z,.66);
        light(kit.ice,x,y,120*z,90*z,.43);
      }
    }
    function scenery(d,t,night,finish){
      for(let i=17;i>=0;i--){
        const id=floor(d/82)+i, station=id*82+48;
        const gap=station-d;
        if(gap< -56 || station>finish-74) continue;
        const z=proj(gap),y=Y(z);
        if((station>=1680 && station<3250 && id%3===0) ||
          (station>=6410 && id%3===1)){
          gate(z,night,false);
        } else {
          for(const side of directions){
            const x=X(side*1.78,z);
            if(x< -205*z || x>W+205*z)continue;
            if((id+(side>0?1:0))%3===0 || (station>1650 && station<3280)){
              lamp(x,y,z,side,night);
            } else {
              const size=L*(1.15+.22*sin(id*55+side))*z;
              c.save();c.translate(x,y);c.scale(side,1);
              c.drawImage(kit.palm,-size*.705,-size*1.48,size,size*1.49);c.restore();
            }
          }
        }
      }
      if(finish-d<1010){
        gate(proj(finish-d),night,true);
        for(let i=0;i<22;i++)for(let j=0;j<2;j++){
          const a=-1.5+3*i/22;
          ribbon(a,a+3/22,proj(finish-d+6*(j+1)),proj(finish-d+6*j),(i+j)%2?'#151829':'#fff8de',0,1);
        }
      }
    }
    function prize(x,y,z,t){
      const size=L*.43*z;
      const cy=y-L*.22*z+(calm.matches?0:sin(t*5+x*.001)*size*.067);
      const face=calm.matches?1:.86+.14*cos(t*5);
      light(kit.gold,x,y,size*1.7,size*.41,.79);
      light(kit.gold,x,cy,size*1.68,size*1.72,.88);
      c.drawImage(kit.star,x-size*face*.5,cy-size*.5,size*face,size);
      light(kit.white,x+size*.16,cy-size*.16,size*.42,size*.39,.6+.35*sin(t*8));
    }
    function car(sprite,x,y,w,hero,delta,t,pulse,invincible){
      const h=w*sprite.height/sprite.width;
      const glow=hero?.6:.44;
      light(kit.shade,x,y,w*1.48,h*.59,.98);
      for(const side of directions){
        const dx=x+side*w*.31;
        light(kit.red,dx,y+h*.13,w*.41,h*.75,glow);
        line(dx,y,dx+side*w*.07,y+h*.41,'#ff734342',.028*w);
      }
      c.save();c.translate(x,y);
      if(hero){
        c.transform(1,delta*.034,-delta*.16,1,0,0);
        if(invincible)c.globalAlpha=.72;
      }
      c.drawImage(sprite,-w*.5,-h,w,h);
      c.globalAlpha=1;
      for(const side of directions){
        light(kit.red,side*w*.31,-h*(hero?.53:.52),w*.36,h*.51,hero?.45:.31);
        if(!hero)continue;
        const a=side*w*.223,b=-h*.17;
        const len=h*(.28+(.08+.06*sin(t*47))*(1+t/20)+.42*pulse);
        const tail=a-delta*w*.085;
        light(kit.ice,a,b+len*.49,w*(.17+.08*pulse),len*2.8,.69);
        const g=stops(c.createLinearGradient(0,b,0,b+len),'#ffffff','#6ffeff','#279fff00');
        c.beginPath();c.moveTo(a-.031*w,b);c.quadraticCurveTo(a-.025*w,b+len*.46,tail,b+len);
        c.quadraticCurveTo(a+.025*w,b+len*.46,a+.031*w,b);c.closePath();c.fillStyle=g;c.fill();
        light(kit.white,a,b,w*.09,h*.15,.83);
      }
      c.restore();
    }

    function traffic(items,d,t){
      let turn=false;
      for(let i=items.length-1;i>=0;i--){
        const item=items[i], gap=item.world-d, delay=item.at-t;
        if(gap>740 || gap< -54 || (item.done && !item.hazard))continue;
        const z=proj(gap), y=Y(z);
        let lane=item.position;
        const changing=item.kind==='merge' && delay>.84;
        if(changing)lane+=(item.from-lane)*ease((delay-.84)/.64);
        const x=X(lane,z),size=L*z;
        if(item.kind==='cones'){
          light(kit.shade,x,y,size,32*z);
          for(const j of [-1,1,0]){
            const w=size*(j===0?.285:.24);
            c.drawImage(kit.cone,x+j*size*.252-w*.5,y-w*1.12,w,w*1.12);
          }
        }else if(item.hazard){
          car(art[3+item.color],x,y,size*.64,false,0,t);
          if(changing && delay<1.72){
            const side=Math.sign(item.position-item.from);
            const sx=x+side*size*.23,sy=y-size*.25;
            const on=sin(t*22)>0;
            light(kit.gold,sx,sy,size*.44,size*.4,on?1:.6);
            const arrowY=y-size*.56;
            for(const ink of ['#271831',on?'#fff5b4':'#ffb63b']){
              const w=size*(ink==='#271831'?.08:.04);
              line(x-side*size*.07,arrowY-size*.09,x+side*size*.04,arrowY,ink,w);
              line(x-side*size*.07,arrowY+size*.09,x+side*size*.04,arrowY,ink,w);
            }
            turn=true;
          }
        }else prize(x,y,z,t);
      }
      return turn;
    }
    function speedLines(t,strength){
      if(calm.matches || strength<.001)return;
      for(let i=0;i<32;i++){
        const side=i%2?1:-1;
        const z=(i*.382+t*1.8)%1;
        const dy=H*(.4*sin(73*i)+.1);
        c.globalAlpha=z*.41*strength;
        line(mid+side*(295+z*227),horizon+dy*z,mid+side*(321+z*292),horizon+dy*(z+.29),
          i%5?'#b8e9ff':'#fff0c9',1.8+z*2);
      }
      c.globalAlpha=1;
    }
    function caption(text,x,y,size,color){
      c.font='700 '+size+'px Cartouche, sans-serif';
      c.lineJoin='round';c.lineWidth=size*.14;c.textAlign='center';
      c.strokeStyle='#071025d9';c.fillStyle=color;
      c.strokeText(text,x,y);c.fillText(text,x,y);
    }
    function effects(t,immunity,particles,popup,lane,turn){
      const size=bound(20+H*.027,32,55);
      if(!calm.matches)for(const p of particles){
        const drift=1+sin(p.vx*4.3)*.51;
        const x=mid+(p.x-192)*L/88+p.vx*drift*.85;
        const y=base+(p.y-186)*2.34+(p.vy-43)*drift*.64;
        c.globalAlpha=bound(p.life*4);
        line(x,y,x+p.vx*.29*drift,y+p.vy*.33*drift,p.good?'#fff4a8':'#ff7552',1.8*drift+1.5);
        light(p.good?kit.gold:kit.red,x,y,23,23,.9*p.life);
      }
      c.globalAlpha=1;
      if(popup && t-popup.time<.57) {
        const elapsed=t-popup.time;
        const px=mid+(popup.x-192)*L/88;
        c.globalAlpha=1-ease((elapsed-.31)/.26);
        caption(popup.text,px,base-L*.44-elapsed*95,size,popup.color);
        c.globalAlpha=1;
      }
      if(immunity>.9){
        c.globalAlpha=bound((immunity-.9)*3.25);
        c.strokeStyle='#ff534c';c.lineWidth=16;c.strokeRect(0,0,W,H);c.globalAlpha=1;
      }
      if(turn || (t>29.45 && t<30.35)){
        caption(turn?tr('Changement de file','Lane change'):tr('Sprint final','Final sprint'),mid,H*.24,size,turn?'#fff2ad':'#82faff');
      }
      const progress=max(6,H*.009);
      c.fillStyle='#061326';c.fillRect(0,H-progress,W,progress);
      c.fillStyle='#60e8ff';c.fillRect(0,H-progress,W*t/40,progress);
      for(let i=1;i<4;i++){c.fillStyle='#061326';c.fillRect(W*i/4-2,H-progress,4,progress)}
    }
    return ({t,d,finish,lane,immunity,items,particles,popup})=>{
      if(!art || !layout())return false;
      kit ||= paintKit();
      const stage=min(3,floor(t/10));
      const name=tr(['Baie d’Azur','Le viaduc','La corniche','Nuit électrique'],
        ['Azure Bay','The viaduct','Cliffside','Electric night'])[stage];
      if(name!==lastZone){
        lastZone=name;
        sector.textContent='0'+(stage+1)+'  /  '+name;
      }
      const dt=t-previous;
      if(dt>0){
        const slip=bound((lane-oldLane)/dt/7,-1,1);
        bank+=(slip-bank)*(1-Math.exp(-dt*17));
        if(popup?.combo)boost=popup.time;
      }
      previous=t;oldLane=lane;
      const pulse=calm.matches?0:bound((boost+.95-t)*1.5);
      const night=ease((t-8)/18);
      bend=(sin(d*.00256+.28)*103+sin(d*.00113+1.6)*49)*(calm.matches?.57:1);
      sky(t,night);
      highway(d,t,night);
      scenery(d,t,night,finish);
      guardrails(d);
      const turn=traffic(items,d,t);
      speedLines(t,min(1,pulse+ease((t-19)/22)*.69));
      const roll=calm.matches?0:bank;
      const bounce=calm.matches?0:sin(t*24)*.87+sin(t*46)*.51;
      car(art[2],X(lane,1),base+bounce,L*.84,true,roll,t,pulse,immunity>0);
      effects(t,immunity,particles,popup,lane,turn);
      return true;
    };
  };
})();

