/* ---------- how buildings grow ----------
   t.xp is experience and t.f the form, 0 to 2. The last form comes in two lines; t.b=1 is the second one. After that
   experience turns into stars, t.l, and there is no last star. A look is a number from 0 to 3: the first two forms,
   then the two lines. Everything a look is good for stands in PERK. */
const EVO={house:[60,260],barn:[80,320],farmer:[60,500],lumber:[30,220],wright:[16,100],fisher:[24,200],herder:[20,130],trader:[20,160],cook:[24,180],chief:[40,300],stall:[90,700],
  big:[80,340],row:[110,460],apt:[140,600],well:[50,220],shop:[70,300],fountain:[60,260],cafe:[80,340],mill:[90,380],school:[100,420],temple:[140,600],clock:[180,760],
  kitchen:[16,80],roaster:[14,70],bakery:[12,60],coop:[12,60],cow:[8,44],fishing:[20,110]};
const FORMS={house:['บ้านไม้','บ้านไม้มีชาน','เรือนไทย','บ้านสวน'],barn:['ยุ้งฉาง','ยุ้งใหญ่','ยุ้งหลวง','โรงเก็บเย็น'],
  farmer:['กระท่อมชาวไร่','บ้านชาวไร่','เรือนชาวไร่ใหญ่','บ้านพักชาวไร่'],lumber:['กระท่อมคนตัดไม้','บ้านคนตัดไม้','เรือนเจ้าป่า','บ้านพักคนตัดไม้'],wright:['กระท่อมช่างไม้','บ้านช่างไม้','เรือนครูช่าง','โรงช่างใหญ่'],
  fisher:['กระท่อมชาวประมง','บ้านชาวประมง','เรือนเจ้าสมุทร','บ้านพักชาวประมง'],herder:['กระท่อมคนเลี้ยงสัตว์','บ้านคนเลี้ยงสัตว์','เรือนเจ้าของฟาร์ม','บ้านพักคนเลี้ยงสัตว์'],
  trader:['กระท่อมพ่อค้า','บ้านพ่อค้า','เรือนเศรษฐี','สมาคมพ่อค้า'],cook:['กระท่อมแม่ครัว','บ้านแม่ครัว','เรือนแม่ครัวใหญ่','บ้านพักแม่ครัว'],chief:['กระท่อมหัวหน้าหมู่บ้าน','บ้านหัวหน้าหมู่บ้าน','เรือนกำนัน','ที่ทำการหมู่บ้าน'],
  stall:['แผงไม้ไผ่','แผงหลังคาผ้า','ศาลาตลาด','ตลาดโต้รุ่ง'],well:['บ่อน้ำ','บ่อน้ำหิน','หอถังน้ำ','ฝายชลประทาน'],shop:['ร้านผัก','ร้านผักสองชั้น','ห้างผักสด','ตลาดเกษตรกร'],
  big:['บ้านสองชั้น','บ้านสามชั้น','คฤหาสน์','บ้านสวนดาดฟ้า'],row:['ตึกแถว','ตึกแถวสูง','ตึกแถวโบราณ','ตึกดาดฟ้า'],apt:['อาคารชุด','อาคารสูง','ตึกกระจก','คอนโดสวนลอยฟ้า'],
  fountain:['น้ำพุ','น้ำพุหินอ่อน','น้ำพุบัวทอง','น้ำพุดนตรี'],cafe:['คาเฟ่','คาเฟ่สองชั้น','ภัตตาคาร','คาเฟ่เรือนกระจก'],mill:['กังหันลม','กังหันหิน','โรงสีกังหันใหญ่','กังหันไฟฟ้า'],
  school:['โรงเรียน','โรงเรียนมัธยม','มหาวิทยาลัย','โรงเรียนช่าง'],temple:['วัด','วัดใหญ่','วัดหลวง','เจดีย์ทอง'],clock:['หอนาฬิกา','หอนาฬิกาหิน','หอระฆังทอง','หอชมเมือง'],
  kitchen:['ครัวชุมชน','ครัวใหญ่','โรงครัวทันสมัย','ครัวในสวน'],roaster:['โรงคั่ว','โรงคั่วใหญ่','โรงคั่วสามไซโล','โรงคั่วโบราณ'],bakery:['โรงขนม','โรงขนมสองชั้น','โรงงานขนมเค้ก','ร้านคัพเค้ก'],
  coop:['เล้าไก่','เล้าไก่ใหญ่','คอนโดไก่','เล้าไก่ในสวน'],cow:['คอกวัว','โรงวัว','ฟาร์มโคนม','ทุ่งวัวสุขใจ'],fishing:['บ่อตกปลา','บ่อปลามีศาลา','ศาลากลางน้ำ','บ่อปลาคาร์ป']};
/* four homes of one kind and one look, two by two, become one of these */
const BIG4={house:'เรือนหมู่',big:'แมนชั่น',row:'ย่านตึกแถว',apt:'ตึกระฟ้า'};
/* what each look gives. Every star adds a twentieth, except to the numbers in FIXED */
const PERK={
  house:{cap:[4,6,10,7],joy:[0,0,0,4]},big:{cap:[10,15,25,18],joy:[0,1,2,8]},row:{cap:[18,27,45,32],inc:[0,2,4,14]},apt:{cap:[36,54,90,64],joy:[0,2,4,20]},
  well:{far:[2,3,4,3],wet:[1.5,1.5,1.5,2]},shop:{dear:[.1,.14,.2,.12],joy:[0,0,0,10]},fountain:{joy:[8,14,28,18],inc:[0,0,0,8]},cafe:{joy:[6,8,10,20],inc:[3,6,14,6]},
  mill:{inc:[6,10,20,12],joy:[0,0,0,12]},school:{joy:[14,22,36,22],wit:[0,0,0,.2]},temple:{joy:[35,55,90,60],inc:[0,0,0,40]},clock:{joy:[50,70,100,80],inc:[60,90,130,190]},
  barn:{store:[60,105,180,130],dear:[0,0,0,.06]},kitchen:{quick:[1,1.2,1.5,1.25],extra:[0,0,0,.25]},roaster:{quick:[1,1.2,1.5,1.25],extra:[0,0,0,.25]},bakery:{quick:[1,1.2,1.5,1.25],extra:[0,0,0,.25]},
  coop:{speed:[1,1.25,1.6,1.3],wait:[4,6,8,6],joy:[0,0,0,10]},cow:{speed:[1,1.25,1.6,1.3],wait:[4,6,8,6],joy:[0,0,0,14]},fishing:{joy:[3,6,10,22],luck:[0,.15,.35,.1]},
  stall:{slots:[4,6,8,6],stack:[12,20,32,24],deal:[1.25,1.4,1.6,1.5],night:[1,1,1,2]}};
const JOBFAR={lumber:4,wright:8,cook:2,chief:6};
for(const j in JOB)PERK[j]={crew:[1,2,3,4],cap:[2,3,5,6],area:[6,9,14,10].map(v=>v+(JOBFAR[j]||0))};
const FIXED=new Set(['far','crew','area','slots','night']);
const pct=v=>Math.round(v*100)+'%',tenth=v=>Math.round(v*10)/10;
const TELL={cap:v=>`อยู่ได้ ${Math.round(v)} คน`,crew:v=>`คนงาน ${v} คน`,area:v=>`ทำงานได้ไกล ${v} ช่อง`,store:v=>`เก็บของได้ ${Math.round(v)} ชิ้น`,far:v=>`รดน้ำรอบตัว ${v} ช่อง`,wet:v=>`ผักในระยะโตไวขึ้น ${tenth(v)} เท่า`,
  dear:v=>v&&`ของทั้งเมืองขายแพงขึ้น ${pct(v)}`,quick:v=>v>1&&`ทำของไวขึ้น ${pct(v-1)}`,extra:v=>v&&`มีโอกาส ${pct(Math.min(.9,v))} ได้ของเพิ่มอีกชิ้น`,speed:v=>v>1&&`ไข่กับนมมาไวขึ้น ${pct(v-1)}`,wait:v=>`รอเก็บได้ ${Math.floor(v)} ชิ้น`,
  slots:v=>`วางของได้ ${v} อย่าง`,stack:v=>`อย่างละ ${Math.round(v)} ชิ้น`,deal:v=>`ขายแพงกว่าในยุ้ง ${pct(v-1)}`,night:v=>v>1&&'กลางคืนขายไวเป็นสองเท่า',luck:v=>v&&`มีโอกาส ${pct(Math.min(.9,v))} ได้ปลาเพิ่มอีกตัว`,
  joy:v=>v&&`ความสุข +${tenth(v)}`,inc:v=>v&&`รายได้ +${Math.round(v)} ทุก 10 วิ`,wit:v=>v&&`คนงานทั้งเมืองเก่งไวขึ้น ${pct(v)}`};
const formOf=t=>t.f||0, lookOf=t=>formOf(t)>1&&t.b?3:formOf(t), starsOf=t=>formOf(t)>1?t.l||0:0;
const goalOf=t=>formOf(t)<2?EVO[t.k][formOf(t)]:Math.round(EVO[t.k][1]*(1+.35*starsOf(t)));
const canEvo=t=>!!t&&!!EVO[t.k]&&formOf(t)<2&&(t.xp||0)>=goalOf(t);
const perkOf=(k,w,q,l=0)=>(PERK[k]?.[w]?.[q]||0)*(q>1&&!FIXED.has(w)?1+.05*l:1);
const perk=(t,w)=>perkOf(t.k,w,lookOf(t),starsOf(t)), lucky=(t,w)=>Math.random()<Math.min(.9,perk(t,w));
const reach=t=>perk(t,'area'), crewOf=t=>perk(t,'crew');
const zeal=t=>1+Math.min(.6,.03*starsOf(t)); /* workers of a house with stars walk and work faster */
function tells(k,q,l=0){const a=[];for(const w in PERK[k]){const s=TELL[w](perkOf(k,w,q,l));if(s)a.push(s)}if(JOB[k]&&l&&q>1)a.push(`คนงานเดินและทำงานไวขึ้น ${pct(Math.min(.6,.03*l))}`);return a}
/* these grow simply by standing there; homes only while the town is more than half full */
const PASSIVE=['house','big','row','apt','well','shop','fountain','cafe','mill','school','temple','clock'];
function standing(n){const lived=S.pop>D.cap*.5;for(const k of PASSIVE)if(lived||!BIG4[k])for(const i of D.spots[k]||[])gain(S.tiles.get(i),n)}

/* ---------- four homes in one ----------
   The corner tile of a block keeps t.m=1, so that the same four stay together when the town is opened again. */
let BLOCKS=new Map,joined=null;
const SQUARE=[0,1,4096,4097], blockOf=t=>BLOCKS.get(t), unitOf=t=>BLOCKS.get(t)?.t||[t];
const stale=(x,y)=>{const o=GROUND.get(K(x,y));if(o)o.old=true};
function join4(spots){
  const first=joined!==S,now=new Map,made=[];joined=S;
  const four=(i,old)=>{
    const l=SQUARE.map(d=>S.tiles.get(i+d)),a=l[0];if(!l.every(t=>t&&t.k==a.k&&lookOf(t)==lookOf(a)&&!now.has(t)&&(old||!EV.has(t))))return false;
    let b=BLOCKS.get(a);if(!b||b.i!=i||l.some((t,j)=>b.t[j]!==t)){b={i,k:a.k,x:KX(i),y:KY(i),t:l};made.push(b)}
    b.q=lookOf(a);a.m=1;for(const t of l)now.set(t,b);return true;
  };
  for(const k in BIG4){
    const l=[...spots[k]||[]].sort((a,b)=>a-b);
    for(const i of l){const t=S.tiles.get(i);if(t.m&&(now.has(t)||!four(i,true)))delete t.m}
    for(const i of l)if(!now.has(S.tiles.get(i)))four(i,false);
  }
  const gone=new Set(BLOCKS.values());for(const b of now.values())gone.delete(b);BLOCKS=now;
  for(const b of[...gone,...made])stale(b.x,b.y);
  if(first||!made.length)return;
  for(const b of made){BORN.set(b,performance.now());for(const c of['#ffe08a','#fff6e3','#8ad3da'])burst(b.x+.5,b.y+.5,c,9)}
  const b=made.at(-1);toast(`${FORMS[b.k][b.q]} 4 หลังรวมกันเป็น${BIG4[b.k]} อยู่ได้ ${capOf(b.t[0])} คน`,5000);fx('tada');
}
const capOf=t=>Math.round(unitOf(t).reduce((n,q)=>n+Math.round(perk(q,'cap')),0)*(blockOf(t)?1.5:1));
const starCount=t=>unitOf(t).reduce((n,q)=>n+starsOf(q),0), starsIn=b=>Math.floor(starCount(b.t[0])/4); /* what is shown, and what the height of a block goes by */
/* how high it stands, for taps, shadows and labels */
const tallOf=t=>{const b=blockOf(t);return b?highOf2(b.k,b.q,starsIn(b)):highOf(t.k,lookOf(t),starsOf(t))};
const titleOf=t=>blockOf(t)?BIG4[t.k]:nameAt(t);

/* ---------- experience and changing form ---------- */
const EV=new Map, WAS=new WeakMap; /* buildings changing right now, since when, and what they looked like */
let newly=0,toldAt=-1e9,shut=false; /* shut: the town is catching up on time it was closed */
function gain(t,n){
  if(!EVO[t.k]||!(n>0))return;const was=canEvo(t);t.xp=(t.xp||0)+n;
  if(formOf(t)>1)for(let m;t.xp>=(m=goalOf(t));){t.xp-=m;t.l=starsOf(t)+1;if(!shut)starUp(t)}
  else if(!was&&canEvo(t))newly++;
}
function starUp(t){if(document.hidden||cam.z<FAR)return;const[x,y]=whereIs(t);if(seen(x,y)){burst(x,y,'#ffe08a',10);pop(x,y,'ดาวดวงที่ '+starCount(t),44)}}
function sayReady(){ /* one word for all of them, and not too often */
  if(!newly||Date.now()-toldAt<20000)return;newly=0;const l=D.ready;if(!l.length)return;toldAt=Date.now();fx('bite');
  toast(l.length>1?`มีอาคารพร้อมเปลี่ยนร่าง ${l.length} หลัง`:titleOf(l[0])+'พร้อมเปลี่ยนร่าง แตะที่ตัวอาคารได้เลย',4500);
}
const readyIn=t=>unitOf(t).some(canEvo)&&!unitOf(t).some(q=>EV.has(q));
/* a house on the second line has room for a fourth worker. On the first line that one stays at home */
function sendHome(t){
  const n=crewOf(t);for(const w of(t.w||[]).slice(n)){for(const k in w.c)add(k,w.c[k]);w.c={}}
  crew=crew.filter(c=>c.home!==t||t.w.indexOf(c.w)<n);
}
/* these change together: into the next form, or, from the last one, over to the line b */
function turnInto(l,b,quiet){
  const now=performance.now(),town=S,[x,y]=whereIs(l[0]),m=l.length>1?.5:0;
  for(const t of l){WAS.set(t,lookOf(t));if(formOf(t)<2){t.f=formOf(t)+1;t.xp=0}if(t.f>1&&b)t.b=1;else delete t.b;EV.set(t,now);if(JOB[t.k])sendHome(t)}
  done();
  setTimeout(()=>{
    for(const t of l)EV.delete(t);if(S!==town)return;for(let i=0;i<4;i++)burst(x+m,y+m,['#ffe08a','#fff6e3','#f08aa5','#8ad3da'][i],10);
    if(!quiet){toast('เปลี่ยนร่างเป็น'+nameAt(l[0])+'แล้ว',4500);fx('tada')}done();syncCrew();
  },still?200:2600);
}
let fly=null;
function flyIn(x,y,t){const m=blockOf(t)?1:.5,h=tallOf(t);fly={x:(x-y)*32,y:(x+y+m*2)*16-20-Math.max(0,h-60)*.35,z:Math.max(Math.min(cam.z,2.2),Math.min(1.9,Math.max(.9,(H-230)/(h+90))))}}
function evolve(x,y,t,b=0){ /* the player taps, the camera flies in, the house flickers between shapes */
  if(!readyIn(t))return;const q=blockOf(t);if(q){x=q.x;y=q.y}turnInto(unitOf(t),b);flyIn(x,y,t);fx('rise');
}
const QUEUED=new Set;
function evolveAll(l,b){ /* many at once, one after another, wherever the camera is */
  const town=S,gap=still?0:Math.min(160,3500/l.length);fx('rise');for(const t of l)QUEUED.add(t);
  l.forEach((t,i)=>setTimeout(()=>{QUEUED.delete(t);if(S===town&&readyIn(t))turnInto(unitOf(t),b,true)},i*gap));
  setTimeout(()=>{if(S===town){toast(`เปลี่ยนร่างแล้ว ${l.length} หลัง`,4500);fx('tada')}},l.length*gap+(still?300:2700));
}
const swapCost=t=>tidy(ALL[t.k].cost*5)*unitOf(t).length;
