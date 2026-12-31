/* derived numbers */
let D={};
const DIR=[[1,0],[-1,0],[0,1],[0,-1]];
function derive(){
  const own=new Set,num={},spots={},wet=new Map,homes=[],ready=[],seen4=new Set,road=(x,y)=>DIR.some(([a,c])=>at(x+a,y+c)?.k=='road');let store=0,cap=0,joy=0,inc=0,dear=0,wit=0,linked=0;
  for(const[i,t]of S.tiles){
    (spots[t.k]??=[]).push(i);const b=ALL[t.k];if(!b)continue;const x=KX(i),y=KY(i),p=PERK[t.k]||b;
    own.add(t.k);num[t.k]=(num[t.k]||0)+1;joy+=p===b?b.joy||0:perk(t,'joy');inc+=p===b?b.inc||0:perk(t,'inc');
    if(p.store)store+=perk(t,'store');if(p.dear)dear+=perk(t,'dear');if(p.wit)wit+=perk(t,'wit');
    if(p.far){const r=perk(t,'far'),w=perk(t,'wet');for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const j=K(x+a,y+c);wet.set(j,Math.max(w,wet.get(j)||0))}}
    if(b.cap)homes.push(i);
  }
  join4(spots);
  for(const i of homes){const t=S.tiles.get(i),q=blockOf(t);if(!q){cap+=capOf(t);if(road(KX(i),KY(i)))linked++}else if(!seen4.has(q)){seen4.add(q);cap+=capOf(t);if(SQUARE.some(d=>road(KX(q.i+d),KY(q.i+d))))linked+=4}}
  for(const k in EVO)for(const i of spots[k]||[]){const t=S.tiles.get(i),q=blockOf(t);if(!canEvo(q?unitOf(t).find(canEvo):t)||q&&seen4.has(q.t)||!readyIn(t)||unitOf(t).some(u=>QUEUED.has(u)))continue;if(q)seen4.add(q.t);ready.push(t)}
  if(dear>.5)dear=.5+.5*(dear-.5)/(.5+dear); /* more and more shops still help, each a little less */
  const happy0=Math.round(50+Math.min(35,35*joy/(S.pop*1.2+14))+(homes.length?15*linked/homes.length:0)+(fest()?10:0));
  const happy=Math.min(100,happy0);
  D={own,num,spots,wet,homes,store:Math.round(store),cap,inc,happy,price:1+dear,wit:Math.min(1,wit),ready,income:Math.round(S.pop*.4*happy/100+inc)};
  BUILD.hall.h=hallH(S.tier+1);
}
const secsOf=(x,y,t)=>CROPS[t.c].s/(D.wet?.get(K(x,y))||1);
const leftOf=(x,y,t)=>Math.max(0,secsOf(x,y,t)-(Date.now()-t.t)/1000);
const growth=(x,y,t)=>t?.t?Math.max(0,1-leftOf(x,y,t)/secsOf(x,y,t)):0;
const ripe=(x,y)=>{const t=at(x,y);return !!t&&t.k=='soil'&&!!t.t&&growth(x,y,t)>=1};

/* ---------- simulation ---------- */
/* money the town makes by itself or by selling. What a level earned sets the price of the next one */
const earn=n=>{S.money+=n;S.lvl.e+=n};
const spend=n=>{S.money-=n;S.lvl.e-=n}; /* seeds */
function unlocks(p){return Object.values({...CROPS,...BUILD,...DECOR}).filter(o=>o.pop==p&&p>0)}
function grow(n){
  for(;n>0&&S.pop<D.cap;n--){S.pop++;const u=unlocks(S.pop);if(u.length){toast('ปลดล็อก '+u.map(o=>o.n).join(' และ '));tray()}}
}
let lastSim=Date.now(),lastSea=-1,paused=false;
function sim(){
  const now=Date.now(),dt=(now-lastSim)/1000;lastSim=now;if(paused)return;derive();sayReady();
  if(dt>60)return away(dt);
  if(P?.kind!='krathong'||!$('panel').open)S.clock+=dt*(fest()=='krathong'&&lit?.35:1); /* the festival night lingers */
  S.tax+=dt;S.move+=dt;S.lvl.s+=dt;
  if(raining())for(const t of S.tiles.values())if(t.t)t.t-=dt*500; /* rain: half as fast again */
  if(season()!=lastSea){if(lastSea>=0)toast('เข้าสู่ฤดู'+SEAS[season()].n+' ปลูก'+Object.values(CROPS).find(c=>c.sea==season()).n+'ได้แล้ว',4500);lastSea=season();tray()}
  const f=fest(),key=f&&f+Math.floor(S.clock/DAY);
  if(f&&S.fest!=key&&!drag&&!document.querySelector('dialog[open]')){S.fest=key;S.money+=200*(S.tier+1);save();show('fest',f);fx('tada')}
  if(S.pop>D.cap)S.pop=D.cap;
  if(S.pop<D.cap){if(S.move>8-D.happy/20){S.move=0;grow(1+Math.floor(S.tier/5))}}else S.move=0;
  syncCrew();if(document.hidden)for(let i=dt;i>0;i-=.25)stepCrew(Math.min(.25,i));
  if((xpT+=dt)>5){xpT=0;standing(1)}
  if(S.tax>=10){S.tax=0;if(D.income){earn(D.income);coinAt('ภาษี +'+D.income.toLocaleString('th-TH'))}}
  market(dt);harbour();fillOrders();promote();setGoal();hud();render();
}
function away(dt){
  derive();const m=Math.round(Math.min(dt,7200)/10*D.income*.5);shut=true;toldAt=Date.now();if(!S.was)standing(Math.floor(Math.min(dt,7200)/20));delete S.was;
  S.money+=m;grow(Math.floor(dt/5));
  const crewPay=awayWork(Math.min(dt,7200)),stallPay=awayMarket(Math.min(dt,7200));S.money+=crewPay+stallPay;shut=false;
  if(m+crewPay+stallPay)toast('ระหว่างที่ไม่อยู่ ได้ภาษี '+money(m)+(crewPay?' คนงานหาเงินได้ '+money(crewPay):'')+(stallPay?' แผงตลาดขายได้ '+money(stallPay):'')+(dished?' แม่ครัวทำของได้ '+dished+' ชิ้น':''),5500);
  hud();save();
}
function coinAt(txt){
  const hs=D.homes.filter(i=>seen(KX(i),KY(i)));
  if(hs.length&&cam.z>FAR){const i=hs[Math.random()*hs.length|0];pop(KX(i),KY(i),txt,56)}
}

/* ---------- levels without end ----------
   The first five come by themselves, as before. After that the town hall asks for money and goods. */
const hallAt=()=>D.spots.hall?.[0];
const tidy=n=>{const p=10**Math.max(0,Math.floor(Math.log10(Math.max(1,n)))-1);return Math.round(n/p)*p};
/* kinds the town can always make, whatever the season */
function makes(){
  const raw=Object.keys(CROPS).filter(k=>open(CROPS[k])&&CROPS[k].sea==null),from=[...raw],made=[];
  for(const a in ANIMAL)if(D.own.has(a)){from.push(ANIMAL[a][0]);made.push(ANIMAL[a][0])}
  for(const f in FACT)if(D.own.has(f))for(const a of FACT[f])if(canMake(a)&&Object.keys(a[1]).every(k=>from.includes(k)))made.push(a[0]);
  return{raw,made};
}
function askFor(){ /* goods for the next level: at most one thing that is cooked or gathered, the rest from the fields (fewer of what grows slowly), and never more than half the barn */
  if(!D.store)return{};
  const{raw,made}=makes(),k=S.tier-4,n=k>2?3:2,want={},goods=made.slice(-8),crops=[...raw.filter(c=>!CROPS[c].isle).slice(-4),...raw.filter(c=>CROPS[c].isle)];
  for(let i=0;i<n;i++){
    const good=!i&&goods.length>0&&Math.random()<.7,from=good?goods:crops,c=from.splice(Math.random()*from.length|0,1)[0];if(!c)break;
    want[c]=Math.max(1,Math.round(Math.min(D.store*.5/n,good?Math.min(10,3+k*.4):Math.min(40,8+k*1.6)*Math.max(.45,Math.min(1,200/CROPS[c].s)))));
  }
  return want;
}
function plotsPay(){let v=0;for(const i of D.spots.soil||[]){const c=CROPS[S.tiles.get(i).c];v+=(c.sell-c.cost)/(c.s+25)*60}return v*.7}
/* the price is worked out once, from what the last level earned, and then stays the same */
function setGoal(){
  if(S.tier<4||S.goal?.lv==S.tier)return;
  const l=S.lvl,k=S.tier-4,rate=Math.max(2000,l.s>240?l.e/(l.s/60):l.r||D.income*6+plotsPay());
  S.goal={lv:S.tier,pay:tidy(Math.min(30*rate,Math.max(15*rate,2400*(60+35*k)*(1+.01*k)))),want:askFor()};S.lvl={e:0,s:0,r:Math.round(rate)};
}
const canRise=()=>S.goal?.lv==S.tier&&S.money>=S.goal.pay&&has(S.goal.want);
function levelUp(){
  if(!canRise()||hallAt()==null)return;
  S.money-=S.goal.pay;take(S.goal.want);S.tier++;derive();setGoal();risen();
}
function risen(){ /* the hall grows a floor in front of the player, then the news opens */
  const i=hallAt();for(const o of ISL)o.old=true;extent();tray();done();fx('tada');
  if(i==null)return show('tier');
  const x=KX(i),y=KY(i),t=S.tiles.get(i);$('panel').close();fly={x:(x-y)*32,y:(x+y+1)*16-BUILD.hall.h*.45,z:Math.max(cam.z,Math.min(1.7,W/420))};
  BORN.set(t,performance.now()+500);setTimeout(()=>{for(let j=0;j<5;j++)burst(x,y,['#ffe08a','#fff6e3','#f08aa5','#8ad3da','#e2654a'][j],12)},still?0:550);
  setTimeout(()=>{if(!document.querySelector('dialog[open]'))show('tier')},still?300:2300);
}

/* ---------- new islands ----------
   One for each level from the third on. Three to choose from; they stay the same until one is taken. */
const due=()=>Math.max(0,S.tier-1)-S.isles.length;
const KINDS=Object.keys(TYPE).filter(k=>TYPE[k].crop), countOf=k=>S.isles.filter(q=>q.k==k).length;
function offers(){
  if(due()<1)return null;if(S.offer?.n==S.isles.length)return S.offer.c;
  const r=rnd(S.seed+S.isles.length*977),kinds=KINDS.map(k=>[countOf(k)+r()*.9,k]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(a=>a[1]);
  const full=new Set(ISL.map(o=>o.cx+','+o.cy)),near=new Map;
  for(const o of ISL)if(ours(o))for(const[a,b]of DIR){const cx=o.cx+a,cy=o.cy+b,id=cx+','+cy;if(!full.has(id)&&!near.has(id))near.set(id,[cx*cx+cy*cy+r()*1.4,cx,cy])}
  const at=[...near.values()].sort((a,b)=>a[0]-b[0]);
  S.offer={n:S.isles.length,c:kinds.map((k,i)=>({k,cx:at[i%at.length][1],cy:at[i%at.length][2],s:r()*1e9|0}))};return S.offer.c;
}
const RISE=new Map; /* islands coming up out of the sea right now */
function settle(i){
  const q=offers()?.[i];if(!q)return;const y=TYPE[q.k],had=countOf(q.k),t0=performance.now();
  S.isles.push({k:q.k,cx:q.cx,cy:q.cy,s:q.s,n:y.pre[had%y.pre.length]+(had>=y.pre.length?' '+(1+Math.floor(had/y.pre.length)):'')});
  delete S.offer;chart();const o=ISL.at(-1),wait=still?0:900;if(!still)RISE.set(o.rec,t0+wait);furnish(o,t0+wait);
  $('panel').close();setTool('hand');fly={x:(o.mx-o.my)*32,y:(o.mx+o.my)*16-20,z:Math.min(1.15,Math.max(.62,W/900))};derive();tray();done();
  setTimeout(()=>fx('rise'),wait);setTimeout(()=>{fx('tada');toast(o.rec.n+'เป็นของเราแล้ว ปลูก'+CROPS[y.crop].n+'ได้ที่เกาะนี้',5500)},wait+(still?0:3400));
}
/* what a new island starts with: a road from its bridges, scenery, and four ripe plots of its own crop */
function plan(o){
  const r=rnd(o.rec.s+5),mx=o.x0+6,my=o.y0+6,y=TYPE[o.type],out=new Map,lay=(a,b,t)=>{const i=K(a,b);if(!o.solid(a,b)||markOn(o,a,b)||out.has(i))return false;out.set(i,t);return true};
  for(const[a,b]of DIR)if(ISL.some(p=>p.cx==o.cx+a&&p.cy==o.cy+b&&ours(p)))for(let i=1;i<7;i++)lay(mx+a*i,my+b*i,{k:'road'});
  lay(mx,my,{k:'road'});
  for(const[a,b]of[[1,1],[2,1],[1,2],[2,2]])lay(mx+a,my+b,{k:'soil',c:y.crop,t:Date.now()-CROPS[y.crop].s*1000});
  for(const k in y.grow)for(let n=y.grow[k],go=0;n>0&&go<90;go++)if(lay(o.x0+(r()*12|0),o.y0+(r()*12|0),{k,free:1}))n--;
  return out;
}
function furnish(o,t0){for(const[i,t]of plan(o)){S.tiles.set(i,t);BORN.set(t,t0+2100+hash(i,3)*1100)}o.old=true}

/* ---------- workers ----------
   Each job house keeps its workers in t.w as {n: name, xp, c: what they carry}. Where they stand is not saved. */
let crew=[],xpT=0;
const load1=w=>Object.values(w.c).reduce((a,b)=>a+b,0);
function syncCrew(){
  crew=crew.filter(c=>S.tiles.get(c.i)===c.home);const out=new Set(crew.map(c=>c.w));let used;
  for(const[i,t]of S.tiles){
    if(!JOB[t.k])continue;t.w??=[];
    while(t.w.length<crewOf(t)&&!EV.has(t)){
      if(!used){used=new Set;for(const o of S.tiles.values())for(const w of o.w||[])used.add(w.n)}
      const free=NICK.filter(n=>!used.has(n)),from=free.length?free:NICK,n=from[Math.random()*from.length|0];used.add(n);t.w.push({n,xp:0,c:{}});
    }
    t.w.forEach((w,j)=>{if(out.has(w)||j>=crewOf(t))return;const hx=KX(i),hy=KY(i),d=DIR.map(([a,b])=>[hx+a,hy+b]).find(p=>pass(...p))||[hx,hy];crew.push({home:t,w,i,hx,hy,x:d[0],y:d[1],lane:(j%3-1)*.22,st:'idle',wait:.5+j*.6,path:[],bad:{}})});
  }
}
const pass=(x,y)=>{if(bridge(x,y))return true;if(!land(x,y))return false;const t=at(x,y);return !t||t.k=='road'||t.k=='soil'||t.k=='flower'||t.k=='tulip'};
/* breadth-first inside a square of 80 around the walker; ends on the tile, or beside it for things that stand in the way */
const RW=80,stampAt=new Int32Array(RW*RW),cameBy=new Int16Array(RW*RW),queue=new Int16Array(RW*RW);let trip=0;
function route(sx,sy,gx,gy,on){
  sx=Math.round(sx);sy=Math.round(sy);const h=RW/2,ox=sx-h,oy=sy-h,there=(x,y)=>on?x==gx&&y==gy:Math.abs(x-gx)+Math.abs(y-gy)==1;
  if(Math.abs(gx-sx)>h-2||Math.abs(gy-sy)>h-2)return null;if(there(sx,sy))return[];
  let a=0,b=1;const first=h*RW+h;trip++;queue[0]=first;stampAt[first]=trip;cameBy[first]=-1;
  while(a<b){const c=queue[a++],x=c%RW,y=c/RW|0;
    for(const[i,j]of DIR){const u=x+i,v=y+j,k=v*RW+u;if(u<0||v<0||u>=RW||v>=RW||stampAt[k]==trip||!pass(u+ox,v+oy))continue;stampAt[k]=trip;cameBy[k]=c;
      if(there(u+ox,v+oy)){const out=[];for(let q=k;q!=-1;q=cameBy[q])out.push([q%RW+ox,(q/RW|0)+oy]);return out.reverse().slice(1)}queue[b++]=k}}
  return null;
}
const nearest=(c,k)=>{let best=null,bd=36;for(const i of D.spots[k]||[]){const d=Math.abs(KX(i)-c.x)+Math.abs(KY(i)-c.y);if(d<bd&&!(c.bad[i]>T)){bd=d;best=i}}return best};
function sowFor(t,last,x,y){ /* what a farmer plants next */
  const okc=k=>k&&CROPS[k]&&(open(CROPS[k])||S.seen?.[k])&&inSea(CROPS[k])&&canGrow(k,x,y)&&S.money>=CROPS[k].cost;if(okc(t.crop))return t.crop;
  const k=plannedAt(x,y,okc);return okc(k)?k:okc(last)?last:okc('carrot')?'carrot':'bung';
}
function findWork(c){
  const j=c.home.k,R=reach(c.home),taken=new Set;let best=null,bd=1e9;
  if(j=='trader'||j=='wright'&&!c.w.c.wood)return null;for(const o of crew)if(o!==c&&o.job!=null&&o.home.k==j)taken.add(o.job);
  for(let y=c.hy-R;y<=c.hy+R;y++)for(let x=c.hx-R;x<=c.hx+R;x++){
    const d=Math.abs(x-c.x)+Math.abs(y-c.y);if(d>=bd)continue;const i=K(x,y);if(c.bad[i]>T||j!='fisher'&&taken.has(i))continue;const t=at(x,y);
    if(j=='farmer'?t?.k=='soil'&&(!t.t||ripe(x,y)):j=='lumber'?t?.k=='grove'&&ageOf(t)>=1||!t&&wildTree(x,y)&&wildAge(x,y)>=1
      :j=='herder'?readyA(t)>0:j=='fisher'?t?.k=='fishing':EVO[t?.k]&&!canEvo(t)&&!EV.has(t)&&t!==c.home){const e=j=='wright'&&formOf(t)>1?d+1e3:d;if(e<bd){best=i;bd=e}} /* carpenters see to what still changes first, then to stars */
  }
  return best;
}
function go(c,i,st,on){
  let p=route(c.x,c.y,KX(i),KY(i),on);
  if(!p&&Math.abs(c.x-c.hx)+Math.abs(c.y-c.hy)<1.5){const q=route(c.hx,c.hy,KX(i),KY(i),on);if(q)p=[[c.hx,c.hy],...q]} /* shut in on this side: through the house and out by another door */
  if(!p){c.bad[i]=T+15;c.job=null;c.wait=.6;return false}
  c.path=p;c.st=st;c.job=st=='work'?i:null;c.to=i;return true;
}
function think(c){
  const full=2+Math.ceil(levelOf(c.w)/2),n=load1(c.w),j=c.home.k;
  if(j=='trader'){if(trade(c,n))return}
  else if(j=='cook'){if(cookNext(c,n))return}
  else if(j=='chief'){if(inspect(c))return}
  else if(j=='wright'){
    if(!n){const b=nearest(c,'barn');if(b!=null&&(S.inv.wood||0)>=2)return go(c,b,'fetch');}
    else{const w=findWork(c);if(w!=null)return go(c,w,'work')}
  }else{
    const w=n<full?findWork(c):null;if(w!=null)return go(c,w,'work',j=='farmer');
    if(n)return drop(c);
  }
  c.wait=1.5+Math.random()*2; /* nothing to do: stay near home */
  if(Math.abs(c.x-c.hx)+Math.abs(c.y-c.hy)>2&&!go(c,c.i,'home')&&(c.lost=(c.lost||0)+1)>3){c.lost=0;c.bad={};c.x=c.hx;c.y=c.hy} /* walled in somewhere: be at home again after a while */
}
const drop=c=>{const b=nearest(c,'barn');return go(c,b??c.i,'drop')||go(c,c.i,'drop')};
const WORKT={farmer:1.6,lumber:4,wright:5,fisher:8,herder:2,trader:1.8,cook:3,chief:2.4};
function stepCrew(dt){
  for(const c of crew){
    if(c.wait>0){c.wait-=dt;continue}
    if(c.path.length){
      const[tx,ty]=c.path[0],dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy),v=(.95+levelOf(c.w)*.07)*zeal(c.home)*(at(Math.round(c.x),Math.round(c.y))?.k=='road'?1.35:1)*dt;
      c.dir=dx-dy>=0?1:-1;if(d<=v){c.x=tx;c.y=ty;c.path.shift();if(c.path[0]&&!pass(...c.path[0])){c.path=[];c.st='idle';c.job=null}}else{c.x+=dx/d*v;c.y+=dy/d*v}
      continue;
    }
    if(c.st=='idle')think(c);
    else if(c.st=='work'){c.dir=(KX(c.to)-c.x)-(KY(c.to)-c.y)>=0?1:-1;c.busy=(c.busy||0)+dt;if(c.busy>WORKT[c.home.k]/(1+levelOf(c.w)*.09)/zeal(c.home)){c.busy=0;finish(c);c.st='idle';c.job=null}}
    else if(c.st=='fetch'){if(c.home.k=='trader')takeLoad(c);else if(c.home.k=='cook')takeFood(c);else if((S.inv.wood||0)>=2){add('wood',-2);c.w.c={wood:2}}c.st='idle'}
    else if(c.st=='drop'){deposit(c);c.st='idle';c.wait=.4}
    else c.st='idle';
  }
}
function finish(c){
  const i=c.to,x=KX(i),y=KY(i),t=S.tiles.get(i),w=c.w,j=c.home.k,hold=(k,n=1)=>{w.c[k]=(w.c[k]||0)+n;log(k)};
  if(j=='farmer'){
    if(t?.k!='soil'||t.t&&!ripe(x,y))return;
    if(t.t){hold(t.c);burst(x,y,CROPS[t.c].c,5)}
    const k=sowFor(c.home,t.c,x,y);spend(CROPS[k].cost);put(x,y,{k:'soil',c:k,t:Date.now()});
  }else if(j=='lumber'){
    if(t?.k=='grove'){if(ageOf(t)<1)return;t.g=Date.now()}else if(!t&&wildTree(x,y)&&wildAge(x,y)>=1)S.cut[i]=Date.now();else return;
    hold('wood',1+formOf(c.home));burst(x,y,'#66a552',9);burst(x,y,'#a8714b',5);
  }else if(j=='herder'){
    const n=readyA(t);if(!n)return;t.a=Date.now();hold(ANIMAL[t.k][0],n);gain(t,n);
  }else if(j=='fisher'){
    if(t?.k!='fishing')return;hold(bite(),1+lucky(t,'luck'));gain(t,1);burst(x,y,'#c8f0f6',7);
  }else if(j=='trader'){
    const k=Object.keys(w.c)[0],n=k&&t?.k=='stall'?layOut(t,k,w.c[k]):0;c.deal=null;if(!n)return;
    w.c[k]-=n;if(w.c[k]<1)delete w.c[k];pop(x,y,nameOf(k)+' +'+n,46);burst(x,y,(CROPS[k]||GOODS[k]||FISH[k]).c,5);
  }else if(j=='cook'){if(!cooked(c,t,x,y,hold))return;
  }else if(j=='chief'){if(!errand(c,t,x,y))return;
  }else{
    if(!t||!EVO[t.k]||canEvo(t))return;w.c={};const n=6+levelOf(w);pop(x,y,'EXP +'+n,50);burst(x,y,'#f6bd4b',8);gain(t,n);
  }
  learn(w,j=='farmer'?.5:1,j,c.x,c.y);gain(c.home,1);
}
function learn(w,n,j,x,y){
  const a=levelOf(w),b=stageOf(w);w.xp+=n*(1+(D.wit||0));if(levelOf(w)<=a)return;
  pop(x,y,w.n+' Lv '+levelOf(w),30);burst(x,y,'#ffe08a',10);if(stageOf(w)>b){toast(w.n+' เลื่อนขั้นเป็น'+STAGE[stageOf(w)]+JOB[j]+'แล้ว',4000);fx('tada')}
}
function deposit(c){
  let got=0,put1=0;const t=S.tiles.get(c.to);
  for(const k in c.w.c){
    const had=put1;for(let n=c.w.c[k];n>0;n--){if((S.keep||k=='wood'||c.home.k=='trader'||c.home.k=='cook')&&held()<D.store){add(k,1);put1++}else got+=price(k)}
    if(put1>had&&c.home.k!='trader')putAside(k,put1-had);
  }
  if(t?.k=='barn')gain(t,put1);if(got)earn(got);c.w.c={};
  if(got+put1)pop(KX(c.to),KY(c.to),got?'+'+got:'เข้ายุ้ง +'+put1,46);
}
let dished=0; /* what the cooks finished meanwhile */
function awayWork(dt){ /* a modest estimate for the time the town was closed */
  let m=0;dished=0;const stoves=new Set,near=(i,q,R)=>Math.abs(KX(q)-KX(i))<=R&&Math.abs(KY(q)-KY(i))<=R;
  for(const[i,t]of S.tiles){
    if(!t.w)continue;const R=reach(t),men=t.w.slice(0,crewOf(t)),grew=(k,n)=>{for(const q of D.spots[k]||[])if(near(i,q,R)&&!stoves.has(q)){stoves.add(q);gain(S.tiles.get(q),Math.floor(n))}};let jobs=men.length*Math.floor(dt/18);
    if(t.k=='farmer'){let plots=0,v=0,sec=0;for(const q of D.spots.soil||[])if(near(i,q,R)){const c=CROPS[S.tiles.get(q).c];plots++;v+=c.sell-c.cost;sec+=c.s}if(plots){jobs=Math.min(jobs,Math.floor(plots*dt/(sec/plots+15)));m+=jobs*v/plots*.5}else jobs=0}
    else if(t.k=='lumber'){const n=Math.min(jobs,Math.max(0,D.store-held()));if(n>0)add('wood',Math.min(40,n))}
    else if(t.k=='fisher'&&D.own.has('fishing')){m+=jobs*8;grew('fishing',jobs/4)}else if(t.k=='herder'&&(D.own.has('coop')||D.own.has('cow'))){m+=jobs*9;for(const k in ANIMAL)grew(k,dt/ANIMAL[k][1]/2)}else if(t.k=='trader'&&D.own.has('stall')&&D.store)jobs=Math.floor(jobs/3);else if(t.k=='cook'&&D.store)dished+=jobs=awayCook(i,t,dt,stoves);else jobs=0;
    for(const w of men)w.xp+=Math.floor(jobs/men.length/4);gain(t,Math.floor(jobs/4));
  }
  return Math.round(m);
}
