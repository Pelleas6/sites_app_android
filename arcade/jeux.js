/* Two original little games. A logical 384×208 screen, a reproducible daily
   course, small pre-rendered layers and no work while paused or closed. */
(() => {
  'use strict';
  const W=384, H=208, END=40;
  const {sin,cos,abs,min,max,round,floor,sqrt,PI}=Math;
  const clamp=(n,lo,hi)=>min(hi,max(lo,n));
  function random(seed) {
    return () => {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function layer(width,height,draw) {
    const target=document.createElement('canvas');
    target.width=width; target.height=height;
    draw(target.getContext('2d'));
    return target;
  }
  function box(c,color,x,y,w,h) {
    c.fillStyle=color;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function ellipse(c,color,x,y,rx,ry) {
    c.fillStyle=color;
    for(let i=-ry; i<=ry;i++) {
      const r=round(rx*sqrt(1-(i/ry)**2));
      c.fillRect(round(x)-r,round(y)+i,r*2+1,1);
    }
  }
  function bands(c,width,palette) {
    for(let i=1;i<palette.length;i++) {
      const [from,a]=palette[i-1], [to,b]=palette[i];
      for(let y=from;y<to;y++) {
        const f=(y-from)/(to-from);
        const rgb=[16,8,0].map(shift=>round(((a>>shift)&255)*(1-f)+((b>>shift)&255)*f));
        box(c,'rgb('+rgb.join(',')+')',0,y,width,1);
      }
    }
  }
  function sparkle(c,x,y,size,color) {
    box(c,color,x-size,y,2*size+1,1);
    box(c,color,x,y-size,1,2*size+1);
    box(c,'#fffdec',x,y,1,1);
  }
  function sprite(lines,ink) {
    return layer(Math.max(...lines.map(s=>s.length)),lines.length,c=>{
      lines.forEach((s,y)=>[...s].forEach((letter,x)=>{
        if (ink[letter]) box(c,ink[letter],x,y,1,1);
      }));
    });
  }
  const star=sprite([
    '       b       ',
    '      byb      ',
    '      bwb      ',
    '     bwyob     ',
    ' bbbbwwyyobbbb ',
    'bywwwyyyyooyyyb',
    ' boyyyyyyyyobb ',
    '  boyyyyyyob   ',
    '   boyyyyoob   ',
    '   byyyyyyob   ',
    '  boyyyoyyoob  ',
    '  byyobbboyob  ',
    ' boybb   bboob ',
    ' bbb       bbb '
  ],{b:'#692446',y:'#ffdb26',w:'#fffde8',o:'#ff8a16'});
  function prize(c,x,y,t,s=1) {
    const size=max(3,round(16*s));
    x=round(x);y=round(y+sin(t*5+x*.03)*1.5);
    c.drawImage(star,x-floor(size/2),y-floor(size/2),size,size);
    if (s>.7 && sin(t*6+x*.02)>.42) sparkle(c,x+6,y-6,2,'#fff9b7');
  }

  // Saut orbital
  function highlands() {
    const rng=random(33);
    const sky=layer(W,H,c=>{
      bands(c,W,[[0,0x21125c],[38,0x4038bd],[89,0x697de5],[127,0xe29fd7],[170,0xffbd9b],[208,0xa48dec]]);
      for(let i=0;i<130;i++) sparkle(c,floor(rng()*W),floor(rng()*82),rng()>.93?1:0,'#86ddff');
      // Banded planet and two arcs of its ring.
      const ring=(y0,y1,color)=>{
        for(let i=y0;i<y1;i++){
          const a=i/80*PI;
          box(c,color,299+35*cos(a),40-10*cos(a)+6*sin(a),2,2);
        }
      };
      ring(80,160,'#eb8eff');
      for(let i=-20;i<=20;i++) {
        const half=round(sqrt(400-i*i));
        box(c,['#ffd58e','#ffad9d','#ff8aaa','#de65bc','#ae40bb','#7539b9'][clamp(floor((i+20)/7+sin(i)*.45),0,5)],299-half,40+i,2*half+1,1);
      }
      ring(0,81,'#fda9ff');ring(1,79,'#fff0c4');
      for(let i=0;i<16;i++){
        const x=round(rng()*W),y=round(60+rng()*75);
        for(let j=0;j<4;j++) {
          const r=floor(2+rng()*7);
          ellipse(c,'#ffaac9',x+j*10,y,2*r,r);
          ellipse(c,'#ca8bdf',x+j*10,y+2,2*r+1,r-1);
        }
        box(c,'#fdaaef',x-11,y+4,38,1);
      }
    });
    function peaks(far) {
      return layer(520,175,c=>{
        const land=far?'#6364c1':'#373d98',rock=far?'#978cde':'#535fb9';
        for(let x=0;x<520;x++){
          const z=x*2*PI/520;
          const h=round((far?114:147) + (far?19:13)*cos(z*4)+13*sin(z*9)+5*sin(z*17)+rng()*4);
          box(c,land,x,h,1,180-h);
          box(c,rock,x,h,1,2+round(rng()*12));
          if(rng()<.22) box(c,land,x,h-5,1,8);
        }
        if(!far) {
          for(const [x,y,w] of [[37,100,47],[212,128,63],[383,92,55]]){
            for(let i=0;i<w;i++){
              const drop=round(rng()*10);
              box(c,i%9<3?'#443582':'#272766',x+i,y,1,18+drop+20*sin(i*PI/w));
              box(c,'#177e89',x+i,y-3,1,5+round(rng()*5));
              box(c,'#4ddda1',x+i,y-4,1,2+round(rng()*2));
            }
            const falls=x+floor(w*.7);
            box(c,'#3cabf6',falls,y-4,9,83);
            box(c,'#acffff',falls+1,y-4,3,83);
            box(c,'#dcffff',falls-1,y-4,12,2);
            for(let j=0;j<4;j++) {
              const trunk=x+floor(w*rng()*.52);
              box(c,'#262252',trunk,y-14,2,10);
              for(let i=0;i<3;i++)ellipse(c,['#194386','#1684aa','#48c7bf'][i],trunk,y-12-i*4,7-i,4);
            }
          }
        }
      });
    }
    const distant=peaks(true), near=peaks(false);
    const floorTile=layer(128,39,c=>{
      box(c,'#22204b',0,0,128,39);
      for(let y=7;y<40;y+=10) for(let x=-13+(y%3)*7;x<128;x+=17) {
        box(c,rng()>.45?'#3a2966':'#4c3373',x,y,16,9);
        box(c,'#684392',x+2,y,13,2);
        box(c,'#312255',x,y+6,10,3);
      }
      for(let x=0;x<128;x+=3){
        const d=round(rng()*7);
        box(c,'#186353',x,3,3,5+d);
        box(c,'#2cb468',x,2,3,4+floor(d/2));
        box(c,rng()<.4?'#84f848':'#c6ff6d',x,0,3,2+floor(rng()*2));
      }
    });
    return (c,d,t)=>{
      c.drawImage(sky,0,0);
      for(let i=0;i<4;i++) sparkle(c,27+i*81,18+(i*29)%44,round(1+sin(t*3+i)), '#a6faff');
      for(const [img,rate] of [[distant,.052],[near,.19]]) {
        const x=-floor(d*rate)%img.width;
        c.drawImage(img,x,0);c.drawImage(img,x+img.width,0);
        if (img===near) for(const [fall,top] of [[69,100],[256,128],[421,92]]) {
          const fx=(fall+x+520)%520;
          for(let j=0;j<4;j++)box(c,'#e1ffff',fx+2*j,top+floor(t*46+j*17)%(164-top),1,5);
        }
      }
      for(let x=-floor(d)%128;x<W;x+=128)c.drawImage(floorTile,x,169);
    };
  }
  const helmet=sprite([
    '       x        ',
    '      xwx       ',
    '       x        ',
    '    xxxxxxxx    ',
    '  xxwwwwwwwwxx  ',
    ' xwwwwwwwwwwwsx ',
    ' xwwssxxxxxxxxx ',
    'xwwsxddddddddddx',
    'xxwsxdccdddccddx',
    'xcxsxdccdddccddx',
    'xbxsxdccdddccddx',
    'xxbsxddddddddddx',
    ' xsbxxxxxxxxxxx ',
    '  xxsswwwwwwsx  ',
    '    xxxxxxxxx   '
  ],{x:'#151345',d:'#172a60',s:'#a8b8fb',c:'#4ffcff',w:'#fffdf8',b:'#4476d8'});
  const crystal=sprite([
    '      x      ',
    '     xwx     ',
    '     xwrx    ',
    '    xwrrx   x',
    ' x  xwrrbx xx',
    ' xx xwrrbxxwx',
    ' xwxxwrrbxwrx',
    ' xrrxwrrbrbbx',
    '  xrbwrrbrbx ',
    '  xrbrbrbbbx ',
    '   xbbbbbbx  ',
    '  xxxxxxxxx  '
  ],{x:'#5e133e',w:'#ffebbe',r:'#ff3559',b:'#ae155b'});
  function robot(c,h,t,dy,immune) {
    const x=72,y=round(169-h), run=h<=0, bob=run?round(sin(t*22)):0;
    ellipse(c,'#324040',x,169,max(5,14-floor(h*.07)),2);
    if (immune>0) c.globalAlpha=.68;
    function limb(dx,dy,wide){
      box(c,'#18114a',x+dx-1,y+dy-1,wide+2,7);
      box(c,'#97aafa',x+dx,y+dy,wide,5);
      box(c,'#fffcfa',x+dx+1,y+dy,wide-2,3);
    }
    const stride=run?round(5*sin(t*24)):6;
    limb(-7-stride,-6-(stride<0?2:0),9);
    limb(-2+stride,run?-6-(stride>0?3:0):dy<0?-10:-7,10);
    box(c,'#13123b',x-8,y-18+bob,16,14);
    box(c,'#bac8ff',x-6,y-14+bob,12,8);
    box(c,'#ffffff',x-2,y-14+bob,8,6);
    box(c,'#3673ce',x+1,y-13+bob,4,4);
    box(c,'#23ffff',x+2,y-13+bob,2,2);
    limb(-10+round(stride*.7),-12+bob,6);
    limb(7-round(stride*.5),run?-13+bob:-21,6);
    for(let i=0;i<18;i++) {
      const sy=y-20+bob+round(sin(t*11+i*.32)*i*.25);
      box(c,'#9b1647',x-6-i,sy,1,6);
      box(c,'#ff343a',x-6-i,sy,1,4);
      box(c,'#ff9762',x-6-i,sy,1,1);
    }
    c.drawImage(helmet,x-13,y-44+bob,29,27);
    box(c,'#961638',x-9,y-18+bob,18,5);
    box(c,'#ff4b37',x-9,y-18+bob,18,3);
    c.globalAlpha=1;
  }
  // Turbo Azur. The road and roadside objects share a perspective projection.
  const horizon=82, base=181, laneWidth=88;
  function riviera() {
    const rng=random(762);
    const background=layer(W,H,c=>{
      bands(c,W,[[0,0x151170],[22,0x6024bd],[47,0xe142ae],[73,0xff796d],[82,0xffbf75],[83,0x2e62b3],[115,0x148ebe],[180,0x095182],[208,0x203772]]);
      for(let i=0;i<38;i++) sparkle(c,round(rng()*W),round(rng()*28),rng()<.1?1:0,'#ffb4f8');
      for(let i=0;i<20;i++) {
        const x=round(rng()*W),y=floor(12+rng()*43);
        for(let j=0;j<4;j++) {
          const w=round(4+rng()*18);
          box(c,j===0?'#ffa883':'#fa5e9d',x+j*4,y-j*2,w,2);
        }
      }
      for(let i=-29;i<=27;i++){
        if (i>1 && i%5===1) continue;
        const r=round(sqrt(29*29-i*i));
        box(c,i<1?'#fff16c':i<15?'#ffcd53':'#ffb14f',129-r,55+i,2*r+1,1);
      }
      for(let i=0;i<480;i++){
        const y=floor(83+rng()*76),x=floor(rng()*384);
        const color=abs(x-129)<(y-68)*.7 ? (rng()<.5?'#ffaf84':'#ffdf67'):(rng()<.3?'#7ce7f1':'#2697ec');
        box(c,color,x,y,2+rng()*12,1);
      }
      for(let x=0;x<W;x+=2) {
        const h=round(max(0,(abs(x-135)-50)*.135+4*sin(x*.047)+3*sin(x*.17)+rng()*2));
        if (h>0) box(c,'#5b378e',x,82-h,2,h);
      }
      for(let x=208;x<W;x+=6+floor(rng()*7)){
        const w=floor(6+rng()*9), h=floor(6+rng()*40),y=82-h;
        box(c,'#2b2564',x,y,w,h);
        box(c,'#5741a0',x,y,3,h);
        box(c,'#ff9b9e',x,y,1,h);
        if(h>26){box(c,'#362070',x+3,y-9,1,10);box(c,'#fff0c7',x+3,y-10,1,2);}
        for(let j=y+2;j<80;j+=4)for(let k=x+2;k<x+w-1;k+=3)
          if (rng()>.35) box(c,rng()>.57?'#ffab69':'#53d4ff',k,j,1,2);
      }
      box(c,'#f9b685',210,81,174,2);
    });
    const palm=layer(81,100,c=>{
      for(let i=0;i<80;i++){
        const x=40+floor((i/80)**2*11);
        box(c,'#18103e',x-2,20+i,4+floor(i*.05),1);
        box(c,'#bf4870',x-2,20+i,1,1);
      }
      for(const sign of [-1,1]) for(let j=0;j<5;j++){
        const dx=[8,18,29,39,23][j], lift=[-19,-12,0,12,30][j];
        for(let i=0;i<28;i++) {
          const v=i/27, x=40+sign*dx*v, y=22+lift*v-11*sin(PI*v);
          const f=1+6*sin(PI*v);
          box(c,'#16123d',x,y,2,f+3*(i%3===0));
          if(i%4) box(c,'#382062',x,y,2,f*.45);
        }
      }
    });
    const curve=t=>sin(t*.72)*36+sin(t*.35+1)*16;
    const center=(z,t)=>192+curve(t)*(1-z)**2;
    const position=(lane,z,t)=>center(z,t)+laneWidth*lane*z;
    function draw(c,d,t) {
      c.drawImage(background,0,0);
      for(let i=0;i<12;i++)sparkle(c,12+(i*43)%138,86+(i*19)%45,max(0,round(sin(t*4+i))), '#f9ffd9');
      for(let y=horizon;y<H;y++) {
        const z=max(.032,(y-horizon)/(base-horizon)), mid=center(z,t), radius=laneWidth*z*1.5;
        const m=d*.029+6/z, line=floor(m)%2, w=max(1,z*4);
        box(c,line?'#44194a':'#552958',mid-radius*1.4,y,radius*2.8,1);
        box(c,line?'#fc5c75':'#ffe6b0',mid-radius-w*2,y,2*radius+w*4,1);
        box(c,line?'#2a2348':'#2e274f',mid-radius,y,2*radius,1);
        box(c,'#ffbd50',mid-radius+w,y,w*.55,1);
        box(c,'#ffbd50',mid+radius-w,y,w*.55,1);
        if(line)for(const dir of [-1,1])box(c,'#fff0c8',mid+dir*radius/3-w*.4,y,w*.88,1);
      }
      for(let i=15;i>=0;i--){
        const dist=(i+1-(d*.015%1))*.39;
        const z=1/max(.5,dist),y=horizon+99*z;
        if (z>1.45) continue;
        for(const dir of [-1,1]){
          const x=position(dir*1.83,z,t);
          if(x<-85||x>W+85)continue;
          if((i+floor(d*.015))%3===0)c.drawImage(palm,round(x-40*z),round(y-112*z),round(86*z),round(114*z));
          else {
            box(c,'#191a3a',x,y-16*z,max(2,4*z),16*z);
            box(c,'#ffdd72',x,y-16*z,max(2,4*z),5*z);
          }
        }
      }
    }
    return {draw,position};
  }
  function car(body,light,dark,spoiler) {
    return layer(52,30,c=>{
      const black='#0d0a29';
      for(const x of [4,39]) {
        box(c,black,x,17,9,13);
        box(c,'#362344',x+1,18,1,10);
      }
      for(let i=0;i<11;i++){
        const x=13-round(i*.85);
        box(c,black,x,1+i,52-2*x,2);
        box(c,light,x+2,2+i,48-2*x,1);
        if(i>1)box(c,'#152054',x+5,2+i,42-2*x,1);
        if(i>2 && i%3===0)box(c,'#4e4679',x+5,2+i,42-2*x,1);
      }
      box(c,black,1,9,50,5); box(c,body,2,9,48,3);
      box(c,black,3,12,46,15);box(c,body,4,12,44,12);
      box(c,light,4,12,44,2);box(c,dark,4,19,44,5);
      box(c,black,5,14,42,6);
      if(spoiler){
        box(c,black,5,6,42,4);box(c,light,5,6,42,1);box(c,body,6,7,40,2);
        for(const x of [9,40])box(c,dark,x,9,3,4);
      }
      for(const x of [9,15,36,42]){
        ellipse(c,'#ff2232',x,17,3,3);
        ellipse(c,'#ff812e',x,17,2,2);
        box(c,'#fff5b0',x-1,16,2,2);
      }
      box(c,'#fff2b0',22,20,8,3);
      box(c,light,5,21,15,1);box(c,light,32,21,15,1);
      for(const x of [12,39]){
        ellipse(c,'#8183b9',x,25,3,2);
        ellipse(c,black,x,25,2,1);
      }
    });
  }
  function course(runner,seed) {
    const rng=random(seed*8121+317);
    const list=[];
    function item(at,hazard,position) {
      list.push({at,hazard,position,done:false});
    }
    if (runner) {
      item(1.05,false,20);
      for(let t=2.7,i=0;t<END-.75;t+=2.42-t*.022,i++) {
        const double=i>3 && rng()<.42;
        item(t,true,double?2:1);
        item(t-.18,false,66);
        item(t+.075,false,82);
        if(double) item(t+.37,false,107);
        else if(rng()<.73) item(t+.72,false,20);
      }
    } else {
      let lane=0;
      item(1,false,0);
      for(let t=2.85,i=0;t<END-.5;t+=2.1-.022*t,i++) {
        const prev=lane;
        lane=lane===0 ? (rng()<.5 ? 1 : -1) : i>=4 && rng()<.42 ? -lane : 0;
        item(t,true,prev);
        if(i>3 && rng()<.52) item(t,true,-lane-prev);
        item(t,false,lane);
        if(t<25 && i%3===0) item(t+.48,false,lane);
      }
    }
    return list.sort((a,b)=>a.at-b.at);
  }

  window.makeRetroGame = (canvas,mode,seed,report,sound) => {
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    const runner=mode==='saut', scenery=runner?highlands():riviera();
    const player=runner?null:car('#f02846','#ff8779','#a71245',true);
    const traffic=runner?null:[car('#247aff','#66f4ff','#2f3588',false),car('#f59126','#ffe173','#b84524',false)];
    const items=course(runner,seed), particles=[];
    let t=0, h=0, velocity=0, jumps=0, immunity=0, target=0, lane=0, lives=3, bonus=0, displayed=-1;
    let streak=0, popup=null;
    const score=()=>floor(t*10)+bonus+(t>=END?lives*100:0);
    const distance=time=>time*(154+1.24*time);
    function burst(x,y,good) {
      for(let i=0;i<10;i++){
        const angle=i*PI/5;
        particles.push({x,y,vx:cos(angle)*58,vy:sin(angle)*55-19,life:.41,good});
      }
    }
    function interact(item,x,y) {
      item.done=true;
      if (item.hazard) {
        if (immunity>0) return;
        immunity=1.16;
        streak=0;
        lives--;
        displayed=-1;
        popup={text:'−1',x,y,time:t,color:'#ff91a9'};
        sound('hit');
      } else {
        const gain=(++streak%5===0) ? 100 : 50;
        bonus+=gain;
        popup={text:gain===100 ? 'COMBO +100' : '+50', x,y,time:t,color:gain===100?'#93ffdb':'#fff49a'};
        sound('star');
      }
      burst(x,y,!item.hazard);
    }
    function action(command) {
      if(runner) {
        if(command!=='jump'||jumps===2) return;
        velocity=jumps++===0 ? 287 : 245;
        sound('jump');
      } else {
        target=clamp(target+(command==='left'?-1:1),-1,1);
        sound('lane');
      }
    }
    function simulate(dt) {
      t=min(END,t+dt);
      immunity=max(0,immunity-dt);
      if (runner) {
        h+=velocity*dt-335*dt*dt;
        velocity-=670*dt;
        if(h<=0){h=0;velocity=0;jumps=0;}
      } else lane+=clamp(target-lane,-7*dt,7*dt);
      for(const item of items) {
        if (item.done || item.at<t-.5 || item.at>t+.45) continue;
        if (runner) {
          const delta=distance(item.at)-distance(t);
          if(item.hazard) {
            if(abs(delta)<(item.position===2?24:16) && h<21) interact(item,72,151);
          } else if(abs(delta)<17 && abs(item.position-h-21)<23) interact(item,72+delta,169-item.position);
        } else if (t>=item.at-(item.hazard ? .20 : .10)) {
          if (abs(lane-item.position)<(item.hazard ? .57 : .48))
            interact(item,192+item.position*laneWidth,163);
          else item.done=true;
        }
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.life-=dt;
        if(p.life<=0) { particles.splice(i,1); continue; }
        p.x+=dt*p.vx; p.y+=dt*p.vy; p.vy+=dt*180;
      }
    }
    function drawRunner(d) {
      scenery(c,d,t);
      for(const item of items) {
        const x=round(72+distance(item.at)-d);
        if (x<-30||x>W+30) continue;
        if(item.hazard){
          const offset=item.position===2?8:0;
          c.drawImage(crystal,x-13-offset,143,26,26);
          if(offset)c.drawImage(crystal,x-4,148,23,21);
        } else if(!item.done) prize(c,x,169-item.position,t,1.14);
      }
      robot(c,h,t,velocity,immunity);
    }
    function drawRace(d) {
      scenery.draw(c,d,t);
      for(let i=items.length-1;i>=0;i--){
        const item=items[i], delay=item.at-t;
        if(delay>3.1 || delay<-.29)continue;
        const z=1/(1+delay*1.12), y=round(horizon+99*z);
        const x=round(scenery.position(item.position,z,t));
        if(item.hazard){
          const image=traffic[i%2];
          ellipse(c,'#15102d',x,y,round(25*z),round(3*z));
          c.drawImage(image,x-round(26*z),y-round(30*z),round(52*z),round(30*z));
        } else if(!item.done) prize(c,x,y-round(15*z),t,z*1.37);
      }
      const x=round(192+lane*laneWidth);
      ellipse(c,'#180f34',x,base+4,37,5);
      if(immunity>0)c.globalAlpha=.67;
      c.drawImage(player,x-35,base-35,70,41);
      c.globalAlpha=1;
      for(const dx of [-18,18]){
        const n=7+round(2*cos(t*25));
        box(c,'#317cfa',x+dx-3,base,7,n);
        box(c,'#49ffff',x+dx-2,base+1,5,n);
        box(c,'#d9ffff',x+dx-1,base+1,3,n-3);
      }
    }
    function draw(){
      const d=distance(t);
      if(runner)drawRunner(d);else drawRace(d);
      for(const p of particles){
        c.globalAlpha=min(1,p.life*5);
        sparkle(c,p.x,p.y,round(p.life*6),p.good?'#fff247':'#ff5166');
      }
      c.globalAlpha=1;
      if(popup && t-popup.time<.57) {
        const y=round(popup.y-29-(t-popup.time)*40);
        c.textAlign='center';
        c.font='18px Jersey,monospace';
        c.lineWidth=3;
        c.strokeStyle='#281142';
        c.strokeText(popup.text,popup.x,y);
        c.fillStyle=popup.color;
        c.fillText(popup.text,popup.x,y);
      }
      if(immunity>.9){
        c.strokeStyle='#ff4467';c.lineWidth=5;c.strokeRect(0,0,W,H);
      }
      box(c,'#090527',0,H-4,W,4);
      box(c,runner?'#c5ff53':'#56eeff',0,H-4,W*t/END,4);
      const points=score();
      if(points!==displayed) {
        displayed=points;
        report(points,lives,Math.ceil(END-t));
      }
    }
    draw();
    return {
      action,
      advance(dt) {
        // Substeps keep small collisions reliable on slower phones.
        while(dt>0 && lives>0 && t<END) {
          const step=min(dt,1/120);
          simulate(step);
          dt-=step;
        }
        draw();
        if(lives<=0 || t>=END)return {points:score(),finished:t>=END};
        return null;
      }
    };
  };
})();
