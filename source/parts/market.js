/* ---------- the market ----------
   Prices move a little every day and stay put until the next one; this starts with the first stall.
   A stall keeps what is on it in t.s as [{k: good, n: how many}]. Customers walk up from the houses nearby and buy;
   where nobody can see them, the clock sells instead, at the same pace. */
const dayNo=()=>Math.floor(S.clock/DAY);
const ANY=[...Object.keys(CROPS),...Object.keys(GOODS),...Object.keys(FISH)];
const trading=()=>!!D.own?.has('stall');
function rate(k,d=dayNo()){
  if(!trading())return 1;if(S.hot?.d==d&&S.hot.k==k)return 2;
  const i=ANY.indexOf(k),s=S.seed%997;return Math.round(Math.max(.7,Math.min(1.5,1.08+.26*Math.sin(d*.83+i*1.9+s)+.3*(hash(d%5000,i,s)-.5)))*20)/20;
}
function newDay(){ /* a new morning: other prices, and one thing everybody wants */
  const d=dayNo();if(!trading()||S.hot?.d==d)return;
  const{raw,made}=makes(),l=[...raw.filter(k=>CROPS[k].sell>20).slice(-6),...made.filter(k=>k!='wood').slice(-6)],k=l.length?l[Math.floor(hash(d%5000,3,S.seed%991)*l.length)]:'';
  S.hot={d,k};tray();if(k)toast('วันนี้'+nameOf(k)+'ขายดี ราคาสองเท่าทั้งวัน',4500);
}
const slots=t=>perk(t,'slots'), stackOf=t=>Math.min(99,Math.round(perk(t,'stack'))), onStall=t=>(t.s||[]).reduce((a,b)=>a+b.n,0);
const stallPrice=(k,t)=>Math.max(1,Math.round(price(k)*perk(t,'deal')));
const roomOn=(t,k)=>{const e=t.s?.find(b=>b.k==k);return e?Math.max(0,stackOf(t)-e.n):(t.s?.length||0)<slots(t)?stackOf(t):0};
function layOut(t,k,n){ /* puts up as many as fit and says how many that was */
  const m=Math.min(n,roomOn(t,k));if(m<1)return 0;t.s??=[];const e=t.s.find(b=>b.k==k);if(e)e.n+=m;else t.s.push({k,n:m});return m;
}
/* what orders, the town hall, the boat and the carpenters are waiting for, and whatever it takes to make the part that is still missing */
const recipeOf=k=>{for(const f in FACT)if(D.own.has(f)){const a=recipe(f,k);if(a&&canMake(a))return a}};
function wanted(){
  const r={},want=(k,n,deep=0)=>{
    const had=Math.max(0,(S.inv[k]||0)-(r[k]||0)),a=n>had&&deep<3&&GOODS[k]&&recipeOf(k);r[k]=(r[k]||0)+n;
    if(a)for(const i in a[1])want(i,a[1][i]*(n-had),deep+1);
  };
  want('wood',20);for(const l of[S.goal?.want,...S.orders.map(o=>o.want)])for(const k in l||{})want(k,l[k]);if(docked())for(const k in S.boat.want)want(k,boatNeed(k));return r;
}
/* what may be sold: the rest, less a few of each kind (S.hold), and never fewer than one batch in the town's kitchens takes, or three once there are cooks */
const spare=(k,keep=0,w=wanted())=>Math.max(0,(S.inv[k]||0)-(w[k]||0)-keep);
function batch(){const r={};for(const f in FACT)if(D.own.has(f))for(const a of FACT[f])if(canMake(a))for(const i in a[1])r[i]=Math.max(r[i]||0,a[1][i]);return r}
const forSale=()=>{const w=wanted(),b=batch(),r={},m=D.own.has('cook')?3:1;for(const k in S.inv){const n=Math.max(spare(k,Math.max(S.hold,S.hold&&b[k]*m||0),w),setAside(k));if(n>0)r[k]=n}return r};

/* customers */
const flow=()=>Math.min(60,(3+S.pop*.07)*(.2+D.happy/100)*(fest()?1.6:1)); /* a minute, for the whole town */
const NEXT=new WeakMap;let buyers=[];
function buyAt(t){ /* one customer takes a few of one thing */
  if(!t.s?.length)return null;const b=t.s[Math.random()*t.s.length|0],n=Math.min(b.n,1+Math.floor(Math.random()*(3+S.pop/150))),m=stallPrice(b.k,t)*n,d=dayNo();
  b.n-=n;if(b.n<1)t.s.splice(t.s.indexOf(b),1);earn(m);gain(t,n);
  if(S.sold?.d!=d)S.sold={d,m:0,n:0,y:S.sold?.d==d-1?S.sold.m:0};S.sold.m+=m;S.sold.n+=n;return{k:b.k,n,m};
}
function market(dt){
  newDay();const l=(D.spots.stall||[]).filter(i=>S.tiles.get(i).s?.length&&!EV.has(S.tiles.get(i)));if(!l.length)return;
  const gap=Math.max(2,l.length*60/flow()),day=S.clock/DAY%1,dark=day>.62&&day<.97;
  for(const i of l){const t=S.tiles.get(i);let a=(NEXT.get(t)??gap*Math.random())-dt*(dark?perk(t,'night'):1);while(a<=0){a+=gap*(.6+Math.random()*.8);if(!shopper(i,t))buyAt(t)}NEXT.set(t,a)}
}
const COATS=['#e2654a','#4d7f96','#f0b443','#7a67a8','#b7688a','#4f8a4b'];
function shopper(i,t){ /* sends somebody from a house nearby, if there is anybody looking */
  if(document.hidden||cam.z<FAR||buyers.length>=(lean?12:26)||!seen(KX(i),KY(i)))return false;
  const x=KX(i),y=KY(i),[u,v]=t.r%2?[x+1,y]:[x,y+1],near=D.homes.filter(h=>{const d=Math.abs(KX(h)-x)+Math.abs(KY(h)-y);return d>2&&d<18});
  for(let n=0;n<3&&near.length;n++){
    const h=near.splice(Math.random()*near.length|0,1)[0],hx=KX(h),hy=KY(h),p=pass(u,v)&&route(hx,hy,u,v,true)||route(hx,hy,x,y,false);if(!p?.length)continue; /* to the front, where there is room */const r=Math.random();
    buyers.push({x:hx,y:hy,hx,hy,i,t,path:p,home:[...p.slice(0,-1).reverse(),[hx,hy]],st:'come',lane:(Math.random()-.5)*.5,sp:.5,wait:0,c:COATS[r*6|0],hat:Math.random()<.4,hair:['#3b2a35','#6b4433','#8d8a92'][r*17%3|0]});return true;
  }
  return false;
}
function serve(v,quiet){
  v.st='home';v.path=v.home;if(S.tiles.get(v.i)!==v.t)return;const b=buyAt(v.t);if(!b||quiet)return;
  v.bag=(CROPS[b.k]||GOODS[b.k]||FISH[b.k]).c;pop(KX(v.i),KY(v.i),'+'+money(b.m),52);if(seen(v.x,v.y)&&Math.random()<.35)fx('coin');
}
function stepBuyers(dt){
  if(!buyers.length)return;if(cam.z<FAR||document.hidden){for(const v of buyers)if(v.st!='home')serve(v,true);buyers=[];return}
  for(const v of buyers){
    if(v.wait>0){if((v.wait-=dt)<=0&&v.st=='look')serve(v);continue}
    if(!v.path.length){if(v.st=='come'){v.st='look';v.wait=.9}else v.gone=true;continue}
    const[tx,ty]=v.path[0],dx=tx-v.x,dy=ty-v.y,d=Math.hypot(dx,dy),s=(at(Math.round(v.x),Math.round(v.y))?.k=='road'?1.7:1.25)*dt;
    if(d<=s){v.x=tx;v.y=ty;v.path=v.path.slice(1);const p=v.path[0];if(p&&!pass(...p)&&(p[0]!=v.hx||p[1]!=v.hy)){if(v.st!='home')serve(v,true);v.gone=true}}else{v.x+=dx/d*s;v.y+=dy/d*s}
  }
  buyers=buyers.filter(v=>!v.gone);
}

/* traders: from the barn to the stalls, the load worth most first */
const packOf=w=>4+2*levelOf(w), nearTo=(c,i)=>{const R=reach(c.home);return Math.abs(KX(i)-c.hx)<=R&&Math.abs(KY(i)-c.hy)<=R};
function dealFor(c){
  let best=null,top=0;const sale=forSale(),taken=crew.filter(o=>o!==c&&o.deal).map(o=>o.deal.i+o.deal.k);
  for(const i of D.spots.stall||[]){
    const t=S.tiles.get(i);if(!nearTo(c,i)||c.bad[i]>T||EV.has(t))continue;
    for(const k in sale){
      const n=Math.min(packOf(c.w),sale[k],roomOn(t,k));if(n<1||taken.includes(i+k))continue;
      const v=n*price(k)*(t.s?.some(b=>b.k==k)?.6:1)*(n<3?.5:1);if(v>top){top=v;best={i,k,n}}
    }
  }
  return best;
}
function trade(c,n){ /* what a trader does next; true when there was something */
  if(!n){const b=nearest(c,'barn'),d=b!=null?dealFor(c):null;if(!d)return false;c.deal=d;go(c,b,'fetch');return true}
  const k=Object.keys(c.w.c)[0],ok=i=>{const t=S.tiles.get(i);return t?.k=='stall'&&nearTo(c,i)&&!(c.bad[i]>T)&&!EV.has(t)&&roomOn(t,k)>0},i=c.deal&&ok(c.deal.i)?c.deal.i:(D.spots.stall||[]).find(ok);
  if(i!=null)go(c,i,'work');else{c.deal=null;drop(c)}return true;
}
function takeLoad(c){const d=c.deal,n=d?Math.min(d.n,forSale()[d.k]||0):0;if(n>0){add(d.k,-n);if(aside[d.k])aside[d.k]=Math.max(0,aside[d.k]-n);c.w.c={[d.k]:n}}else c.deal=null}
function awayMarket(dt){ /* customers kept coming, at half the pace; where there are traders, from the barn too */
  const l=(D.spots.stall||[]).map(i=>S.tiles.get(i));if(!l.length)return 0;let left=Math.floor(flow()*dt/60),m=0;
  for(const t of l){for(const b of t.s||[]){const n=Math.min(left,b.n);left-=n;b.n-=n;m+=n*stallPrice(b.k,t);if(n)gain(t,n)}if(t.s)t.s=t.s.filter(b=>b.n>0)}
  if(D.own.has('trader')){const sale=forSale();for(const k of Object.keys(sale).sort((a,b)=>price(b)-price(a))){const n=Math.min(left,sale[k]);if(n>0){left-=n;add(k,-n);m+=n*Math.round(price(k)*1.25)}}}
  return m;
}

/* ---------- the boat ----------
   Every now and then a barge from another town ties up at the main island and buys in bulk. It pays for each
   piece as it goes aboard, gives something on top when it is full, and nobody minds if it leaves half empty.
   S.boat: n counts them, at/until/off are times on the town's clock, want/got/pay go by kind of good. */
const PORT={x:.35,y:22.9}, SAIL=16, STAY=DAY*2;
const TOWNS=[['เมืองท่าทอง','#f6bd4b'],['เมืองคลองใส','#4d9fb5'],['เมืองนาเกลือ','#fff6e3'],['เมืองเขาเขียว','#5aa657'],['เมืองบางบัว','#e98bab'],['เมืองอ่าวแก้ว','#8a6ab8']];
const boatOpen=()=>S.tier>0&&D.store>0;
const docked=()=>!!S.boat?.want&&!S.boat.off&&S.clock>=S.boat.at+SAIL;
const boatNeed=k=>docked()?Math.max(0,(S.boat.want[k]||0)-(S.boat.got[k]||0)):0;
const townOf=b=>TOWNS[(b.n+S.seed)%TOWNS.length];
/* first something the town already grows, then something it makes, then anything. As much as can be ready while the boat waits */
function cargo(){
  const{raw,made}=makes(),n=S.tier>3?3:2,want={},pay={},most=D.store*.55/n,grown={};for(const i of D.spots.soil||[]){const c=S.tiles.get(i).c;grown[c]=(grown[c]||0)+1}
  const crops=raw.filter(k=>CROPS[k].sell>10),known=crops.filter(k=>grown[k]>3),goods=made.filter(k=>k!='wood').slice(-8);
  for(let i=0;i<n;i++){
    const good=i==1&&goods.length>0,from=good?goods:!i&&known.length?known:crops.slice(-7),k=from[Math.random()*from.length|0];if(!k||want[k])continue;
    want[k]=Math.max(2,Math.round(Math.min(most,good?(.6+Math.random()*.4)*Math.min(24,STAY*.7/makeTime(k)):Math.min(80,14+S.tier*4+Math.random()*8)*Math.max(.35,Math.min(1,160/CROPS[k].s)))));pay[k]=Math.ceil(worth(k)*1.8);
  }
  return{want,pay,got:{},paid:0};
}
/* seconds the town takes to make one, with every kitchen or animal that can */
function makeTime(k){
  for(const a in ANIMAL)if(ANIMAL[a][0]==k)return ANIMAL[a][1]/(D.num[a]||1);
  for(const f in FACT){const a=recipe(f,k);if(a)return a[2]/(D.num[f]||1)}return 60;
}
function harbour(){
  const b=S.boat,now=S.clock;
  if(!b){if(boatOpen())S.boat={n:0,at:now+25};return}
  if(!b.want){if(now>=b.at&&boatOpen()){const c=cargo();if(!Object.keys(c.want).length){b.at=now+60;return}Object.assign(b,c,{at:now,until:now+SAIL+STAY})}return}
  if(!b.told&&docked()){b.told=1;fx('bite');toast('เรือจาก'+townOf(b)[0]+'มาถึงแล้ว จอดที่ท่าเรือเกาะหลัก',4500)}
  if(!b.off&&now>b.until&&P?.kind!='boat')b.off=now;
  if(b.off&&now>b.off+SAIL)S.boat={n:b.n+1,at:now+DAY*.4};
}
function board(k,most=1e9){ /* as many as there are and as it still wants */
  const b=S.boat,n=Math.min(S.inv[k]||0,boatNeed(k),most);if(n<1)return 0;const m=n*b.pay[k];add(k,-n);b.got[k]=(b.got[k]||0)+n;earn(m);b.paid+=m;return n;
}
function boatDone(){
  const b=S.boat;if(!docked()||Object.keys(b.want).some(boatNeed))return false;
  const gift=Math.round(b.paid*.25);earn(gift);S.sent++;b.off=S.clock+3;fx('tada');
  toast('เต็มลำแล้ว '+townOf(b)[0]+'ให้เพิ่มอีก '+money(gift),5000);for(let i=0;i<4;i++)burst(PORT.x-.5,PORT.y-1.5,['#ffe08a','#fff6e3','#f08aa5','#8ad3da'][i],10);return true;
}
/* how far down the channel it is right now: 0 at the pier, 1 out of sight. Null when there is none */
function boatAt(){
  const b=S.boat;if(!b?.want)return null;const c=S.clock;
  if(b.off&&c>b.off){const f=(c-b.off)/SAIL;return f<1?f**2:null}
  const f=(c-b.at)/SAIL;return f<0?null:f<1?(1-f)**2:0;
}
function toPort(){fly={x:-690,y:(PORT.x+PORT.y)*16-14,z:Math.max(cam.z,Math.min(1.35,W/420))}}
function boatHit(sx,sy){if(!docked()||cam.z<.2)return false;const[x,y]=toScreen(PORT.x,PORT.y,-4),z=cam.z;return Math.hypot((sx-x)/Math.max(30,66*z),(sy-y)/Math.max(24,42*z))<1}
