/* ---------- a town that runs itself ----------
   Cooks carry ingredients from the barn to the kitchens nearby, start batches and bring home what is done.
   The headman decides what grows on each island and runs errands: orders, the boat, orders nobody can fill. */

/* what people are waiting for, by itself, without what it is made of */
function asked(){
  const r={};for(const l of[S.goal?.want,...S.orders.map(o=>o.want)])for(const k in l||{})r[k]=(r[k]||0)+l[k];
  if(docked())for(const k in S.boat.want)r[k]=(r[k]||0)+boatNeed(k);return r;
}
/* one more batch in the queue of a kitchen. A good cook is quicker */
function brew(t,k,f=1){(t.q??=[]).push({r:k,end:Math.max(Date.now(),t.q.at(-1)?.end||0)+recipe(t.k,k)[2]*1000*f/perk(t,'quick')})}

/* With a headman a third of what comes into the barn is put aside for the stalls, as long as they have room: orders,
   the boat and the cooks would take everything, and the market would stand empty. Not saved, it fills again by itself */
let aside={};
const setAside=k=>aside[k]&&headed()?Math.min(Math.floor(aside[k]),S.inv[k]||0):0;
function putAside(k,n){
  if(!headed()||!D.own.has('trader')||k=='wood'||kept(k)>(S.inv[k]||0))return;
  let room=0;for(const i of D.spots.stall||[])room+=Math.max(0,10-onStall(S.tiles.get(i)));for(const i in aside)room-=setAside(i);
  if(room>0)aside[k]=setAside(k)+(aside[k]||0)%1+n/3;
}

/* ---------- cooks ---------- */
const PLACES=4; /* a cook leaves the last two places in a queue to the player */
function cooking(){ /* what is wanted, and what is on its way already */
  const on={};for(const f in FACT)for(const i of D.spots[f]||[])for(const b of S.tiles.get(i).q||[])on[b.r]=(on[b.r]||0)+1;
  for(const c of crew)if(c.home.k=='cook'){if(c.deal?.k)on[c.deal.k]=(on[c.deal.k]||0)+c.deal.n;else for(const k in c.w.c)on[k]=(on[k]||0)+c.w.c[k]}
  return{w:wanted(),a:asked(),on};
}
/* the best thing to start in one kitchen: first what somebody waits for, then what earns most for its time.
   For something wanted she may use all but what is itself on order; for the rest only what nobody needs */
function dishIn(q,t,x,most){
  let best=null,top=0;
  for(const r of FACT[q.k]){
    const k=r[0];if(!canMake(r)||t.mk&&t.mk!=k)continue;
    const have=(S.inv[k]||0)+(x.on[k]||0),lack=(x.w[k]||0)-have,free=i=>lack>0?(S.inv[i]||0)-(x.a[i]||0)-setAside(i):spare(i,setAside(i),x.w),parts=Object.entries(r[1]);
    const n=Math.min(most,lack>0?lack:most,...parts.map(([i,m])=>Math.floor(free(i)/m)));if(n<1)continue;
    const plus=price(k)-parts.reduce((s,[i,m])=>s+price(i)*m,0),v=(lack>0?1e6+price(k):t.mk?1:plus/(r[2]+20)/(1+have/8))/(1+(q.q?.length||0)*.4);
    if(v>top){top=v;best={k,n,v}}
  }
  return best;
}
function dishFor(c){
  const x=cooking(),others=crew.filter(o=>o!==c&&o.home.k=='cook'&&o.deal?.k),most=1+Math.floor(levelOf(c.w)/4);let best=null;
  for(const f in FACT)for(const i of D.spots[f]||[]){
    if(!nearTo(c,i)||c.bad[i]>T)continue;const q=S.tiles.get(i),room=PLACES-(q.q?.length||0)-others.reduce((s,o)=>s+(o.deal.i==i?o.deal.n:0),0);
    const d=room>0&&dishIn(q,c.home,x,Math.min(most,room));if(d&&d.v>(best?.v||0))best={...d,i};
  }
  return best;
}
function cookNext(c,n){ /* true when there was something to do */
  if(n){if(c.deal&&FACT[S.tiles.get(c.deal.i)?.k]&&go(c,c.deal.i,'work'))return true;c.deal=null;drop(c);return true}
  c.deal=null;const b=nearest(c,'barn');if(b==null)return false;
  let done=null,bd=1e9;for(const f in FACT)for(const i of D.spots[f]||[])if(nearTo(c,i)&&!(c.bad[i]>T)&&readyQ(S.tiles.get(i))&&!crew.some(o=>o!==c&&o.home.k=='cook'&&o.job==i)){const d=Math.abs(KX(i)-c.x)+Math.abs(KY(i)-c.y);if(d<bd){bd=d;done=i}}
  if(done!=null)return go(c,done,'work')||true;
  const d=dishFor(c);if(!d)return false;c.deal=d;if(!go(c,b,'fetch'))c.deal=null;return true;
}
function takeFood(c){
  const d=c.deal,q=d&&S.tiles.get(d.i),r=FACT[q?.k]&&recipe(q.k,d.k),n=r?Math.min(d.n,...Object.entries(r[1]).map(([k,m])=>Math.floor((S.inv[k]||0)/m))):0;
  if(n<1){c.deal=null;return}d.n=n;c.w.c={};for(const k in r[1]){add(k,-r[1][k]*n);c.w.c[k]=r[1][k]*n}
}
function cooked(c,t,x,y,hold){ /* at the kitchen: put the food on, and take along whatever is ready */
  const d=c.deal,w=c.w;let n=0;c.deal=null;if(!FACT[t?.k])return false;
  if(load1(w)){
    const r=d&&recipe(t.k,d.k);if(r)while(n<d.n&&(t.q?.length||0)<6){brew(t,d.k,1-.03*levelOf(w));for(const k in r[1])if((w.c[k]-=r[1][k])<=0)delete w.c[k];n++}
    if(n){pop(x,y,'ทำ'+GOODS[d.k].n+(n>1?' '+n:''),50);burst(x,y,'#fff6e3',6)}
  }
  if(!load1(w)){const now=Date.now(),out=(t.q||[]).filter(b=>b.end<=now);if(out.length){t.q=t.q.filter(b=>b.end>now);for(const b of out)hold(b.r,1+lucky(t,'extra'));gain(t,out.length);burst(x,y,GOODS[out[0].r].c,6);n+=out.length}}
  return n>0;
}
function awayCook(i,t,dt,used){ /* while the town was closed: half the time at the stove */
  let n=0;const R=reach(t);
  for(const f in FACT)for(const j of D.spots[f]||[]){
    if(used.has(j)||Math.abs(KX(j)-KX(i))>R||Math.abs(KY(j)-KY(i))>R)continue;used.add(j);const q=S.tiles.get(j),had=n;
    for(let left=dt*.5,go=0;left>0&&go<120;go++){const d=dishIn(q,t,cooking(),1);if(!d)break;const r=recipe(q.k,d.k);take(r[1]);const m=1+lucky(q,'extra');add(d.k,m);log(d.k);left-=r[2]/perk(q,'quick');n+=m}
    gain(q,n-had);
  }
  return n;
}

/* ---------- the headman: what to grow ----------
   S.plan holds a rule or a crop for an island, by its place in ISL. Nothing there means 'need'. */
const headed=()=>!!D.own?.has('chief');
const planOf=i=>S.plan[i]||'need';
let lacks={at:0};
function shortage(){ /* crops still missing for what the town waits for, less what already grows or is being carried */
  const now=Date.now();if(now-lacks.at<1000&&now>=lacks.at)return lacks;
  const w=wanted(),field={},lack={};
  for(const i of D.spots.soil||[]){const t=S.tiles.get(i);if(t?.t)field[t.c]=(field[t.c]||0)+1}
  for(const c of crew)if(c.home.k=='farmer')for(const k in c.w.c)field[k]=(field[k]||0)+c.w.c[k];
  for(const k in w)if(CROPS[k]){const n=w[k]-(S.inv[k]||0)-(field[k]||0);if(n>0)lack[k]=n}
  return lacks={at:now,field,lack,batch:batch()};
}
function advise(rule,okc){ /* the crop for one plot. The more of a kind is growing, the less another one is worth, so fields stay mixed */
  const q=shortage(),l=Object.keys(CROPS).filter(okc),top=f=>{let b=null,m=0;for(const k of l){const v=f(k);if(v>m){m=v;b=k}}return b};
  const k=rule=='need'&&(top(k=>(q.lack[k]||0)*(CROPS[k].isle?4:1))||top(k=>q.batch[k]&&(S.inv[k]||0)+(q.field[k]||0)<q.batch[k]*4?price(k):0))
    ||top(k=>Math.max(.01,price(k)-CROPS[k].cost)/(CROPS[k].s+25)/(1+2*(q.field[k]||0)/Math.max(12,(D.spots.soil||[]).length)));
  if(k){q.field[k]=(q.field[k]||0)+1;if(q.lack[k])q.lack[k]--}return k;
}
const plannedAt=(x,y,okc)=>{if(!headed())return null;const p=planOf(ISL.indexOf(GROUND.get(K(x,y))));return p=='same'?null:p=='need'||p=='cash'?advise(p,okc):p};

/* ---------- the headman: errands ----------
   One more with every form. Each can be switched off, and nothing the town hall has asked for is given away. */
const DUTY=[['send','ส่งออเดอร์','ของครบเมื่อไร ส่งให้เลย เว้นของที่ศาลากลางรออยู่'],['boat','ขนของขึ้นเรือ','เรือมาเมื่อไร ขนของที่มีไปให้'],['swap','เปลี่ยนออเดอร์','ขอเปลี่ยนเมื่อของในออเดอร์หมดฤดู หรือเมืองทำไม่ได้']];
const onDuty=(t,k)=>formOf(t)>=DUTY.findIndex(d=>d[0]==k)&&S.duty[k]!==false;
const kept=k=>S.goal?.lv==S.tier&&S.goal.want[k]||0;
const maySend=o=>Object.entries(o.want).every(([k,n])=>(S.inv[k]||0)-n>=(kept(k)||0)&&(S.inv[k]||0)>=n);
const mayLoad=k=>Math.max(0,Math.min(boatNeed(k),(S.inv[k]||0)-Math.max(kept(k),setAside(k))));
const boatWaits=()=>docked()&&Object.keys(S.boat.want).some(k=>{const n=boatNeed(k);return n>0&&mayLoad(k)>=Math.min(n,4)});
function canGet(k){ /* can the town still come by one of these? */
  const c=CROPS[k];if(c)return open(c)&&inSea(c)||(D.spots.soil||[]).some(i=>{const t=S.tiles.get(i);return t.c==k&&!!t.t});
  for(const a in ANIMAL)if(ANIMAL[a][0]==k)return D.own.has(a);if(k=='wood'||FISH[k])return true;
  const r=recipeOf(k);return!!r&&Object.keys(r[1]).every(i=>(S.inv[i]||0)>=r[1][i]||canGet(i));
}
const stuck=o=>Object.keys(o.want).some(k=>(S.inv[k]||0)<o.want[k]&&!canGet(k));
const reading=k=>P?.kind==k&&$('panel').open; /* the player has that very list open: leave it alone */
function deliver(i){const o=S.orders[i];if(!o||!has(o.want))return 0;const m=payOf(o);take(o.want);earn(m);S.sent++;S.orders.splice(i,1,newOrder());return m}
function noted(m){const d=dayNo();if(S.did?.d!=d)S.did={d,n:0,m:0};S.did.n++;S.did.m+=m}
const VISIT=new WeakMap,QUAY=K(1,19); /* when a house was last looked in on; and the shore by the pier */
function inspect(c){
  const t=c.home,b=nearest(c,'barn'),free=d=>onDuty(t,d)&&!crew.some(o=>o!==c&&o.deal?.d==d);c.deal=null;
  const start=(d,...l)=>{for(const i of l)if(i!=null&&!(c.bad[i]>T)&&go(c,i,'work')){c.deal={d,i};return true}return false};
  if(b!=null){
    if(free('send')&&!reading('orders')&&S.orders.some(maySend)&&start('send',b))return true;
    if(free('boat')&&!reading('boat')&&boatWaits()&&start('boat',QUAY,b))return true;
    if(free('swap')&&!reading('orders')&&S.orders.some(stuck)&&start('swap',b))return true;
  }
  let best=null,old=Date.now()-40000;
  for(const k in JOB)for(const i of D.spots[k]||[]){const q=S.tiles.get(i),at=VISIT.get(q)||0;if(q!==t&&at<old&&nearTo(c,i)&&!(c.bad[i]>T)){old=at;best=i}}
  if(best==null)return false;VISIT.set(S.tiles.get(best),Date.now());return start('visit',best);
}
function errand(c,t,x,y){ /* he has arrived. Things may have changed on the way, so everything is looked at again */
  const d=c.deal?.d,w=c.w;c.deal=null;
  if(d=='send'){
    const i=reading('orders')?-1:S.orders.findIndex(maySend);if(i<0)return false;
    const m=deliver(i);noted(m);pop(x,y,'ส่งออเดอร์ +'+money(m),50);burst(x,y,'#ffe08a',9);if(seen(x,y))fx('coin');return true;
  }
  if(d=='boat'){
    if(!docked()||reading('boat'))return false;let n=0;const was=S.boat.paid;for(const k in S.boat.want)n+=board(k,mayLoad(k));if(!n)return false;
    pop(PORT.x-.5,PORT.y-1.5,'+'+money(S.boat.paid-was),50);if(seen(PORT.x,PORT.y,200))fx('coin');boatDone();return true;
  }
  if(d=='swap'){const i=reading('orders')?-1:S.orders.findIndex(stuck);if(i<0)return false;S.orders.splice(i,1,newOrder());pop(x,y,'เปลี่ยนออเดอร์',50);return true}
  if(d!='visit'||!JOB[t?.k])return false;
  const n=1+Math.floor(levelOf(w)/3);for(const q of t.w||[])learn(q,n,t.k,x,y);gain(t,n);pop(x,y,'EXP +'+n,50);burst(x,y,'#ffe9a8',6);return true;
}
