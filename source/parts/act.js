/* ---------- actions ---------- */
let tool='hand',pick={plant:'carrot',build:'house',decor:'flower'};
let turn=0;const facing=k=>turn%(TURNS[k]||1);
const chosen=()=>tool=='road'?'road':pick[tool];
let floats=[],bits=[];
const BORN=new WeakMap; /* when each thing was put down, for the little bounce. A time ahead of now means not shown yet */
function pop(x,y,txt,z=24){if(floats.length<40)floats.push({x:x+.5,y:y+.5,z,txt,a:0})}
function burst(x,y,c,n=8){if(!still&&bits.length<400&&seen(x,y))for(let i=0;i<n;i++)bits.push({x:x+.5,y:y+.5,z:8,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:50+Math.random()*50,c,a:0})}
function pay(c){if(S.money<c){toast('เงินไม่พอ ขาดอีก '+(c-S.money).toLocaleString('th-TH'));return false}S.money-=c;return true}
function sow(x,y,c){
  const o=CROPS[c];if(!inSea(o)){toast(o.n+'ปลูกได้ในฤดู'+SEAS[o.sea].n);return false}
  if(!canGrow(c,x,y)){toast(o.n+'ปลูกได้เฉพาะบน'+TYPE[o.isle].n);return false}
  if(!pay(o.cost))return false;S.lvl.e-=o.cost;put(x,y,{k:'soil',c,t:Date.now()});burst(x,y,'#8a5a3c',5);fx('sow');return true;
}
/* kinds of island a farmer can walk to from this house */
function kindsNear(t){const[x,y]=whereIs(t),R=reach(t),s=new Set;for(let b=y-R;b<=y+R;b++)for(let a=x-R;a<=x+R;a++)if(mine(a,b))s.add(typeAt(a,b));return s}
/* moving: carry points at a tile that stays where it is until it is set down, so nothing is lost on reload */
let carry=null;
const nameAt=t=>t.k=='soil'?'แปลงผัก':t.k=='road'?'ถนน':FORMS[t.k]?.[lookOf(t)]||ALL[t.k].n;
function lift(x,y){
  const t=at(x,y);if(!t||!mine(x,y)||unitOf(t).some(q=>EV.has(q)))return false;const b=blockOf(t);
  carry={t,x,y};stale(x,y);turnBtn();fx('pluck');toast(b?'แยก'+nameAt(t)+'ออกมา 1 หลัง แตะช่องที่จะวาง':'ยก'+nameAt(t)+'แล้ว แตะช่องว่างที่จะวาง',3500);return true;
}
function letDown(){if(carry)stale(carry.x,carry.y);carry=null;turnBtn()} /* four homes in one fall apart while one of them is in the air */
const fits=(x,y)=>{const t=at(x,y);return mine(x,y)&&(!t||t===carry?.t||t.k=='soil'&&!t.t)};
function setDown(x,y){
  const t=carry.t;if(at(carry.x,carry.y)!==t)return letDown();
  if(x==carry.x&&y==carry.y){letDown();toast('วางไว้ที่เดิม');return}
  if(t.k=='soil'&&t.t&&!canGrow(t.c,x,y)){toast(CROPS[t.c].n+'ปลูกได้เฉพาะบน'+TYPE[CROPS[t.c].isle].n);return}
  put(carry.x,carry.y,null);put(x,y,t);BORN.set(t,performance.now());
  burst(carry.x,carry.y,'#d8c3a0',5);burst(x,y,'#fff1cf');fx('thud');letDown();done();syncCrew();
}
function act(x,y,tap){
  if(!land(x,y)){
    const o=tap&&tool=='hand'&&ISL.find(o=>o.mark&&x>=o.x0&&y>=o.y0&&x<o.x0+3&&y<o.y0+3);
    if(o)toast(o.rec.n+': '+TYPE[o.type].d);return;
  }
  if(!mine(x,y)){if(tap)toast('ยังไม่ใช่ที่ของเรา กด “ที่ดิน” เพื่อขยาย');return}
  const t=at(x,y);
  if(tool=='move'){if(carry&&fits(x,y))setDown(x,y);else if(t)lift(x,y);else toast('แตะสิ่งที่จะย้ายก่อน');return}
  if(tool!='dig'&&ripe(x,y)){
    const c=CROPS[t.c],m=price(t.c),keep=S.keep&&held()<D.store;
    if(keep)add(t.c,1);else earn(m);
    put(x,y,{k:'soil',c:t.c,t:0});pop(x,y,keep?c.n+' +1':'+'+m);burst(x,y,c.c);log(t.c);fx('pluck');done();return;
  }
  if(tool=='hand'){
    if(readyA(t))gather(x,y,t);else if(readyQ(t))collect(x,y,t);else if(!tap||!t)return;
    else if(readyIn(t)){if(formOf(t))show('fork',t);else evolve(x,y,t)}
    else if(t.k=='soil'){if(!t.t){sow(x,y,canGrow(t.c,x,y)?t.c:'bung');done()}}
    else if(panelOf(t))show(panelOf(t),t);else if(TURNS[t.k])spin(t);return;
  }
  if(tool=='dig'){
    if(!t)return;
    if(t.k=='hall'){if(tap)toast(ALL[t.k].n+'รื้อไม่ได้ แต่ย้ายได้ด้วย “ย้าย”');return}
    if((t.f||blockOf(t))&&!(tap&&sureOf===t)){if(tap){sureOf=t;setTimeout(()=>sureOf=null,4000);toast(blockOf(t)?'นี่คือ 1 ใน 4 หลังของ'+BIG4[t.k]+' แตะอีกครั้งถ้าจะรื้อหลังนี้':nameAt(t)+'เปลี่ยนร่างแล้ว แตะอีกครั้งถ้าจะรื้อจริง',3800)}return}
    for(const w of t.w||[])for(const k in w.c)add(k,w.c[k]);for(const b of t.s||[])add(b.k,b.n);
    giveBack(t);const back=ALL[t.k]&&!t.free?cost(t.k,D.num[t.k]-1):0;S.money+=back;put(x,y,null);burst(x,y,'#d8c3a0');fx('dig');if(back)pop(x,y,'+'+back);done();return;
  }
  if(tool=='plant'){
    if(t&&(t.k!='soil'||t.t)){if(tap)toast(t.k=='soil'?'แปลงนี้กำลังโตอยู่':'ช่องนี้มีของอยู่แล้ว');return}
    sow(x,y,pick.plant);done();return;
  }
  const k=chosen();
  if(t&&!(t.k=='soil'&&!t.t)){if(tap)toast('ช่องนี้มีของอยู่แล้ว');return}
  if(ALL[k].one&&D.own.has(k)){if(tap)toast('มี'+ALL[k].n+'แล้ว ย้ายที่ได้ด้วย “ย้าย”');return}
  if(!pay(cost(k)))return;
  if(k=='barn'&&!D.store)toast('จากนี้ผักที่เก็บจะเข้ายุ้ง ไว้ส่งออเดอร์หรือกดขายในยุ้ง',5000);
  const made={k,r:facing(k),...(k=='tree'||k=='grove'?{g:Date.now()}:{})};BORN.set(made,performance.now());
  put(x,y,made);burst(x,y,'#fff1cf');fx('thud');done();if(JOB[k])syncCrew();if(AREA[k])lookAt(made);
  if(k=='chief')toast('หัวหน้าหมู่บ้านจะแบ่งงานให้ชาวไร่เอง แตะที่บ้านเพื่อตั้งว่าเกาะไหนปลูกอะไร',6000);
  if(k=='hall'){fx('tada');tray();setTool('hand');toast('ศาลากลางเปิดแล้ว เลื่อนระดับทีไรจะสูงขึ้นอีกชั้น',5500)}
}
let sureOf=null;
function spin(t){const r=((t.r||0)+1)%TURNS[t.k],b=blockOf(t);for(const q of unitOf(t)){q.r=r;BORN.set(q,performance.now())}if(b)BORN.set(b,performance.now());touch()}
function rotate(){ /* R key or the button: turns what is about to be placed, or the building under the pointer */
  if(tool=='move'){if(carry&&TURNS[carry.t.k])spin(carry.t);return}
  if(tool=='hand'){const t=hover&&mine(...hover)&&at(...hover);if(t&&TURNS[t.k])spin(t);return}
  if(!TURNS[chosen()])return;
  turn=(turn+1)%4;for(const b of $('tray').children)icon(b.firstChild,b.dataset.k);
}
const touch=()=>{const now=Date.now();unsaved=true;if(!S.unsent)firstAct=now;S.unsent++;lastAct=now}; /* the player changed something: keep it soon */
function done(){derive();hud();touch()}
/* barn */
const held=()=>Object.values(S.inv).reduce((a,b)=>a+b,0);
const add=(k,n)=>{S.inv[k]=(S.inv[k]||0)+n;if(S.inv[k]<=0)delete S.inv[k]};
const has=w=>Object.entries(w).every(([k,n])=>(S.inv[k]||0)>=n);
const take=w=>{for(const k in w)add(k,-w[k])};
/* things from the new islands sell for 10% more with each further island of that kind */
const bonus=k=>{const i=(CROPS[k]||GOODS[k])?.isle;return i?1+.1*Math.max(0,countOf(i)-1):1};
const worth=k=>(CROPS[k]?.sell||(GOODS[k]||FISH[k]).v)*bonus(k);
const nameOf=k=>(CROPS[k]||GOODS[k]||FISH[k]).n, price=k=>Math.max(1,Math.round(worth(k)*D.price*rate(k)));
/* factories: t.q holds batches as {r: good, end: time it is ready} */
const readyQ=t=>t?.q?.filter(b=>b.end<=Date.now()).length||0;
const recipe=(k,g)=>FACT[k].find(a=>a[0]==g);
const canMake=a=>S.tier>=(a[3]||0)&&(!GOODS[a[0]].isle||OWN.has(GOODS[a[0]].isle));
function gather(x,y,t){
  const[k]=ANIMAL[t.k],n=readyA(t);t.a=Date.now();
  if(D.store){add(k,n);pop(x,y,GOODS[k].n+' +'+n,34)}else{earn(price(k)*n);pop(x,y,'+'+price(k)*n,34)}
  log(k);gain(t,n);fx('pluck');done();
}
function collect(x,y,t){
  const now=Date.now(),out=t.q.filter(b=>b.end<=now);t.q=t.q.filter(b=>b.end>now);
  fx('pluck');gain(t,out.length);out.forEach((b,i)=>{const n=1+lucky(t,'extra');add(b.r,n);log(b.r);pop(x,y+i*.01,GOODS[b.r].n+' +'+n,40+i*20)});burst(x,y,GOODS[out[0].r].c);done();
}
/* each further home of a kind costs 12% more; removing one refunds what the last one cost */
const cost=(k,n=D.num[k]||0)=>{const b=ALL[k];return b.cap?Math.round(b.cost*(1+.12*n)/5)*5:b.cost};
function giveBack(t){if(!t.q)return;for(const b of t.q)if(b.end<=Date.now())add(b.r,1);else{const w=recipe(t.k,b.r)[1];for(const k in w)add(k,w[k])}}
/* orders never expire */
const WHO=['ป้าแจ่ม','ลุงชม','น้องฝ้าย','ครูนิด','ตาสม','ยายบัว','พี่ก้อง','น้าเพ็ญ'];
const SAY=['เย็นนี้ญาติมาหา อยากทำกับข้าวเลี้ยง','จะเอาไปวางขายหน้าบ้าน','เด็กๆ ที่บ้านบ่นอยากกิน','จะเอาไปทำบุญพรุ่งนี้','ของที่บ้านหมดพอดี ช่วยหน่อยนะ','อยากลองสูตรใหม่ของแม่','สั่งไปเลี้ยงงานใหญ่ของเมือง','ร้านขายดีมาก ของหมดเกลี้ยง'];
/* orders grow with the town, but one order never asks for more than half the barn */
function newOrder(){
  const R=n=>Math.random()*n|0,raw=Object.keys(CROPS).filter(k=>open(CROPS[k])&&inSea(CROPS[k])),made=[],from=[...raw];
  for(const a in ANIMAL)if(D.own.has(a)){from.push(ANIMAL[a][0]);made.push(ANIMAL[a][0])}
  for(const f in FACT)if(D.own.has(f))for(const a of FACT[f])if(canMake(a)&&Object.keys(a[1]).every(k=>from.includes(k)))made.push(a[0]);
  const late=[...raw.filter(k=>!CROPS[k].isle).slice(-5),...raw.filter(k=>CROPS[k].isle)],want={},up=Math.max(0,S.tier-3)*.4;let v=0;
  const parts=S.sent<2?1:1+R(S.tier>1?3:2),most=Math.max(3,Math.floor(Math.max(18,D.store*.5)/parts));
  for(let i=0;i<parts;i++){
    const g=made.length&&Math.random()<.5,k=g?made[R(made.length)]:late[R(late.length)];if(want[k])continue;
    want[k]=Math.min(most,g?Math.min(8+R(5),Math.round((1+R(3))*(1+up*.6))):S.sent<2?3:Math.min(40+R(21),Math.round((3+R(4))*(1+up))));v+=want[k]*worth(k);
  }
  const last=S.orders.map(o=>o.who),free=WHO.map((_,i)=>i).filter(i=>!last.includes(i));
  return{who:free[R(free.length)],say:R(SAY.length-(S.tier>3?0:2)),want,pay:Math.ceil((v*1.7+25)/5)*5};
}
function fillOrders(){while(S.orders.length<(S.tier>8?6:S.tier>4?5:S.tier>1?4:3))S.orders.push(newOrder())}
function promote(){ /* the first levels, from villagers and orders */
  const n=TIERS[S.tier+1];if(!n||S.pop<n.pop||S.sent<n.sent||drag||document.querySelector('dialog[open]')||fly)return;
  S.tier++;S.money+=n.gift;S.lvl.r=Math.max(S.lvl.r||0,S.lvl.s>240?Math.round(S.lvl.e/(S.lvl.s/60)):0);S.lvl={e:0,s:0,r:S.lvl.r};derive();risen();
}
function expand(){const c=LAND[S.land];if(c!=null&&pay(c)){S.land++;chart();done()}}
function buyIsle(){if(!S.isle&&S.tier>=B.tier&&pay(B.cost)){S.isle=1;chart();done();$('panel').close();flyTo(ISL[1]);toast('ข้ามสะพานมาเกาะตะวันออกได้แล้ว',4000)}}
const flyTo=o=>{fly={x:(o.mx-o.my)*32,y:(o.mx+o.my)*16-20,z:Math.min(1.1,Math.max(.6,W/900))}};

