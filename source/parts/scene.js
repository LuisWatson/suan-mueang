/* ---------- scene ---------- */
const FAR=.42; /* zoomed out further than this, each island is one small picture and nobody walks about */
let W=0,H=0,R=1,lean=0;const cam={x:0,y:320,z:1};let hover=null,view={x0:0,y0:0,x1:0,y1:0};
/* lean goes up by itself on a device that cannot keep up: 1 drops small movements, 2 and 3 also lower the resolution */
function resize(){R=Math.min([2,2,1.5,1][lean],devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*R);cv.height=Math.round(H*R)}
const mid=()=>H/2-24;
const toTile=(sx,sy)=>{const x=((sx-W/2)/cam.z+cam.x)/32,y=((sy-mid())/cam.z+cam.y)/16;return[Math.floor((x+y)/2),Math.floor((y-x)/2)]};
const toScreen=(x,y,z=0)=>[((x-y)*32-cam.x)*cam.z+W/2,((x+y)*16-z-cam.y)*cam.z+mid()];
function aim(sx,sy){ /* a tap on a roof means that building */
  const[x,y]=toTile(sx,sy);
  if(tool=='hand'||tool=='dig'||tool=='move'&&!carry)for(let k=10;k>0;k--){const t=at(x+k,y+k),b=t&&blockOf(t),h=t&&tallOf(t)+(b?(x+y+k*2-b.x-b.y-1)*16:0);if(h&&h>k*32-10)return[x+k,y+k]}
  return[x,y];
}
const seen=(x,y,h=130)=>{const u=(x-y)*32,v=(x+y+1)*16;return u>view.x0-70&&u<view.x1+70&&v>view.y0-50&&v<view.y1+h};
/* the camera may go wherever there is an island, and back far enough to see them all */
let edge={x0:-640,y0:0,x1:640,y1:640};
function extent(){
  edge={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};
  for(const o of ISL)if(ours(o)||S.tier>1){edge.x0=Math.min(edge.x0,(o.x0-o.y1)*32);edge.x1=Math.max(edge.x1,(o.x1-o.y0)*32);edge.y0=Math.min(edge.y0,(o.x0+o.y0)*16);edge.y1=Math.max(edge.y1,(o.x1+o.y1)*16)}
}
const minZoom=()=>Math.max(.05,Math.min(.36,W/(edge.x1-edge.x0+260),Math.max(120,H-170)/(edge.y1-edge.y0+260)));
function clampCam(){ /* close to the furthest zoom the camera settles over the middle of it all */
  const m=minZoom();cam.z=Math.max(m,Math.min(2.4,cam.z));const t=Math.max(0,Math.min(1,2-cam.z/m)),keep=(v,a,b)=>{const h=(b-a)/2*t;return Math.max(a+h,Math.min(b-h,v))};
  cam.x=keep(cam.x,edge.x0-60,edge.x1+60);cam.y=keep(cam.y,edge.y0-60,edge.y1+60);
}
const blends=new Map();
function blend(a,b,f){const k=a+b+f;let c=blends.get(k);if(c)return c;const u=parseInt(a.slice(1),16),v=parseInt(b.slice(1),16);c='#'+[16,8,0].map(n=>Math.round((u>>n&255)*(1-f)+(v>>n&255)*f).toString(16).padStart(2,'0')).join('');blends.set(k,c);return c}
/* ground, sea and little icons are painted in daylight; the evening is laid over the ground afterwards */
const NOON=[1,1,1],noonColours=new Map;
function noon(f){const a=L,b=cache,c=lit;L=NOON;cache=noonColours;lit=false;f();L=a;cache=b;lit=c}
function hush(f){const a=still;still=true;f();still=a} /* painted without sway */

/* ---------- pictures ----------
   Every standing thing is painted once and reused until the light, the zoom or the thing itself changes.
   A stale one may be shown for a moment, so that no single frame has to repaint everything. */
const pics=new Map,STEPS=[.25,.5,.75,1,1.5,2,3,4];let picPx=0,bedPx=0,paints=0,bakes=0,shots=0,frameNo=0,PQ=2,BQ=1;
function picture(key,w,up,down,life,paint){
  let p=pics.get(key);const now=T*1000;
  if(p){
    p.used=frameNo;const old=p.q!=PQ||p.L!==L||p.lit!=lit,tired=now-p.at>life;
    if(!tired&&(!old||paints<=0))return p;if(old)paints--;
  }else{p={c:document.createElement('canvas'),w,up,px:0,used:frameNo};p.g=p.c.getContext('2d');pics.set(key,p)}
  const q=p.q=PQ,cw=Math.ceil(w*q),ch=Math.ceil((up+down)*q),a=g,b=OX,c=OY,d=glows;
  if(p.c.width!=cw||p.c.height!=ch){p.c.width=cw;p.c.height=ch;picPx+=cw*ch-p.px;p.px=cw*ch}
  g=p.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(q,0,0,q,w/2*q,up*q);OX=OY=0;glows=[];
  paint();p.glows=glows;p.L=L;p.lit=lit;p.at=now;g=a;OX=b;OY=c;glows=d;return p;
}
function stick(p,x,y,k=0){ /* k leans it to one side, for wind */
  const w=p.c.width/p.q,h=p.c.height/p.q;
  if(k){const b=y+16;g.transform(1,0,-k,1,k*b,0);g.drawImage(p.c,x-p.w/2,y-p.up,w,h);g.transform(1,0,k,1,-k*b,0)}else g.drawImage(p.c,x-p.w/2,y-p.up,w,h);
  for(const[a,b,r]of p.glows)glows.push([x+a,y+b,r]);
}
function tidyUp(){ /* let go of pictures not seen for a while */
  const most=lean?9e6:2e7;
  if(picPx>most)for(const[k,p]of pics)if(p.used<frameNo-90){picPx-=p.px;pics.delete(k);if(picPx<most*.7)break}
  if(bedPx>most*1.3)for(const o of ISL)for(const k of['bed','shot'])if(o[k]&&o[k].used<frameNo-90){bedPx-=o[k].px;o[k].c.width=o[k].c.height=0;o[k]=null}
}
/* what stands on an island, back to front, gathered again only after something on it changed */
function survey(o){
  o.old=false;const items=[],bare=[],roads=[];let n=7;
  for(let y=o.y0;y<o.y1;y++)for(let x=o.x0;x<o.x1;x++){
    if(!o.solid(x,y)||markOn(o,x,y))continue;const t=at(x,y),own=mine(x,y),s=hash(x,y,5);
    n=Math.imul(n,31)+(own?8:0)+(t?t.k=='soil'?t.c=='lotus'?6:1:t.k=='road'?2:t.k=='pond'?3:t.k=='flower'||t.k=='tulip'?4:blockOf(t)?7:5:0)|0;
    const b=t&&blockOf(t);if(b&&!b.t.includes(carry?.t)){if(b.t[0]===t)items.push({x,y,t,s,b,d:x+y+2.5});continue}
    if(t){if(SP[t.k])items.push({x,y,t,s,d:x+y+1});if(t.k=='road')roads.push([x,y])}else if(!own&&s<.42&&!gate(x,y))items.push({x,y,s,d:x+y+1});
    if((!t||t.k=='flower')&&hash(x,y)>=.35)bare.push([x,y,own?0:2]);
  }
  o.items=items.sort((a,b)=>a.d-b.d);o.bare=bare;o.roads=roads;o.sig=n;
}

/* ---------- ground and sea ---------- */
function ring(o,k,z=0){g.beginPath();for(const p of o.path)g.lineTo(X(p[0]+p[2]*k,p[1]+p[3]*k),Y(p[0]+p[2]*k,p[1]+p[3]*k,z));g.closePath()}
const SAND={snow:['#9db7cf','#c9dcea','#eef6fb'],lava:['#4a4048','#66585f','#83747b']},SHORE=['#cfae78','#e6cb92','#f7e6bd'];
function tuft(x,y,i,w){const a=.2+hash(x,y,i+3)*.6,b=.2+hash(x,y,i+7)*.6,px=(x-y+a-b)*32,py=(x+y+a+b)*16;return[[-2.6,4.5],[2.4,4.8],[0,6.6]].map(([d,h])=>[d?0:1,px,py,d,h])}
function strokes(p,m){for(const[c,px,py,d,h]of p[0]){const q=m[c+p[1]],w=p[2];q.moveTo(px+d*.3,py);q.quadraticCurveTo(px+d*.6,py-h*.6,px+d+w,py-h)}}
function tufts(list,move){ /* grass, one stroke per colour */
  const by=new Map;
  for(const[o,x,y,wild]of list){const c=TYPE[o.type].tuft;if(!c)continue;const cs=wild?['#6d9a55','#86b46a']:c;let m=by.get(cs.join());if(!m)by.set(cs.join(),m={cs,p:[new Path2D,new Path2D]});
    for(let i=0;i<2;i++)strokes([tuft(x,y,i),0,move?sway(x*.3+i*.4+y*.2,1.3):0],m.p)}
  g.lineCap='round';g.lineWidth=1.5;for(const m of by.values())m.p.forEach((p,i)=>{g.strokeStyle=C(m.cs[i]);g.stroke(p)});
}
const paletteOf=(o,own)=>{const se=SEAS[season()],t=TYPE[o.type];return own?t.mix<1?t.g.map((c,i)=>blend(c,se.g[i],t.mix)):se.g:se.w};
function bake(o,things){ /* the island's ground, from the beach up to the roads. A draft brings its own things */
  const t=TYPE[o.type],sand=SAND[o.type]||SHORE,[bx,by,bw,bh]=o.box,on=(x,y)=>things?things.get(K(x,y)):at(x,y);let b=o.bed;
  if(!b){b=o.bed={c:document.createElement('canvas'),px:0};b.g=b.c.getContext('2d')}
  const q=b.q=BQ,cw=Math.ceil(bw*q),ch=Math.ceil(bh*q),keep=g;if(b.c.width!=cw||b.c.height!=ch){b.c.width=cw;b.c.height=ch;bedPx+=cw*ch-b.px;b.px=cw*ch}
  g=b.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(q,0,0,q,-bx*q,-by*q);g.globalAlpha=1;OX=OY=0;M=1;g.lineJoin='round';
  for(const[z,w,i]of[[-22,34,0],[-17,32,1],[-11,28,2]]){g.fillStyle=g.strokeStyle=C(sand[i]);ring(o,.45,z);g.fill();g.lineWidth=w;g.stroke()}
  const rim=blend(t.rim,SEAS[season()].g[1],t.mix*.6);
  g.fillStyle=C(rim);ring(o,0);g.fill();for(const[a,b1,c,d,e]of o.faces)face3(t.rock[e],e?.04:.14,e?-.2:-.1,1.2,[a,b1,-9],[c,d,-9],[c,d,0],[a,b1,0]);
  g.strokeStyle=C(rim);g.lineWidth=7;ring(o,0);g.stroke();
  const own=paletteOf(o,true),wild=paletteOf(o,false);
  for(let y=o.y0;y<o.y1;y++)for(let x=o.x0;x<o.x1;x++)if(o.solid(x,y)){OX=x;OY=y;const c=o.demo||mine(x,y)||markOn(o,x,y)?own:wild;sq(blend(c[0],c[1],(x+y)%2?.62:.38),-.02)}
  OX=OY=0;g.save();ring(o,0);g.clip();
  const area=(o.x1-o.x0)*(o.y1-o.y0),light=o.type=='lava'?'255,170,120':'255,248,190',dark=t.tuft?'58,112,84':o.type=='snow'?'110,140,190':'120,84,60';
  for(let i=0;i<area/11;i++){const x=o.x0+hash(i,41,o.x0)*(o.x1-o.x0),y=o.y0+hash(i,42,o.y0)*(o.y1-o.y0),r=50+hash(i,43)*80;blur(X(x,y),Y(x,y),r,r*.5,i%2?light:dark,(i%2?.26:.2)*(t.tuft?1:.6))}
  g.restore();
  for(const[x,y]of o.bare){
    OX=x;OY=y;const h=hash(x,y,17),a=.25+hash(x,y,18)*.5,b1=.25+hash(x,y,19)*.5,px=X(a,b1),py=Y(a,b1);
    if(t.tuft){if(h>.8)for(const[u,v]of[[0,0],[5,2],[-3,3]]){g.fillStyle=C('#fffaf0');g.beginPath();g.arc(px+u,py+v-3,1.7,0,7);g.fill();g.fillStyle=C('#f6bd4b');g.beginPath();g.arc(px+u,py+v-3,.7,0,7);g.fill()}}
    else if(o.type=='snow'){if(h>.6){dot(a,b1,0,9,'#d5e3ef',.45);dot(a-.03,b1-.04,1,8,'#ffffff',.42)}}
    else if(o.type=='lava'){if(h>.55){g.strokeStyle=C(h>.8?'#c9693c':'#6a5d65');g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(px-9,py-2);g.lineTo(px-3,py+1);g.lineTo(px+2,py-2);g.lineTo(px+9,py+2);g.stroke()}}
    else if(h>.45){g.strokeStyle=C(o.type=='desert'?'#d9ae62':'#e3c988');g.lineWidth=1.6;g.lineCap='round';for(const v of[0,5]){g.beginPath();g.moveTo(px-12+v,py+v);g.quadraticCurveTo(px-5+v,py-4+v,px+v,py+v);g.quadraticCurveTo(px+6+v,py+4+v,px+12,py+v-1);g.stroke()}}
  }
  OX=OY=0;if(lean)tufts(o.bare.map(([x,y,w])=>[o,x,y,w]),false);
  for(let y=o.y0;y<o.y1;y++)for(let x=o.x0;x<o.x1;x++){const v=on(x,y);OX=x;OY=y;if(v)ground(v.k,x,y,v.c);else if(o===ISL[0]&&!mine(x,y)&&gate(x,y)){g.globalAlpha=.75;const a=y==10?[0,.2,1,.8]:[.2,0,.8,1];slab('#c9ad7c',...a);g.globalAlpha=1}}
  const cs=styled(styleNo());if(cs.road!='dirt')for(const[x,y]of o.roads){OX=x;OY=y;for(const[a,b1]of DIR)if(on(x+a,y+b1)?.k!='road'&&!bridge(x+a,y+b1)){const e=a?[[a>0?.97:.03,.02],[a>0?.97:.03,.98]]:[[.02,b1>0?.97:.03],[.98,b1>0?.97:.03]];line(cs.curb,2,...e)}}
  OX=OY=0;g=keep;b.key=bedKey(o);
}
const bedKey=o=>[BQ,o.sig,season(),styleNo(),lean>0].join();
function haloOf(o){ /* the pale shallows around an island */
  if(o.halo)return o.halo;const[bx,by,bw,bh]=o.box,c=o.halo=document.createElement('canvas'),q=.25,keep=g;c.width=(bw+200)*q;c.height=(bh+200)*q;
  g=c.getContext('2d');g.setTransform(q,0,0,q,(100-bx)*q,(100-by)*q);OX=OY=0;g.lineJoin='round';g.strokeStyle=C('#c6f0e2');for(const[w,a]of[[150,.16],[100,.2],[56,.3]]){g.globalAlpha=a;ring(o,.6,-22);g.lineWidth=w;g.stroke()}
  g=keep;return c;
}
const wrap=(v,c,s)=>c+((v-c)%s+s*1.5)%s-s/2;
function sea(vis){
  const cx=(edge.x0+edge.x1)/2,cy=(edge.y0+edge.y1)/2,r=Math.max(edge.x1-edge.x0,(edge.y1-edge.y0)*1.4)/2+900,e=g.createRadialGradient(cx,cy,r*.17,cx,cy,r);
  e.addColorStop(0,C('#9be3d6'));e.addColorStop(.38,C('#74c9c8'));e.addColorStop(1,C('#4a9fb4'));g.fillStyle=e;g.fillRect(view.x0,view.y0,view.x1-view.x0,view.y1-view.y0);
  for(const o of vis)g.drawImage(haloOf(o),o.box[0]-100,o.box[1]-100,o.box[2]+200,o.box[3]+200);
  g.lineJoin='round';g.strokeStyle=C('#ffffff');
  if(cam.z>.2)for(const o of vis)for(let i=0;i<(lean>1?2:3);i++){const f=still?i/3:(T*.07+i/3)%1;g.globalAlpha=Math.sin(f*Math.PI)*.7;ring(o,.75+f*1.5,-22);g.lineWidth=4*(1-f)+1;g.stroke()}
  if(!still&&cam.z>.3){g.fillStyle=C('#ffffff');const s=Math.max(2300,(view.x1-view.x0)*1.1);
    for(let i=0;i<(lean?36:70);i++){const v=Math.sin(T*1.3+i*2.4);if(v<.55)continue;const x=wrap(hash(i,51)*s,cam.x,s),y=wrap(hash(i,52)*s*.6,cam.y,s*.6),a=(x/32+y/16)/2,b=(y/16-x/32)/2;
      if(vis.some(o=>a>o.x0-2.4&&a<o.x1+2.4&&b>o.y0-2.4&&b<o.y1+2.4))continue;
      const q=(v-.55)*2.2;g.globalAlpha=q*.9;g.beginPath();g.ellipse(x,y,6*q+1,1.1,0,0,7);g.ellipse(x,y,1.1,3.4*q+.6,0,0,7);g.fill()}}
  g.globalAlpha=1;
}
function groundOf(o,now){
  if(o.old)survey(o);const t0=RISE.get(o.rec),a=t0?(now-t0)/2000:1;if(a<=0)return;
  if(!o.bed||o.bed.key!=bedKey(o)&&bakes>0){bakes--;bake(o)}
  const b=o.bed,[x,y,w,h]=o.box;b.used=frameNo;
  if(a<1){ /* up out of the water, with rings running outward */
    const e=1-(1-a)**3;for(let i=0;i<4;i++){const f=(a*2.2+i/4)%1;g.globalAlpha=(1-f)*.7*(1-a*.5);g.strokeStyle=C('#ffffff');ring(o,.4+f*3.4,-22);g.lineWidth=7*(1-f)+1;g.stroke()}
    g.globalAlpha=Math.min(1,a*2.4);const cx=x+w/2,cy=y+h/2,z=.72+.28*e;g.drawImage(b.c,cx-w/2*z,cy-h/2*z+(1-e)*70,w*z,h*z);g.globalAlpha=1;
  }else{if(t0&&a>2.6)RISE.delete(o.rec);g.drawImage(b.c,x,y,b.c.width/b.q,b.c.height/b.q)}
}
/* shadows that swing from left to right through the day */
function castOf(day,u){return(x,y,h,w)=>{const dx=u*h*1.15,dy=h*.2,l=Math.hypot(dx,dy),n=Math.min(l,150);g.save();g.translate((x-y)*32+dx*.55,(x+y+1)*16+dy*.55);g.rotate(Math.atan2(dy,Math.abs(dx)<.01?.01:dx));blur(0,0,w+n*.55,w*.62,'44,38,92',.27*day*(1-wet*.6));g.restore()}}

/* ---------- standing things ---------- */
const SEEDS={house:3,flower:4,parasol:4,tulip:4,snowman:4,fruit:4,palm:2,cactus:2};
const LIFE={mill:33,fountain:33,school:[60,60],coop:70,cow:[70,0,70,70],fishing:60,spa:60,clock:[1000,1000,1000,400],well:[0,0,0,60],bakery:[0,0,60]}; /* ms before a moving one is painted again, or one number for each look */
const SWAYS={tree:1.2,grove:1.2,palm:1.3,fir:1.2,icefir:1,willow:1.5,bamboo:1.7,fruit:1.1,flower:.6,tulip:.8};
function treeAt(px,py,pine,s,age,plot){
  const pink=!pine&&(s>.12&&s<.3||s>.42&&s<.54),a=age<1?Math.max(1,Math.ceil(age*14))/14.01:1,v=pine?.7:pink?.2:.05;
  const p=picture(`t${plot}${pine?'p':pink?'s'+season():'g'}${a.toFixed(2)}`,112,66,40,1e9,()=>hush(()=>{AGE=a;plot?SP.grove(v):SP.tree(+pine,v);AGE=1}));
  stick(p,px,py,lean>1||cam.z<.6?0:sway(s,1.2)*a/30);
}
function sparkle(px,py,s){const z=still?0:Math.sin(T*3+s*9),x=px+(hash(s*99,2)-.5)*24,y=py-16-z*2,r=4+z;g.fillStyle='#fffbe0';g.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.35:r*1.4;g.lineTo(x+Math.cos(i*.785)*q,y+Math.sin(i*.785)*q)}g.fill()}
function cropAt(px,py,c,f,s){
  const n=f>=1?10:Math.floor(f*10),q=n==10?1:(n+.5)/10;
  stick(picture('c'+c+n,112,58,42,1e9,()=>hush(()=>SP.soil(c,q,.3))),px,py,lean>1||cam.z<.6?0:sway(s,1.5*f)/30);if(f>=1&&cam.z>=FAR)sparkle(px,py,s);
}
function plain(t,s,px,py,work){ /* one building or plant, as it looks now */
  const k=t.k,f=lookOf(t),r=(t.r||0)%(TURNS[k]||1),n=SEEDS[k],i=n?Math.min(n-1,s*n|0):0,v=n?(i+.5)/n:.5,life=LIFE[k]?.length?LIFE[k][f]:LIFE[k],moving=!still&&cam.z>=FAR&&(work||life),l=starsOf(t);
  if(k=='tree')return treeAt(px,py,s>.6,s,ageOf(t),'');if(k=='grove')return treeAt(px,py,s>.5,s,ageOf(t),'g');
  if(k=='hall')HALL=S.tier+1;const goods=k=='stall'?waresOf(t):null,lv=k=='hall'?HALL:k=='lamp'?styleNo():goods?goods.join(';'):'';
  const paint=()=>{FORM=f;STARS=l;WARES=goods;WORK=work;thing(k,v,r);WORK=false},up=(highOf(k,f,l)||34)+34+(work?34:0);
  const p=picture([k,f,r,i,+work,lv,FLOOR[k]?more(4,l):0].join(),112,up,48,moving?work?50:life:1e9,moving?paint:()=>hush(paint));
  stick(p,px,py,SWAYS[k]&&lean<2&&cam.z>=.6?sway(s,SWAYS[k])/32:0);
}
/* four homes in one, over two tiles by two */
function bigAt(b,s,px,py){
  const l=starsIn(b),r=(b.t[0].r||0)&1,p=picture(['big4',b.k,b.q,r,s*3|0,more(6,l)].join(),188,highOf2(b.k,b.q,l)+20,90,1e9,()=>hush(()=>{STARS=l;bigThing(b.k,b.q,s,r)}));
  stick(p,px,py);
}
/* stars lie at the foot of a house, in fives; the next five have another colour */
const STARC=['#f6bd4b','#f08aa5','#6fb7d6','#a98ad6','#7cb655'];
function pips(n,x,y){
  const m=(n-1)%5+1,c=STARC[Math.floor((n-1)/5)%5];
  for(let i=0;i<m;i++){const a=x+(i-(m-1)/2)*8.4;g.beginPath();for(let j=0;j<10;j++){const r=j%2?2:4.6,u=j*.6283-1.571;g.lineTo(a+Math.cos(u)*r,y+Math.sin(u)*r)}g.closePath();g.lineWidth=2.4;g.lineJoin='round';g.strokeStyle=C('#4b2c45');g.stroke();g.fillStyle=C(c);g.fill()}
}
function stand(it,now){
  const{x,y,t,s,b:four}=it,mid=four?1:.5,px=(x-y)*32,py=(x+y)*16,far=cam.z<FAR;
  if(!t){if(s<.05)return stick(picture('rock',112,40,40,1e9,()=>SP.rock()),px,py);return treeAt(px,py,s>.24,s,wildAge(x,y),'')}
  if(EV.has(t)){OX=x;OY=y;evoDraw(t,s,(now-EV.get(t))/1000,four);OX=OY=0;return}
  const b=BORN.get(four||t),a=b?(now-b)/350:1;if(a<0)return;if(carry?.t===t)g.globalAlpha=.4;
  if(t.k=='soil'){if(t.t)cropAt(px,py,t.c,growth(x,y,t),s);g.globalAlpha=1;return}
  const work=!!t.q?.some(b=>b.end>Date.now()),one=()=>four?bigAt(four,s,px,py):plain(t,s,px,py,work),foot=py+mid*32;
  if(a<1&&!still){g.save();const q=1+Math.sin(a*9)*(1-a)*.22;g.translate(px,foot);g.scale(2-q,q*Math.min(1,a*2+.3));g.translate(-px,-foot);one();g.restore()}else one();
  g.globalAlpha=1;if(far)return;OX=x;OY=y;
  if(t.k=='hall')hallFlag();
  const top=four?tallOf(t):highOf(t.k,lookOf(t),starsOf(t));
  if(EVO[t.k]){ /* what grows by itself shows its bar only from halfway, so that a quiet town stays quiet */
    const u=four?four.t:[t];
    if(u.some(canEvo)){const z=top+20+(still?0:Math.sin(T*4)*3),x=X(mid,mid),y=Y(mid,mid,z);glows.push([X(mid,mid),Y(mid,mid,24),46*mid*2+Math.sin(T*3)*8]);g.fillStyle='#fff6e3';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle='#e2654a';g.beginPath();g.moveTo(x,y-9);g.lineTo(x+8,y);g.lineTo(x+3,y);g.lineTo(x+3,y+7);g.lineTo(x-3,y+7);g.lineTo(x-3,y);g.lineTo(x-8,y);g.fill()}
    else if(cam.z<.62);else if(formOf(t)>1){const n=starCount(t);if(n)pips(n,X(mid*2,mid*2),Y(mid*2,mid*2)-6)}
    else{const x=X(mid*2,mid*2)-15,y=Y(mid*2,mid*2)-7,part=Math.max(...u.map(o=>(o.xp||0)/goalOf(o)));if(part>=(PASSIVE.includes(t.k)?.5:.02)){g.fillStyle=C('#4b2c45');g.beginPath();g.roundRect(x,y,30,5,2.5);g.fill();g.fillStyle=C('#f6bd4b');g.beginPath();g.roundRect(x+1,y+1,Math.max(3,28*part),3,1.5);g.fill()}}
  }
  const gk=readyQ(t)?t.q[0].r:readyA(t)?ANIMAL[t.k][0]:'';
  if(gk){const b=still?0:Math.sin(T*3+s*9)*2,z=top+14+b;dot(.5,.5,z,12,'#fff6e3');dot(.5,.5,z,7.5,gk=='milk'?'#9cc7dc':gk=='egg'?'#d9a56c':GOODS[gk].c);dot(.44,.44,z+1,2,'#fff6e3')}
  OX=OY=0;
}
function markAt(o,now){ /* an island's landmark; it grows up last when the island is new */
  const t0=RISE.get(o.rec),a=t0?(now-t0-2300)/900:1;if(a<=0)return;const px=(o.x0-o.y0)*32,py=(o.x0+o.y0)*16,p=picture('m'+o.type,216,122,118,1e9,()=>landmark(o.type,'art'));
  if(a<1){const e=1-(1-a)**3*Math.cos(a*7);g.save();g.translate(px,py+60);g.scale(.6+.4*e,e);g.translate(-px,-py-60);stick(p,px,py);g.restore();return}
  stick(p,px,py);if(cam.z>=FAR){OX=o.x0;OY=o.y0;landmark(o.type,'fx');OX=OY=0}
}
const glowStamp=()=>stamp('glow',q=>{const e=q.createRadialGradient(48,48,0,48,48,48);e.addColorStop(0,'rgba(255,180,80,.34)');e.addColorStop(1,'rgba(255,150,60,0)');q.fillStyle=e;q.fillRect(0,0,96,96)});
function shine(){const im=glowStamp();for(const[x,y,r]of glows)g.drawImage(im,x-r,y-r,r*2,r*2)}
/* from far away: everything on an island in one picture, refreshed now and then */
function shotOf(o,now){
  const key=[PQ,lit,o.sig,S.tier].join();let b=o.shot;if(b)b.used=frameNo;
  if(b&&(shots<=0||b.key==key&&b.L===L&&now-b.at<6000))return b;shots--;
  if(!b){b=o.shot={c:document.createElement('canvas'),px:0,used:frameNo};b.g=b.c.getContext('2d')}
  const q=b.q=Math.min(1,PQ),[bx,by,bw,bh]=o.box,cw=Math.ceil(bw*q),ch=Math.ceil((bh+330)*q),keep=g,gl=glows,n=paints;if(b.c.width!=cw||b.c.height!=ch){b.c.width=cw;b.c.height=ch;bedPx+=cw*ch-b.px;b.px=cw*ch}
  g=b.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(q,0,0,q,-bx*q,(330-by)*q);glows=[];paints=1e9;
  if(o.mark)markAt(o,now);for(const it of o.items)stand(it,now);shine();
  g=keep;glows=gl;paints=n;b.key=key;b.L=L;b.at=now;return b;
}
const nameOfIsle=o=>o.rec?.n||(o===ISL[0]?'เกาะหลัก':'เกาะตะวันออก');

function draw(now,dt){
  T=now/1000;frameNo++;const p=S.clock/DAY%1,z=cam.z;setLight(p);
  const hz=((lit?.4:1)*(1-wet*.5)).toFixed(1);if($('haze').style.opacity!=hz)$('haze').style.opacity=hz;
  const se=SEAS[season()],fe=fest(),far=z<FAR;wet+=((raining()?1:0)-wet)*Math.min(1,dt*.6);
  g=main;glows=[];PQ=STEPS.find(q=>q>=R*z*.9)||4;BQ=[.25,.5,1,1.5,2].find(q=>q>=R*z*.85)||2;paints=lean?5:12;bakes=shots=1;
  view={x0:cam.x-W/2/z,x1:cam.x+W/2/z,y0:cam.y-mid()/z,y1:cam.y+(H-mid())/z};
  g.setTransform(R*z,0,0,R*z,R*(W/2-cam.x*z),R*(mid()-cam.y*z));OX=OY=0;M=1;g.globalAlpha=1;
  const vis=ISL.filter(o=>o.box[0]<view.x1+60&&o.box[0]+o.box[2]>view.x0-60&&o.box[1]-330<view.y1&&o.box[1]+o.box[3]>view.y0-60);
  noon(()=>{sea(vis);for(const o of vis)groundOf(o,now)});
  if(L[0]<1||L[1]<1||L[2]<1){g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${L.map(v=>Math.round(v*255)).join()})`;g.fillRect(view.x0,view.y0,view.x1-view.x0,view.y1-view.y0);g.globalCompositeOperation='source-over'}
  const up=vis.filter(o=>!RISE.has(o.rec)||RISE.get(o.rec)<now); /* above water */
  if(fe=='krathong'&&lit&&!far){ /* floating krathongs, close to the shores */
    const dry=(a,b)=>ISL.some(o=>a>o.x0-1.6&&a<o.x1+1.6&&b>o.y0-1.6&&b<o.y1+1.6);
    vis.slice(0,5).forEach((o,j)=>{for(let i=0;i<(lean?20:40);i++){
      const u=hash(i,21,j),d=2+hash(i,22,j)*4,v=i%4,a=v==0?o.x0-d:v==1?o.x1+d:o.x0+(o.x1-o.x0)*u,b=v==2?o.y0-d:v==3?o.y1+d:o.y0+(o.y1-o.y0)*u;if(dry(a,b)||!seen(a,b))continue;
      const x=a+(still?0:Math.sin(T*.12+i)*.5);krathong(g,(x-b)*32,(x+b)*16+22-(still?0:Math.sin(T+i)),.6,i%3)}});
    const near=ISL.some(o=>o.cx==0&&o.cy==1);
    (S.floats||[]).forEach((k,i)=>{const a=6+i*1.5,b=N+(near?1.5+i%2*.3:2.6+i%2*1.3);krathong(g,(a-b)*32,(a+b)*16+22+(still?0:Math.sin(T+i)*1.5),.95,k)});
  }
  if(!lean&&z>.5){const l=[];for(const o of up)for(const[x,y,w]of o.bare)if(seen(x,y))l.push([o,x,y,w]);tufts(l,true)}
  if(!still&&!lean&&!far)for(let i=0;i<4;i++)blur(wrap(i*650+T*15.6,cam.x,2600),wrap(hash(i,44)*1300,cam.y,1300),250,105,'50,60,110',lit?.07:.17);
  if(!far&&lean<3){const day=Math.max(0,1-Math.max(0,p-.6)/.08),cast=castOf(day,Math.max(-1,Math.min(1,(p/.62-.5)*2)));
    if(day>0)for(const o of up){if(o.mark&&!RISE.has(o.rec))cast(o.x0+1,o.y0+1,96,74);for(const it of o.items){const{x,y,t}=it;if(!seen(x,y))continue;if(!t){if(it.s>=.05)cast(x,y,42*wildAge(x,y),17);continue}
      const wood=t.k=='tree'||t.k=='grove',b=it.b,h=wood?42*ageOf(t):b?tallOf(t):highOf(t.k,lookOf(t),starsOf(t));if(h>=24&&!(BORN.get(b||t)>now))b?cast(x+.5,y+.5,h,50):cast(x,y,h,wood?17:25)}}}
  if(z>.2)portArt(false);
  for(const b of SPANS){
    const t=Math.max(RISE.get(b.to.rec)||0,RISE.get(b.o.rec)||0),f=t?Math.min(1,(now-t-1700)/600):1,[x,y]=b.down?[b.v,b.a]:[b.a,b.v];if(f<=0||!vis.includes(b.to)&&!vis.includes(b.o))continue;
    const q=styled(styleNo());g.globalAlpha=f;stick(picture(['br',b.n,b.down,styleNo()].join(),(b.n+1.5)*64,26,b.n*16+56,1e9,()=>{M=b.down?-1:1;bridgeArt(b.n,q);M=1}),(x-y)*32,(x+y)*16);g.globalAlpha=1;
  }
  if(z>.2)portArt(true);
  if(S.land<5&&!far){const a=lo(),b=hi();g.setLineDash([7,8]);g.globalAlpha=.75;line('#fff6e3',2.5,[a,a],[b,a],[b,b],[a,b],[a,a]);g.setLineDash([]);g.globalAlpha=1}
  if(carry&&at(carry.x,carry.y)!==carry.t)letDown();
  if(carry){OX=carry.x;OY=carry.y;g.globalAlpha=.7;sq('#f6bd4b');g.globalAlpha=1}
  /* how far things reach, then the target marker */
  const k=tool=='move'?carry?.t.k:chosen();noon(()=>drawReach(up,k));
  if(hover&&tool!='hand'&&land(...hover)){
    const[x,y]=hover,t=at(x,y),ok=mine(x,y)&&(tool=='move'?carry?fits(x,y):!!t:tool=='dig'?!!t:(!t||t.k=='soil'&&(!t.t||ripe(x,y)))&&(tool!='plant'||canGrow(pick.plant,x,y)));
    OX=x;OY=y;
    g.globalAlpha=.55;sq(ok?(tool=='dig'?'#f6bd4b':'#fff6e3'):'#e2654a');g.globalAlpha=1;
  }
  OX=OY=0;
  if(far){for(const o of [...up].sort((a,b)=>a.mx+a.my-b.mx-b.my)){const b=shotOf(o,now);g.drawImage(b.c,o.box[0],o.box[1]-330,b.c.width/b.q,b.c.height/b.q)}}
  else{
    /* standing things, back to front */
    const list=[];
    for(const o of up){for(const it of o.items)if(seen(it.x,it.y,it.b?340:it.t?.k=='hall'?280:it.t?.f?230:130))list.push(it);if(o.mark&&seen(o.x0+1,o.y0+1,240))list.push({d:o.x0+o.y0+3.9,fn:()=>markAt(o,now)});
      if(fe=='songkran')for(const[x,y]of o.roads)if((x+y*3)%4==0&&seen(x,y))list.push({d:x+y+.2,fn(){OX=x;OY=y;line('#8b5e45',2,[.08,.08,0],[.08,.08,30]);for(let j=0;j<4;j++){const x=X(.08,.08)+1+j*7,y=Y(.08,.08,29-j*1.5)+sway(j,1);g.fillStyle=C(['#e2654a','#f6bd4b','#4d9fb5','#d9748a'][j]);g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y+1);g.lineTo(x+3.5,y+9);g.fill()}OX=OY=0}})}
    if(fe=='songkran'&&!still)for(const v of folk)if(bits.length<400&&Math.random()<dt*1.2)for(let i=0;i<7;i++)bits.push({x:v.x+.5,y:v.y+.5,z:12,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,vz:40+Math.random()*50,c:'#c8f0f6',a:0});
    for(const c of crew)if(seen(c.x,c.y)&&(Math.round(c.x)!=c.hx||Math.round(c.y)!=c.hy))list.push({d:c.x+c.y+1.02+c.lane,fn:()=>workerAt(c)});
    for(const v of buyers)if(seen(v.x,v.y))list.push({d:v.x+v.y+1+v.lane*1.4,fn:()=>person(v)});
    for(const v of folk)if(seen(v.x,v.y))list.push({d:v.x+v.y+1+v.lane*1.4,fn:()=>person(v)});
    if(hover&&(tool=='build'||tool=='decor')&&mine(...hover)&&!at(...hover)&&SP[k])list.push({d:hover[0]+hover[1]+1,fn(){[OX,OY]=hover;HALL=S.tier+1;g.globalAlpha=.75;thing(k,hash(...hover,5),facing(k));g.globalAlpha=1;OX=OY=0}});
    if(carry&&hover&&fits(...hover)&&at(...hover)!==carry.t)list.push({d:hover[0]+hover[1]+1,fn(){const t=carry.t;[OX,OY]=hover;HALL=S.tier+1;g.globalAlpha=.8;
      if(t.k=='soil'||t.k=='road')ground(t.k,...hover,t.c);if(t.k=='soil')SP.soil(t.t&&t.c,t.t?1:0,.3);else if(SP[t.k]){FORM=lookOf(t);STARS=starsOf(t);AGE=ageOf(t);if(t.k=='stall')WARES=waresOf(t);thing(t.k,hash(...hover,5),t.r)}g.globalAlpha=1;OX=OY=0}});
    list.sort((a,b)=>a.d-b.d);for(const o of list)o.fn?o.fn():stand(o,now);
  }
  if(fe=='krathong'&&lit&&!far)for(let i=0;i<16;i++){ /* sky lanterns */
    const f=(T*.03+i/16)%1,s=1100,x=wrap(hash(i,31)*s,cam.x,s)+Math.sin(T*.5+i)*10,y=wrap(hash(i,32)*s*.6,cam.y+120,s*.6)-f*420-10;
    g.globalAlpha=Math.min(1,(1-f)*3,f*8);g.fillStyle='#ffc35a';g.beginPath();g.moveTo(x-5,y+7);g.lineTo(x+5,y+7);g.lineTo(x+7,y-5);g.quadraticCurveTo(x,y-12,x-7,y-5);g.fill();g.fillStyle='#fff0c0';g.fillRect(x-3,y+3,6,4);
    g.globalAlpha=1;if(f>.05&&f<.9)glows.push([x,y,26]);
  }
  g.globalCompositeOperation='lighter';shine();g.globalCompositeOperation='source-over'; /* lamplight */
  /* bits and numbers */
  OX=OY=0;
  bits=bits.filter(b=>(b.a+=dt)<.7);for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=190*dt;b.z=Math.max(0,b.z+b.vz*dt);dot(b.x,b.y,b.z,2.6*(1-b.a),b.c)}
  floats=floats.filter(f=>(f.a+=dt)<1.4);
  if(!far){g.font='700 17px Mali,sans-serif';g.textAlign='center';g.lineJoin='round';
    for(const f of floats){if(!seen(f.x,f.y))continue;g.globalAlpha=Math.min(1,(1.4-f.a)*2.5);const x=X(f.x,f.y),y=Y(f.x,f.y,f.z+f.a*24);g.lineWidth=5;g.strokeStyle='#4b2c45';g.strokeText(f.txt,x,y);g.fillStyle='#ffe08a';g.fillText(f.txt,x,y)}
    g.globalAlpha=1}
  /* names, weather and leaves, in screen space */
  g.setTransform(R,0,0,R,0,0);
  if(far&&z>.15){g.globalAlpha=Math.min(1,(z-.15)*25);g.font='600 14px Mali,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const o of up){if(!ours(o))continue;const[x,y]=toScreen(o.mx,o.my),s=nameOfIsle(o),w=g.measureText(s).width+18,v=y+(o.y1-o.y0+o.x1-o.x0)*8*z+4;g.fillStyle='rgba(255,246,227,.94)';g.beginPath();g.roundRect(x-w/2,v-12,w,24,9);g.fill();g.fillStyle='#4b2c45';g.fillText(s,x,v+1)}g.textBaseline='alphabetic';g.globalAlpha=1}
  if(wet>.05&&!still){g.strokeStyle='rgba(225,242,250,.5)';g.lineWidth=1.5;g.beginPath();const n=Math.round(W*H/2600*wet);for(let i=0;i<n;i++){const v=T*(620+hash(i,3)*260),x=(hash(i,1)*W*1.2-v*.18%W+W*2)%(W*1.1),y=(hash(i,2)*H+v)%(H+30)-20;g.moveTo(x,y);g.lineTo(x-3,y+15)}g.stroke()}
  if(se.fall&&!still&&lean<2)for(let i=0;i<24;i++){const y=(hash(i,2)*H+T*(22+hash(i,3)*20))%(H+20)-10,x=(hash(i,1)*W+T*14+Math.sin(T+i)*24)%(W+20)-10;g.fillStyle=C(se.fall);g.globalAlpha=.85;g.beginPath();g.ellipse(x,y,4,2.4,T*.8+i,0,7);g.fill()}
  g.globalAlpha=1;if(frameNo%60==0)tidyUp();
}
/* a device that cannot keep up gets a lighter picture instead of a slow one */
let slow=0,pace=16;
function watch(ms){if(document.hidden||ms>400)return;pace+=(ms-pace)*.05;slow=pace>25?slow+ms:Math.max(0,slow-ms*2);if(slow>2600&&lean<3){lean++;slow=0;pace=16;resize()}}

