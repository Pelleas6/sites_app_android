/* Two original little games. A logical 384×208 screen, a shareable, varied
   course, small pre-rendered layers and no work while paused or closed. */
(() => {
  'use strict';
  const tr = window.gameLanguage?.text ?? (fr => fr);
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
      twilight(c,t,true);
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
    const curve=t=>sin(distance(t)*.0046)*35+sin(distance(t)*.002+1)*16;
    const center=(z,t)=>192+curve(t)*(1-z)**2;
    const position=(lane,z,t)=>center(z,t)+laneWidth*lane*z;
    function draw(c,d,t) {
      c.drawImage(background,0,0);
      twilight(c,t,false);
      for(let i=0;i<12;i++)sparkle(c,12+(i*43)%138,86+(i*19)%45,max(0,round(sin(t*4+i))), '#f9ffd9');
      for(let y=horizon;y<H;y++) {
        const z=max(.032,(y-horizon)/(base-horizon)), mid=center(z,t), radius=laneWidth*z*1.5;
        const m=d*.022+4/z, line=floor(m)%2, w=max(1,z*4);
        box(c,line?'#44194a':'#552958',mid-radius*1.4,y,radius*2.8,1);
        box(c,line?'#fc5c75':'#ffe6b0',mid-radius-w*2,y,2*radius+w*4,1);
        box(c,line?'#2a2348':'#2e274f',mid-radius,y,2*radius,1);
        box(c,'#ffbd50',mid-radius+w,y,w*.55,1);
        box(c,'#ffbd50',mid+radius-w,y,w*.55,1);
        if(t>18) {
          const glow=t>30?'#75faff':'#f977ff';
          for (const dir of [-1,1]) box(c,glow,mid+dir*(radius+w*3),y,max(1,w*.6),1);
        }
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
            box(c,t<20?'#ffdd72':'#69f4ff',x,y-16*z,max(2,4*z),5*z);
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
  // Distances, scenery, traffic and collisions use the same clock. A 40 s run
  // grows continuously from ×1.0 to ×2.2, independently of the display rate.
  const pace = t => 1 + 1.2*t/END;
  const distance = t => 146*t*(1 + .6*t/END);
  const roadScale = 168;
  const drone = sprite([
    '       bbbbb       ',
    '     bbpppppbb     ',
    '    bprrrrrrrpb    ',
    '   bprdddddddrpb   ',
    '   brdyydddyydrb   ',
    ' bbbrrdddddddrrbbb ',
    'bppprrrrrrrrrrrpppb',
    'bryyrryyrrryyrryyrb',
    ' bddrrrrrrrrrrrddb ',
    '   bbbdddddddbbb   ',
    '      bbbbbbb      '
  ],{b:'#2c113f',p:'#fff1d2',d:'#571754',r:'#ff345e',y:'#ffed60'});
  const roadCone = sprite([
    '     bbb     ',
    '    byyyb    ',
    '    byrob    ',
    '    bwwwb    ',
    '   bwwwwwb   ',
    '   byrrrob   ',
    '   byrrrob   ',
    '  bwwwwwwwb  ',
    '  bwwwwwwwb  ',
    '  byrrrrrob  ',
    ' brrrrrrooob ',
    'byyyyyyyyyoob',
    'bbbbbbbbbbbbb'
  ],{b:'#26103c',w:'#fffde6',r:'#ff4d17',y:'#ffc74b',o:'#bb1a34'});

  function course(runner,seed) {
    const rng=random(seed*8121+317);
    const list=[];
    function item(at,kind,position,extra={}) {
      list.push({at,world:distance(at),kind,position,hazard:kind!=='star',done:false,...extra});
    }
    function stars(at,level,offsets) {
      for (const offset of offsets) item(at+offset,'star',level);
    }
    const jumpSets = [
      ['rock','drone','row','arc'],
      ['tower','drone','rock','arc','row'],
      ['tower','pair','row','drone','rock','tower'],
      ['pair','tower','rock','row','drone','tower','row','drone']
    ];
    const driveSets = [
      ['pass','cones','hold','pass'],
      ['gate','cones','merge','hold','pass'],
      ['gate','pass','merge','weave','hold','cones','gate'],
      ['weave','gate','hold','merge','pass','gate','cones','weave','gate']
    ];
    let lane=0, last='';
    const family = kind => kind==='pair' ? 'drone' : kind;
    function canPick(deck,kind) {
      // Keep space between two towers or two low passes, even at the end.
      if(family(kind)===family(last)) return false;
      const rest=deck.map(family);
      rest.splice(rest.indexOf(family(kind)),1);
      return rest.every(k=>rest.filter(x=>x===k).length <=
        (k===family(kind)?floor(rest.length/2):Math.ceil(rest.length/2)));
    }
    function jump(at,kind) {
      if (kind==='arc') {
        // A safe break. Jump again in the air for the high star trail.
        for (const [offset,height] of [[-.40,48],[-.20,85],[0,116],[.20,116],[.40,90],[.60,49]])
          item(at+offset,'star',height);
      } else if (kind==='drone' || kind==='pair') {
        const pair=kind==='pair';
        item(at,'drone',0,{pair});
        stars(at,19,pair?[-.25,0,.25]:[-.17,.03,.22]);
      } else if (kind==='tower') {
        item(at,'tower',0);
        for (const [offset,height] of [[-.34,76],[-.15,112],[.03,122],[.22,107]])
          item(at+offset,'star',height);
      } else {
        const width=kind==='row'?3:1;
        item(at,'rock',0,{width});
        const lift=kind==='row'?0:floor(rng()*8);
        item(at-.18,'star',68-lift);
        item(at,'star',82-lift);
        if(width===3) item(at+.19,'star',69);
      }
    }
    function drive(at,kind,index,phase) {
      const prev=lane;
      if (kind!=='hold') {
        if(prev===0) lane=index===0 ? (seed%2===0 ? -1 : 1) : rng()<.5 ? -1 : 1;
        else lane=kind==='weave' || (phase>1 && rng()<.27) ? -prev : 0;
      }
      const avoid=kind==='hold' ? (lane===0 ? (rng()<.5?-1:1) : 0) : prev;
      const other=-lane-avoid;
      const color=rng()<.5 ? 0 : 1;
      if (kind==='merge') {
        // The turning car signals, moves once, then holds its final lane.
        item(at,'merge',avoid,{from:avoid===0?lane:0,color});
      } else if (kind==='cones' || kind==='weave') {
        item(at,'cones',avoid);
      } else {
        item(at,'car',avoid,{color});
      }
      if(kind==='gate' || kind==='hold' || (kind==='weave' && phase===3))
        item(at,kind==='hold'?'car':'cones',other,{color:1-color});
      item(at,'star',lane);
      if(kind==='hold' || (phase<2 && kind==='cones')) stars(at,lane,[-.28,.30]);
    }

    item(.84,'star',runner?20:0);
    for(let phase=0;phase<4;phase++) {
      const deck=(runner?jumpSets:driveSets)[phase].slice();
      const count=deck.length;
      const first=phase===0 ? 2.05 : phase*10+.68;
      const lastAt=(phase+1)*10-.66;
      for(let i=0;i<count;i++){
        const at=first+(lastAt-first)*i/(count-1)+(rng()-.5)*(phase<2 ? .36 : .14);
        let choices=deck.filter(k=>canPick(deck,k));
        if(!choices.length) choices=deck;
        let kind=choices[floor(rng()*choices.length)];
        if(!phase && !i) kind=runner ? ['rock','drone','row'][seed%3] : (seed%4<2?'pass':'cones');
        // Guarantee a real first jump and an early, readable ground passage.
        if(runner && !phase && i===1) kind=last==='drone' ? (rng()<.5?'rock':'row') : 'drone';
        deck.splice(deck.indexOf(kind),1);
        if(runner) jump(at,kind);
        else drive(at,kind,i,phase);
        last=kind;
      }
    }
    return list.sort((a,b)=>a.at-b.at);
  }

  function drawObstacle(c,item,x,t) {
    if(item.kind==='drone') {
      const y=round(89+sin(t*5+item.at)*2);
      for(const dx of item.pair?[-23,23]:[0]) {
        box(c,'#f9587a',x+dx+10,y+12,17,2);
        box(c,'#ffb3aa',x+dx+12,y+15,9,1);
        c.drawImage(drone,x+dx-19,y,38,22);
        box(c,'#ffb940',x+dx-4,y+22,8,2);
      }
    } else if(item.kind==='tower') {
      c.drawImage(crystal,x-18,124,36,45);
      c.drawImage(crystal,x-14,96,28,69);
      box(c,'#8e153a',x-11,126,22,32);
      for (const y of [130,142]) for(let dx=-7;dx<=7;dx++)
        box(c,'#fff180',x+dx,y+abs(dx),1,4);
    } else {
      for(let i=0;i<item.width;i++){
        const high=i===1 ? 34 : 26;
        c.drawImage(crystal,x-13+19*(i-(item.width-1)/2),169-high,26,high);
      }
    }
  }

  // The guidance sits in the sky, clear of the player and the next obstacle.
  function cue(c,label,color) {
    c.font='17px Jersey,monospace';
    c.textAlign='center';
    const width=round(c.measureText(label).width)+19;
    box(c,'#0e092de6',(W-width)/2,18,width,23);
    box(c,color,(W-width)/2,40,width,2);
    c.fillStyle=color;
    c.fillText(label,W/2,34);
  }
  function chequer(c,x,y,width,height) {
    const across=round(width/height*2);
    for(let j=0;j<2;j++)for(let i=0;i<across;i++)
      box(c,(i+j)%2?'#130f29':'#fffad3',x+i*width/across,y+j*height/2,Math.ceil(width/across),Math.ceil(height/2));
  }
  function twilight(c,t,runner) {
    const night=clamp((t-6)/28,0,1);
    if(!night) return;
    c.globalAlpha=night*(runner ? .53 : .68);
    box(c,runner?'#130b56':'#191361',0,0,W,170);
    c.globalAlpha=night;
    for(let i=0;i<34;i++){
      const x=(85*i+57)%W,y=(19*i+7)%(runner?63:36);
      if(!runner && abs(x-129)<30 && y>25) continue;
      sparkle(c,x,y,Number(sin(i+t*2)>.86),'#77e7ff');
    }
    if(runner) {
      // Keep the orbit luminous as the sky changes.
      for(let i=1;i<80;i++) {
        const a=i/80*PI;
        box(c,'#86fcff',299+35*cos(a),40-10*cos(a)+6*sin(a),2,2);
      }
    } else {
      for(let i=-29;i<=19;i++){
        if(i>0 && i%5===1) continue;
        const r=round(sqrt(29*29-i*i));
        box(c,i< -10?'#95eeff':i<2?'#7dbaff':i<12?'#9375fc':'#ac54df',129-r,55+i,2*r+1,1);
      }
      for(let i=0;i<44;i++)box(c,i%3?'#57eaff':'#ffc669',212+(i*53)%168,68+(i*7)%13,2,1);
      box(c,'#f77aff',209,81,175,1);
    }
    c.globalAlpha=1;
  }

  window.makeRetroGame = (canvas,mode,seed,report,sound) => {
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    const runner=mode==='saut', scenery=runner?highlands():riviera();
    const player=runner?null:car('#f02846','#ff8779','#a71245',true);
    const traffic=runner?null:[car('#247aff','#66f4ff','#2f3588',false),car('#f59126','#ffe173','#b84524',false)];
    const items=course(runner,seed), particles=[];
    let t=0, h=0, velocity=0, jumps=0, immunity=0, target=0, lane=0, lives=3, bonus=0, displayed=-1;
    let streak=0, popup=null, queuedUntil=-1;
    const hd=(runner?window.orbitScene:window.azurScene)?.(canvas,draw);
    const score=()=>floor(t*10)+bonus+(t>=END?lives*100:0);
    const finish=distance(END);
    const remaining = item => item.world-distance(t);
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
        popup={text:gain===100 ? 'COMBO +100' : '+50', x,y,time:t,combo:gain===100,color:gain===100?'#93ffdb':'#fff49a'};
        sound('star');
      }
      burst(x,y,!item.hazard);
    }
    function action(command) {
      if(runner) {
        if(command!=='jump') return;
        if(jumps===2){
          // A tap just before touchdown launches the next jump from the floor.
          if(velocity<0) queuedUntil=t+.08;
          return;
        }
        // A quick double tap and a late second tap can both clear a tower.
        velocity=jumps++===0 ? 287 : sqrt(max(0,2*670*(103-h)));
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
        if(h<=0){
          h=0;velocity=0;jumps=0;
          if(queuedUntil>=t) action('jump');
          queuedUntil=-1;
        }
      } else lane+=clamp(target-lane,-7*dt,7*dt);
      for(const item of items) {
        if(item.done || item.at<t-.5 || item.at>t+.45) continue;
        const delta=remaining(item);
        if(runner) {
          if(item.kind==='drone') {
            if(abs(delta)<(item.pair?44:21) && h>16 && h<76) interact(item,72,103);
          } else if(item.kind==='tower') {
            if(abs(delta)<17 && h<67) interact(item,72,121);
          } else if(item.kind==='rock') {
            if(abs(delta)<(item.width===3?32:17) && h<(item.width===3?24:21)) interact(item,72,151);
          } else if(abs(delta)<18 && abs(item.position-h-21)<23) interact(item,72+delta,169-item.position);
        } else {
          // A lane change is allowed until contact. Match the drawn perspective
          // instead of testing a fixed number of milliseconds before each car.
          const front=item.kind==='cones'?20:item.hazard?32:22;
          if (delta<=front && delta>=-8 && abs(lane-item.position)<(item.hazard ? .55 : .49))
            interact(item,192+item.position*laneWidth,163);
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
      const flag=round(finish-d)+72;
      if(flag<W+40){
        box(c,'#1c153c',flag-2,66,5,103);
        box(c,'#ffecac',flag,66,2,103);
        chequer(c,flag+2,66,48,20);
        box(c,'#fff37c',flag-2,61,6,6);
      }
      let next=null;
      for(const item of items) {
        const x=round(72+item.world-d);
        if (x<-52||x>W+52) continue;
        if(item.hazard) {
          drawObstacle(c,item,x,t);
          if(!next && x>72 && x<W-5) next=item;
        } else if(!item.done) prize(c,x,169-item.position,t,1.14);
      }
      if(t>10){
        const trail=round((t-10)*.75);
        for(let i=0;i<3;i++)
          box(c,i===1?'#96fcff':'#fff3b7',48-trail-i*4,145-h+i*7,trail,1);
      }
      robot(c,h,t,velocity,immunity);
      if(next && next.at-t<1.38 && next.at-t>.12) {
        if(next.kind==='drone') cue(c,tr('Au sol !', 'Duck!'),'#9dffde');
        else if(next.kind==='tower' && next.at-t<.91) cue(c,tr('Double saut !', 'Double jump!'),'#fff09a');
        else if(next.kind==='rock' && t<8 && next.at-t<.72 && h===0) cue(c,tr('Saute !', 'Jump!'),'#fff09a');
      }
    }
    function drawRace(d) {
      scenery.draw(c,d,t);
      if(finish-d<490) {
        const z=1/(1+(finish-d)/roadScale);
        chequer(c,scenery.position(-1.5,z,t),horizon+99*z,3*laneWidth*z,round(16*z));
      }
      let turn=false;
      for(let i=items.length-1;i>=0;i--){
        const item=items[i], gap=item.world-d, delay=item.at-t;
        if(gap>530 || gap< -52) continue;
        const z=1/(1+gap/roadScale), y=round(horizon+99*z);
        const merging=item.kind==='merge' && delay>.84;
        let line=item.position;
        if(merging){
          const u=clamp((delay-.84)/.64,0,1);
          line+=(item.from-line)*u*u*(3-2*u);
          if(delay<1.65) turn=true;
        }
        const x=round(scenery.position(line,z,t));
        if(item.kind==='cones'){
          for(const dx of [-20,0,20]) {
            const size=max(6,round((dx===0?28:23)*z));
            c.drawImage(roadCone,round(x+dx*z-size/2),y-size,size,size);
          }
        } else if(item.hazard) {
          ellipse(c,'#15102d',x,y,round(25*z),max(1,round(3*z)));
          c.drawImage(traffic[item.color],x-round(26*z),y-round(30*z),round(52*z),round(30*z));
          if(merging && delay<1.72) {
            const side=Math.sign(item.position-item.from);
            const light=floor(t*6)%2?'#ff8e27':'#fffc90';
            box(c,light,x+side*17*z-3,y-14*z,6,4);
            for(let j=-4;j<=4;j++)
              box(c,light,x+side*(4-abs(j))-2,y-30*z+j-7,4,2);
          }
        } else if(!item.done) prize(c,x,y-round(15*z),t,z*1.6);
      }
      if(turn) cue(c,tr('Changement de file !', 'Switch lanes!'),'#ffe782');
      else if(t>29.45 && t<30.3) cue(c,tr('Sprint final !', 'Final sprint!'),'#a5fcff');
      const x=round(192+lane*laneWidth);
      ellipse(c,'#180f34',x,base+4,37,5);
      if(immunity>0)c.globalAlpha=.67;
      c.drawImage(player,x-35,base-35,70,41);
      c.globalAlpha=1;
      for(const dx of [-18,18]){
        const n=7+round(t*.29+2*cos(t*25));
        box(c,t<30?'#317cfa':'#ff47be',x+dx-3,base,7,n);
        box(c,'#49ffff',x+dx-2,base+1,5,n);
        box(c,'#d9ffff',x+dx-1,base+1,3,n-3);
      }
    }
    function drawLegacy(d){
      if(runner)drawRunner(d);else drawRace(d);
      for(const p of particles){
        c.globalAlpha=min(1,p.life*5);
        sparkle(c,p.x,p.y,round(p.life*6),p.good?'#fff247':'#ff5166');
      }
      c.globalAlpha=1;
      if(popup && t-popup.time<.57) {
        const y=max(56,round(popup.y-25-(t-popup.time)*29));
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
      for(let i=1;i<4;i++) box(c,'#110e2a',W*i/4-1,H-4,2,4);
    }
    function draw(){
      const d=distance(t);
      if(!hd || !hd({t,d,finish,h,velocity,jumps,lane,immunity,items,particles,popup}))drawLegacy(d);
      const points=score();
      if(points!==displayed) {
        displayed=points;
        report(points,lives,Math.ceil(END-t),pace(t));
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
