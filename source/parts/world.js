/* ---------- the map ----------
   Tiles are kept in a Map by position, so the world can grow in every direction.
   Islands sit on a grid of slots: the main one is 0,0 and the east one is 1,0. */
let S;
const at=(x,y)=>S.tiles.get(K(x,y));
const put=(x,y,v)=>{const i=K(x,y),o=GROUND.get(i);if(o)o.old=true;v?S.tiles.set(i,v):S.tiles.delete(i)}; /* old: gather that island again before drawing it */
const whereIs=t=>{for(const[i,o]of S.tiles)if(o===t)return[KX(i),KY(i)];return[0,0]};
const B={cost:3000,tier:2}; /* the east island */
const slotAt=c=>c==0?4:c>0?23+15*(c-1):15*c;
let ISL=[],GROUND=new Map,BRIDGE=new Set,SPANS=[],OWN=new Set;
const land=(x,y)=>GROUND.has(K(x,y)), bridge=(x,y)=>BRIDGE.has(K(x,y));
const lo=()=>5-S.land, hi=()=>15+S.land;
const mine=(x,y)=>{const o=GROUND.get(K(x,y));return !!o&&(o===ISL[0]?x>=lo()&&y>=lo()&&x<hi()&&y<hi():o!==ISL[1]||!!S.isle)};
const typeAt=(x,y)=>GROUND.get(K(x,y))?.type;
const canGrow=(k,x,y)=>!CROPS[k].isle||typeAt(x,y)==CROPS[k].isle;
/* the way from a bridge to our land, across the part of the main island that is not bought yet */
const gate=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&(y==10&&bridge(x>10?N:-1,10)||x==10&&bridge(10,y>10?N:-1));
const hash=(x,y,s=0)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n)};
const rnd=s=>{let a=Math.imul(s|0,2654435761);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* which of the 12 by 12 squares are land. Corners and bays are cut by the seed; the middle cross stays, for the bridges */
function shape(seed){
  const r=rnd(seed),m=Array.from({length:12},()=>Array(12).fill(1)),any=a=>a[r()*a.length|0];
  const cut=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)m[y][x]=0};
  const size=[[0,0],[2,2],[3,2],[2,3],[4,2],[2,4],[3,3]],e=any(size),w=any(size),s=any(size);
  cut(12-e[0],0,12,e[1]);cut(0,12-w[1],w[0],12);cut(12-s[0],12-s[1],12,12);
  for(const[p,x,y,h]of[[.5,2,11,0],[.5,8,11,0],[.5,11,2,1],[.5,11,8,1]])if(r()<p){const n=2;h?cut(x,y,12,y+n):cut(x,y,x+n,12)}
  return m;
}
/* walk round the coast. Each corner keeps which way is out, so the line can be moved out to sea */
function outline(has,x0,y0,w,h){
  const from=new Map,faces=[],key=(x,y)=>x*100+y;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!has(x,y))continue;
    if(!has(x,y-1))from.set(key(x,y),[x+1,y,0,-1]);
    if(!has(x+1,y))from.set(key(x+1,y),[x+1,y+1,1,0]);
    if(!has(x,y+1))from.set(key(x+1,y+1),[x,y+1,0,1]);
    if(!has(x-1,y))from.set(key(x,y+1),[x,y,-1,0]);
  }
  const path=[],first=[...from.keys()][0];let k=first,last=null,n=0;
  do{const e=from.get(k),x=k/100|0,y=k%100;if(!last||last[2]!=e[2]||last[3]!=e[3])path.push([x+x0,y+y0,e[2]+(last?.[2]||0),e[3]+(last?.[3]||0),e[2],e[3]]);last=e;k=key(e[0],e[1])}while(k!=first&&++n<999);
  if(last[2]==path[0][4]&&last[3]==path[0][5])path.shift();else{path[0][2]+=last[2];path[0][3]+=last[3]}
  path.forEach((p,i)=>{const q=path[(i+1)%path.length];if(p[4]+p[5]>0)faces.push([p[0],p[1],q[0],q[1],p[4]])});
  faces.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  return{path,faces,loop:n+1==from.size};
}
function island(cx,cy,x0,y0,w,h,type,m,rec){
  const has=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(!m||!!m[y][x]),x1=x0+w,y1=y0+h,bx=(x0-y1)*32-70,by=(x0+y0)*16-34;
  return{cx,cy,x0,y0,x1,y1,type,rec,solid:(x,y)=>has(x-x0,y-y0),mark:type!='home',...outline(has,x0,y0,w,h),
    box:[bx,by,(x1-y0)*32+70-bx,(x1+y1)*16+76-by],mx:(x0+x1)/2,my:(y0+y1)/2};
}
const markOn=(o,x,y)=>o.mark&&x<o.x0+3&&y<o.y0+3; /* the landmark's corner cannot be built on */
const atlas=new Map;
const ours=o=>o!==ISL[1]||!!S.isle;
/* works out every island, which one each tile belongs to, and the bridges between neighbours */
function chart(){
  const made=(id,f)=>{let o=atlas.get(id);if(!o)atlas.set(id,o=f());return o};
  ISL=[made('home',()=>island(0,0,0,0,N,N,'home')),made('east',()=>island(1,0,23,4,12,12,'home'))];
  for(const q of S.isles)ISL.push(made([q.cx,q.cy,q.k,q.s].join(),()=>island(q.cx,q.cy,slotAt(q.cx),slotAt(q.cy),12,12,q.k,shape(q.s),q)));
  GROUND.clear();BRIDGE.clear();SPANS=[];OWN=new Set(S.isles.map(q=>q.k));for(const o of ISL)o.old=true;S.isles.forEach((q,i)=>ISL[i+2].rec=q);
  const spot=new Map;
  for(const o of ISL){if(ours(o))spot.set(o.cx+','+o.cy,o);for(let y=o.y0;y<o.y1;y++)for(let x=o.x0;x<o.x1;x++)if(o.solid(x,y)&&!markOn(o,x,y))GROUND.set(K(x,y),o)}
  for(const o of spot.values())for(const down of[0,1]){
    const p=spot.get(down?o.cx+','+(o.cy+1):(o.cx+1)+','+o.cy);if(!p)continue;
    const v=slotAt(down?o.cx:o.cy)+6,a=down?o.y1:o.x1,b=down?p.y0:p.x0;
    for(let i=a;i<b;i++)BRIDGE.add(down?K(v,i):K(i,v));SPANS.push({down,v,a,n:b-a,o,to:p});
  }
  extent();
}

function fresh(){
  S={v:VER,money:120,pop:4,clock:14,land:0,tax:0,move:0,last:Date.now(),tiles:new Map,unsent:0};extras();chart();
  const now=Date.now();
  for(let i=5;i<15;i++)put(i,10,{k:'road'});
  for(let i=5;i<10;i++)put(10,i,{k:'road'});
  put(9,9,{k:'house'});put(11,9,{k:'house'});put(8,11,{k:'well'});
  put(12,11,{k:'flower'});put(13,11,{k:'bench'});put(14,9,{k:'tree'});put(5,5,{k:'tree'});put(6,5,{k:'tree'});
  put(14,14,{k:'tree'});put(9,5,{k:'tree'});put(11,8,{k:'flower'});put(8,9,{k:'flower'});
  for(let x=8;x<11;x++)for(let y=12;y<14;y++)put(x,y,{k:'soil',c:y==12?'carrot':'bung',t:now-(y==12?60:60)*1000});
  for(let y=12;y<14;y++)put(11,y,{k:'soil',c:'carrot',t:now-8000});
}
function extras(){S.inv??={};S.tier??=0;S.sent??=0;S.orders??=[];S.isle??=0;S.keep??=true;S.claim??={};S.cut??={};S.fest??='';S.snd??={m:1,s:1};S.book??=Object.fromEntries(Object.keys(S.inv).map(k=>[k,1]));
  S.isles??=[];S.seed??=Math.random()*1e9|0;S.lvl??={e:0,s:0};S.rev??=0;S.unsent??=+(S.clock>30);S.hold??=5;S.plan??={};S.duty??={}}
function log(k){if(!S.book[k])toast('ลงสมุดสะสม: '+(CROPS[k]||GOODS[k]||FISH[k]).n);S.book[k]=(S.book[k]||0)+1}
/* a town as plain data, and back again from any version it was ever saved in. Anything unknown is dropped */
const pack=()=>({...S,v:VER,was:undefined,tiles:Object.fromEntries(S.tiles)});
const word=(v,d='')=>typeof v=='string'?v.replace(/[<>&"'`]/g,'').slice(0,40):d;
const num=(v,d=0)=>Number.isFinite(+v)&&v!==null&&v!==''?+v:d;
const known1=k=>!!(CROPS[k]||GOODS[k]||FISH[k]);
const counts=o=>{const r={};for(const k in o||{})if(known1(k)&&num(o[k])>0)r[k]=Math.floor(num(o[k]));return r};
const past=v=>Math.min(num(v),Date.now()); /* another device's clock may run ahead */
function tileOf(t){
  if(!t||typeof t!='object'||!(t.k=='soil'||ALL[t.k]))return null;const r={k:t.k};
  if(t.k=='soil'){r.c=CROPS[t.c]?t.c:'carrot';r.t=past(t.t);return r}
  for(const k of['r','f','xp','g','a','free'])if(t[k]!=null&&Number.isFinite(+t[k]))r[k]=+t[k];
  for(const k of['g','a'])if(k in r)r[k]=past(r[k]);
  if(EVO[t.k]){if('f'in r)r.f=Math.max(0,Math.min(2,Math.floor(r.f)));if('xp'in r)r.xp=Math.max(0,Math.min(1e6,r.xp));if(r.f>1){if(t.b)r.b=1;if(num(t.l)>=1)r.l=Math.min(9999,Math.floor(num(t.l)))}if(t.m&&BIG4[t.k])r.m=1}else{delete r.f;delete r.xp}
  if(CROPS[t.crop])r.crop=t.crop;if(t.k=='cook'&&GOODS[t.mk])r.mk=t.mk;
  if(Array.isArray(t.q)&&FACT[t.k])r.q=t.q.filter(b=>b&&FACT[t.k].some(a=>a[0]==b.r)).slice(0,6).map(b=>({r:b.r,end:Math.min(num(b.end),Date.now()+1200000)}));
  if(Array.isArray(t.s)&&t.k=='stall')r.s=t.s.filter(b=>b&&known1(b.k)&&num(b.n)>=1).slice(0,8).map(b=>({k:b.k,n:Math.min(99,Math.floor(num(b.n)))}));
  if(Array.isArray(t.w)&&JOB[t.k])r.w=t.w.slice(0,4).map(w=>({n:word(w?.n,'บุญ'),xp:num(w?.xp),c:counts(w?.c)}));
  return r;
}
function unpack(d){
  if(!d||typeof d!='object'||!d.tiles)return null;
  const m=new Map,add=(i,t)=>{const r=tileOf(t);if(r&&Number.isInteger(i))m.set(i,r)},cut={};
  if(Array.isArray(d.tiles)){ /* first versions: one square, then two islands in one grid */
    const w={400:20,720:36}[d.tiles.length];if(!w)return null;
    d.tiles.forEach((t,i)=>add(K(i%w,i/w|0),t));for(const i in d.cut||{})cut[K(i%36,i/36|0)]=num(d.cut[i]);
  }else if(d.v>1&&d.v<=VER){for(const i in d.tiles)add(+i,d.tiles[i]);for(const i in d.cut||{})cut[+i]=num(d.cut[i])}
  else return null;
  if(!(d.v>4))for(const[i,t]of m)if(PASSIVE.includes(t.k)&&!t.xp&&!t.f)t.xp=Math.floor(hash(KX(i),KY(i),9)*.8*EVO[t.k][0]); /* these did not grow before: a head start, each its own, so that they are not ready all at once */
  const spot=new Set(['0,0','1,0']),s={...d,v:VER,tiles:m,cut,inv:counts(d.inv),fest:word(d.fest)};if(d.book)s.book=counts(d.book);
  for(const[k,v]of[['money',120],['pop',4],['clock',14],['land',0],['tax',0],['move',0],['tier',0],['sent',0],['isle',0]])s[k]=num(d[k],v);s.last=num(d.last,Date.now());s.tier=Math.max(0,Math.floor(s.tier));s.land=Math.max(0,Math.min(5,Math.floor(s.land)));
  s.isles=(Array.isArray(d.isles)?d.isles:[]).filter(q=>{const id=q?.cx+','+q?.cy;if(!TYPE[q?.k]?.crop||!Number.isInteger(q.cx)||!Number.isInteger(q.cy)||spot.has(id))return false;spot.add(id);return true}).map(q=>({k:q.k,cx:q.cx,cy:q.cy,s:num(q.s)|0,n:word(q.n,TYPE[q.k].n)}));
  s.orders=(Array.isArray(d.orders)?d.orders:[]).filter(o=>o&&WHO[o.who]&&SAY[o.say]&&o.want&&Object.keys(o.want).length&&Object.keys(o.want).every(known1)).map(o=>({who:+o.who,say:+o.say,want:counts(o.want),pay:num(o.pay,20)}));
  if(!(d.goal&&d.goal.lv===s.tier&&num(d.goal.pay)>0&&Object.keys(d.goal.want||{}).every(known1)))delete s.goal;else s.goal={lv:s.tier,pay:num(d.goal.pay),want:counts(d.goal.want)};
  if(!(d.offer?.n===s.isles.length&&Array.isArray(d.offer.c)&&d.offer.c.every(q=>TYPE[q?.k]?.crop&&Number.isInteger(q.cx)&&Number.isInteger(q.cy)&&!spot.has(q.cx+','+q.cy))))delete s.offer;
  s.lvl=d.lvl&&typeof d.lvl=='object'?{e:num(d.lvl.e),s:num(d.lvl.s),r:num(d.lvl.r)}:undefined;if(!s.lvl)delete s.lvl;
  if(d.hot&&known1(d.hot.k))s.hot={d:num(d.hot.d),k:d.hot.k};else delete s.hot;
  if(d.sold&&typeof d.sold=='object')s.sold={d:num(d.sold.d),m:num(d.sold.m),n:num(d.sold.n),y:num(d.sold.y)};else delete s.sold;
  s.plan={};for(const i in d.plan||{})if(+i>=0&&+i<s.isles.length+2&&(['cash','same'].includes(d.plan[i])||Object.hasOwn(CROPS,d.plan[i])))s.plan[+i]=d.plan[i];
  s.duty={};for(const k of['send','boat','swap'])if(d.duty?.[k]===false)s.duty[k]=false;if(d.did&&typeof d.did=='object')s.did={d:num(d.did.d),n:num(d.did.n),m:num(d.did.m)};else delete s.did;
  if(d.hold!=null)s.hold=Math.max(0,Math.min(99,Math.floor(num(d.hold,5))));
  if(d.boat&&typeof d.boat=='object'){const b=d.boat,w=Object.keys(b.want||{});s.boat={n:Math.max(0,Math.floor(num(b.n))),at:num(b.at)};if(w.length&&w.every(k=>known1(k)&&num(b.want[k])>0&&num(b.pay?.[k])>0))Object.assign(s.boat,{want:counts(b.want),pay:counts(b.pay),got:counts(b.got),paid:num(b.paid),until:num(b.until),told:+!!b.told,seen:+!!b.seen},num(b.off)?{off:num(b.off)}:{})}else delete s.boat;
  if(d.v>4)delete s.was;else s.was=1;
  if(s.trying)s.trying=[].concat(d.trying).map(v=>word(v)).slice(-4);
  if(s.encore&&!FEST[s.encore.f])delete s.encore;if(s.floats)s.floats=Array.isArray(d.floats)?d.floats.filter(k=>k>=0&&k<3).map(Number).slice(-10):[];
  return s;
}
let unsaved=false,saveTook=0;
function save(){
  if(!S||paused)return;const t=performance.now();S.last=Date.now();unsaved=false;
  try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch{}
  saveTook=performance.now()-t;
}
const stored=k=>{try{return unpack(JSON.parse(localStorage.getItem(k)))}catch{return null}};
function load(d){
  const got=d?.v>1&&unpack(d)||stored(KEY)||unpack(d)||stored(OLD);
  if(got){S=got;extras();chart()}else fresh();
  return !!got;
}

