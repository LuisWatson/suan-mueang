/* ---------- interface ---------- */
function goodIcon(q,w,h,o){ /* jar, bowl, paper cup and so on */
  q.setTransform(h/62,0,0,h/62,w/2,h/2);q.lineJoin='round';
  const R=(c,x,y,a,b,r)=>{q.fillStyle=c;q.beginPath();q.roundRect(x,y,a,b,r);q.fill()};
  if(o.f=='jar'){R('#dff0ee',-16,-15,32,40,8);R(o.c,-13,-8,26,30,6);R('#c98f5f',-14,-23,28,9,3);R('#fff6e3',-10,-1,20,13,2);R(o.c,-5,2,10,7,3)}
  if(o.f=='bowl'){q.fillStyle=o.c;q.beginPath();q.ellipse(0,0,23,13,0,0,7);q.fill();q.fillStyle='#ffffff55';for(const[a,b]of[[-9,-5],[2,-8],[10,-3]]){q.beginPath();q.arc(a,b,3,0,7);q.fill()}q.fillStyle='#4d7f96';q.beginPath();q.moveTo(-26,0);q.quadraticCurveTo(-20,24,0,24);q.quadraticCurveTo(20,24,26,0);q.quadraticCurveTo(0,13,-26,0);q.fill()}
  if(o.f=='wood')for(const[a,b]of[[-12,8],[12,8],[0,-9]]){R('#8b5e45',a-12,b-9,24,18,9);q.fillStyle='#e0b985';q.beginPath();q.arc(a,b,8,0,7);q.fill();q.strokeStyle='#b98a58';q.lineWidth=1.6;q.beginPath();q.arc(a,b,4,0,7);q.stroke()}
  if(o.f=='egg')for(const[a,b,c]of[[-10,4,'#e8bd8c'],[10,4,'#fff3df'],[0,8,'#f3d3a8']]){q.fillStyle=c;q.beginPath();q.ellipse(a,b,9,12,0,0,7);q.fill()}
  if(o.f=='milk'){R('#dcecf2',-11,-14,22,38,6);R('#ffffff',-9,-4,18,26,4);R('#dcecf2',-6,-22,12,10,2);R('#4d9fb5',-7,-25,14,6,2);R('#9cc7dc',-6,4,12,8,3)}
  if(o.f=='cake'){R('#f7e2c0',-20,-2,40,22,4);R('#f7b3c2',-20,6,40,5,0);R('#fffaf0',-22,-9,44,11,5);for(const a of[-12,0,12]){q.fillStyle='#e2455c';q.beginPath();q.ellipse(a,-12,5,6,0,0,7);q.fill()}}
  if(o.f=='fish'){q.fillStyle=o.c;q.beginPath();q.moveTo(14,0);q.lineTo(29,-11);q.lineTo(29,11);q.fill();q.beginPath();q.moveTo(-4,-10);q.lineTo(6,-19);q.lineTo(10,-8);q.fill();q.beginPath();q.ellipse(-3,0,22,12,0,0,7);q.fill();q.fillStyle='#ffffff44';q.beginPath();q.ellipse(-3,5,17,5,0,0,7);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(-15,-3,3.6,0,7);q.fill();q.fillStyle='#35243a';q.beginPath();q.arc(-15.5,-3,1.9,0,7);q.fill()}
  if(o.f=='prawn'){q.strokeStyle=o.c;q.lineWidth=11;q.lineCap='round';q.beginPath();q.arc(2,6,15,3.3,6);q.stroke();q.lineWidth=1.8;q.beginPath();q.moveTo(-14,2);q.quadraticCurveTo(-28,-8,-22,-24);q.moveTo(-12,0);q.quadraticCurveTo(-18,-14,-8,-24);q.stroke();q.fillStyle='#35243a';q.beginPath();q.arc(-12,0,2,0,7);q.fill()}
  if(o.f=='glass'){q.fillStyle='#dff0ee';q.beginPath();q.moveTo(-14,-14);q.lineTo(14,-14);q.lineTo(10,25);q.quadraticCurveTo(0,29,-10,25);q.fill();q.fillStyle=o.c;q.beginPath();q.moveTo(-12.4,-6);q.lineTo(12.4,-6);q.lineTo(8.8,22);q.quadraticCurveTo(0,25,-8.8,22);q.fill();q.fillStyle='#ffffff66';for(const[a,b]of[[-6,-2],[3,3]]){q.save();q.translate(a,b);q.rotate(.4);q.fillRect(-3.4,-3.4,7,7);q.restore()}q.fillStyle='#fffaf0';q.beginPath();q.ellipse(0,-8,12.6,5,0,0,7);q.fill();q.strokeStyle='#e2654a';q.lineWidth=3;q.beginPath();q.moveTo(3,-8);q.lineTo(9,-27);q.stroke()}
  if(o.f=='bag'){R('#c98f5f',-17,-18,34,44,4);R('#e0b080',-17,-18,34,10,3);q.fillStyle='#a8714b';for(let i=0;i<6;i++){q.beginPath();q.moveTo(-17+i*5.7,-18);q.lineTo(-14.2+i*5.7,-23);q.lineTo(-11.3+i*5.7,-18);q.fill()}R('#fff6e3',-11,-3,22,20,4);for(const[a,b]of[[-4,4],[4,4],[0,11]]){q.fillStyle=o.c;q.beginPath();q.ellipse(a,b,3.6,4.8,.5,0,7);q.fill()}}
  if(o.f=='slice'){q.fillStyle='#fffaf0';q.beginPath();q.ellipse(0,18,28,8,0,0,7);q.fill();q.fillStyle='#e8c08c';q.beginPath();q.moveTo(-24,4);q.lineTo(22,-4);q.lineTo(22,14);q.lineTo(-24,20);q.fill();q.fillStyle='#fff3d9';q.beginPath();q.moveTo(-24,4);q.lineTo(22,-4);q.lineTo(22,4);q.lineTo(-24,12);q.fill();q.fillStyle=o.c;q.beginPath();q.moveTo(-24,4);q.lineTo(4,-15);q.quadraticCurveTo(18,-15,22,-4);q.fill();q.fillStyle='#ffffff55';for(const[a,b]of[[-6,-3],[5,-8],[12,-5]]){q.beginPath();q.arc(a,b,2.6,0,7);q.fill()}}
  if(o.f=='plate'){q.fillStyle='#fffaf0';q.beginPath();q.ellipse(0,9,29,14,0,0,7);q.fill();q.fillStyle='#e6dccf';q.beginPath();q.ellipse(0,10,21,9,0,0,7);q.fill();for(let i=0;i<4;i++){q.fillStyle=i%2?o.c:'#fbc75e';q.beginPath();q.ellipse(9+i*3.4,6-i*3,11,5,-.5,0,7);q.fill()}q.fillStyle='#ffffff';q.beginPath();q.ellipse(-9,1,13,11,0,0,7);q.fill();q.fillStyle='#4f8a4b';q.beginPath();q.ellipse(-9,-9,7,2.6,-.4,0,7);q.fill()}
  if(o.f=='cup'){q.fillStyle=o.c;for(const[a,b]of[[-11,-9],[0,-14],[11,-9],[-5,-5],[6,-5]]){q.beginPath();q.arc(a,b,8.5,0,7);q.fill()}for(let i=0;i<5;i++){q.fillStyle=i%2?'#fff6e3':'#e2654a';q.beginPath();q.moveTo(-16+i*6.4,-3);q.lineTo(-9.6+i*6.4,-3);q.lineTo(-7.2+i*4.8,26);q.lineTo(-12+i*4.8,26);q.fill()}}
}
function face(c,i){
  const q=c.getContext('2d');c.width=c.height=112;q.scale(2,2);
  const col=['#e2654a','#4d7f96','#f0b443','#7a67a8','#b7688a','#4f8a4b','#5a9a94','#d9748a'][i],hair=i==4||i==5?'#b8b2b4':'#3b2a35',o=(x,y,r,f,sy=1)=>{q.fillStyle=f;q.beginPath();q.ellipse(x,y,r,r*sy,0,0,7);q.fill()};
  q.fillStyle='#cfe6d8';q.beginPath();q.roundRect(0,0,56,56,12);q.fill();q.clip();
  if([0,2,3,5,7].includes(i))o(28,27,16,hair,1.15);
  o(28,58,19,col,.9);o(28,28,12.5,'#f3c9a2');
  q.fillStyle=hair;q.beginPath();q.arc(28,25,13,3.3,6.12);q.fill();
  if(i==1||i==4){o(28,19,20,'#e8c876',.3);o(28,14,11,'#d8b25c',.7)}
  o(23.5,29,1.5,'#4b2c45');o(32.5,29,1.5,'#4b2c45');o(20,33,2.4,'#eba58c',.7);o(36,33,2.4,'#eba58c',.7);
  q.strokeStyle='#4b2c45';q.lineWidth=1.5;q.lineCap='round';q.beginPath();q.arc(28,31.5,4,.4,2.7);q.stroke();
}
function icon(c,k,zoom=1,form=0){
  if(FISH[k]||GOODS[k]){c.width=c.clientWidth*2||168;c.height=c.clientHeight*2||124;return goodIcon(c.getContext('2d'),c.width,c.height,GOODS[k]||{...FISH[k],f:k=='prawn'?'prawn':'fish'})}
  const w=c.width=c.clientWidth*2||168,h=c.height=c.clientHeight*2||124,oldL=L,ol=lit;
  if(k=='hall')return hallIcon(c,S.tier+1);
  g=c.getContext('2d');L=[1,1,1];cache.clear();lit=false;OX=OY=0;
  const tall=ALL[k]?.h>60;const z=(ALL[k]?.h>85?.55:tall?.72:CROPS[k]?['mango','sun','coco','corn'].includes(k)?1.2:1.35:ALL[k]?.h>45?.95:1.15)*zoom*h/124*1.05;
  g.setTransform(z,0,0,z,w/2,h-(CROPS[k]?44:38)*z-3);
  if(CROPS[k]){ground('soil',0,0,k);SP.soil(k,1,.3)}else{FORM=form;if(k!='road'&&k!='pond'){sq('#b3d57c')}ground(k,3,4);if(SP[k])k=='tree'?SP.tree(0,.3):thing(k,0,zoom==1?facing(k):0)}
  g=main;L=oldL;lit=ol;FORM=0;cache.clear();
}
function badge(c,job,stage){c.width=c.height=112;const ol=L;g=c.getContext('2d');L=[1,1,1];cache.clear();g.fillStyle='#cfe6d8';g.beginPath();g.roundRect(0,0,112,112,24);g.fill();worker(54,98,3.7,job,stage,1,0,.15,'');g=main;L=ol;cache.clear()}
const svg=d=>`<svg viewBox="0 0 42 34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TOOLS=[
  ['hand','เก็บ',svg('<path d="M7 15h28l-4 14H11z" fill="#c98f5f"/><path d="M12 15C12 3 30 3 30 15M9 21h24M17 15l1 14M25 15l-1 14"/>')],
  ['plant','ปลูก','carrot'],['build','สร้าง','house'],['decor','แต่ง','tree'],['road','ถนน','road'],
  ['move','ย้าย',svg('<path d="M21 4v26M8 17h26M17 8l4-4 4 4M17 26l4 4 4-4M12 13l-4 4 4 4M30 13l4 4-4 4"/>')],
  ['dig','รื้อ',svg('<path d="M31 4l-13 13"/><path d="M27 3l5 5"/><path d="M13 14l8 8-5 6c-4 3-8 3-9 2s-1-5 1-9z" fill="#b9c4c9"/>')],
  ['land','ที่ดิน',svg('<path d="M21 9l15 9-15 10L6 18z" fill="#8ac067"/><path d="M21 3v5M37 11l-4 2M5 11l4 2"/>')]];
$('tools').innerHTML=TOOLS.map(([k,n,i])=>`<button data-k="${k}">${i[0]=='<'?i:'<canvas></canvas>'}${n}</button>`).join('');
function tools(){for(const b of $('tools').children)if(b.dataset.k!='land')b.setAttribute('aria-pressed',b.dataset.k==tool)}
function setTool(k){
  if(k=='land')return show('land');
  tool=k;carry=null;hover=null;$('tip').hidden=true;tools();tray();
}
function tray(){
  const set={plant:CROPS,build:BUILD,decor:DECOR}[tool],el=$('tray');el.hidden=!set;turnBtn();if(!set)return ends();
  /* things of islands we do not own stay out of sight; the newest kinds come first */
  const kinds=[...OWN].reverse(),turnOf=o=>o.isle?kinds.indexOf(o.isle):o.one?-1:99,list=Object.entries(set).filter(([k,o])=>(!o.isle||OWN.has(o.isle))&&!(o.one&&D.own.has(k)));
  el.innerHTML=list.sort((a,b)=>turnOf(a[1])-turnOf(b[1])||(b[1].job||0)-(a[1].job||0)||(a[1].tier||0)-(b[1].tier||0)||a[1].pop-b[1].pop).map(([k,o])=>{
    const got=open(o)||S.seen?.[k],ok=got&&inSea(o);if(got)(S.seen??={})[k]=1;
    return`<button class="packet" data-k="${k}" style="--c:${o.c}" title="${o.d||'ขายได้ '+o.sell}" aria-pressed="${pick[tool]==k}" ${ok?'':'disabled'}><canvas></canvas><b>${o.n}</b><span>${ok?(o.cost?'ราคา '+(ALL[k]?cost(k):o.cost):'ฟรี'):got?'ปลูกได้ฤดู'+SEAS[o.sea].n:need(o)}</span>${ok&&o.sell?`<span>ขาย ${Math.round(o.sell*bonus(k)*rate(k))}, ${o.s} วิ</span>`:''}</button>`}).join('');
  for(const b of el.children)icon(b.firstChild,b.dataset.k);
  const on=el.querySelector('[aria-pressed=true]');if(on)el.scrollLeft=Math.max(0,on.offsetLeft-(el.clientWidth-on.offsetWidth)/2);
  poor();ends();
}
/* arrows and a fade at whichever end of the row has more */
function ends(){const e=$('tray'),x=e.scrollLeft;$('shelf').className=e.hidden?'':(x>6?'a ':'')+(x<e.scrollWidth-e.clientWidth-6?'b':'')}
function turnBtn(){$('turn').hidden=tool=='move'?!TURNS[carry?.t.k]:!(tool=='build'||tool=='decor')||!TURNS[chosen()]}
function poor(){const set={plant:CROPS,build:BUILD,decor:DECOR}[tool];if(set)for(const b of $('tray').children){const k=b.dataset.k,c=ALL[k]?cost(k):set[k].cost,l=b.querySelector('span');b.classList.toggle('poor',c>S.money);if(ALL[k]?.cap&&!b.disabled&&l.textContent!='ราคา '+c)l.textContent='ราคา '+c}}
let lastLine='';
function hud(){
  $('money').textContent=S.money.toLocaleString('th-TH');$('pop').textContent=S.pop+'/'+D.cap;$('happy').textContent=D.happy+'%';
  const p=S.clock/DAY%1;$('when').textContent='ฤดู'+SEAS[season()].n+' '+(raining()?'ฝนตก':p<.12?'เช้า':p<.52?'กลางวัน':p<.68?'เย็น':'กลางคืน')+' วันที่';$('day').textContent=1+Math.floor(S.clock/DAY);
  const n=TIERS[S.tier+1],G=S.goal,w=G?Object.keys(G.want):[],got=w.filter(k=>(S.inv[k]||0)>=G.want[k]).length;
  const line=`ระดับ ${S.tier+1} ${rank(S.tier)} <span>`+(n?`เป็น${n.n}เมื่อมีชาวบ้าน ${Math.min(S.pop,n.pop)}/${n.pop} และส่งของ ${Math.min(S.sent,n.sent)}/${n.sent}`:!G?'':!D.own.has('hall')?'สร้างศาลากลางเพื่อโตต่อ':canRise()?'เลื่อนระดับได้แล้ว':'ระดับหน้า เงิน'+(S.money<G.pay?' '+money(S.money)+'/'+money(G.pay):'ครบ')+(w.length?' ของ'+(got<w.length?` ${got}/${w.length} อย่าง`:'ครบ'):''))+'</span>';if(line!=lastLine)$('next').innerHTML=lastLine=line;
  const can=S.orders.filter(o=>has(o.want)).length;$('badge').textContent=can;$('badge').hidden=!can;
  nudge();
  $('stock').textContent=D.store?held()+'/'+D.store:'';
  poor();
}
/* the two buttons above the tools: a festival, and the town's next step */
const nextStep=()=>due()>0?['isle','เลือกเกาะใหม่'+(due()>1?' ('+due()+')':'')]:S.tier>0&&!D.own.has('hall')?['build','สร้างศาลากลาง']:canRise()?['hall','เลื่อนเป็นระดับ '+(S.tier+2)]:docked()&&!S.boat.seen?['boat','เรือมาเหมาของแล้ว']:D.ready?.length>1?['ready','พร้อมเปลี่ยนร่าง '+D.ready.length+' หลัง']:null;
function nudge(){
  const step=nextStep(),f=pending(),go=f&&(fest()||!step)?f:null,busy=paused||tool=='build'&&pick.build=='hall';
  $('party').hidden=!go||paused;if(go&&$('party').textContent!=FEST[go].go)$('party').textContent=FEST[go].go;
  $('grow').hidden=!step||busy;if(step&&$('grow').textContent!=step[1])$('grow').textContent=step[1];
}
function takeStep(){const s=nextStep();if(!s)return;if(s[0]=='build'){pick.build='hall';setTool('build');toast('แตะช่องว่างที่จะวางศาลากลาง',4000)}else if(s[0]=='hall')show('hall',S.tiles.get(hallAt()));else if(s[0]=='boat')visitPort();else show(s[0])}
let tt;function toast(m,ms=2600){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)}
function tip(){
  const e=$('tip'),here=hover&&!drag?.moved,k=tool=='build'?chosen():tool=='move'?carry?.t.k:'',place=here&&AREA[k]&&mine(...hover)&&(!at(...hover)||at(...hover)===carry?.t),t=place?carry?.t||{k}:here&&tool=='hand'&&at(...hover);
  if(!t||t.k=='road'){e.hidden=true;return}
  let a,b;
  if(place){a=nameAt(t);b=sayReach(k,sitesOf(k,...hover,areaOf(t),carry?.t).length)}
  else if(t.k=='soil'){const f=growth(...hover,t),c=CROPS[t.c];a=t.t?c.n:'แปลงว่าง';b=!t.t?'แตะเพื่อปลูก'+c.n+(c.cost?' ราคา '+c.cost:''):f>=1?'พร้อมเก็บ ขายได้ '+price(t.c):'อีก '+Math.ceil(leftOf(...hover,t))+' วินาที'}
  else if(t.k=='hall'){a='ศาลากลาง ระดับ '+(S.tier+1);b='แตะเพื่อดูระดับต่อไป'}
  else if(readyIn(t)&&!readyA(t)&&!readyQ(t)){a=titleOf(t);b='พร้อมเปลี่ยนร่าง แตะเลย'}
  else if(FACT[t.k]){const w=t.q?.find(q=>q.end>Date.now());a=nameAt(t);b=readyQ(t)?'ทำเสร็จแล้ว แตะเพื่อเก็บ':w?'กำลังทำ'+GOODS[w.r].n+' อีก '+Math.ceil((w.end-Date.now())/1000)+' วินาที':'แตะเพื่อสั่งทำ'}
  else if(ANIMAL[t.k]){const n=readyA(t);a=nameAt(t);b=n?'เก็บ'+GOODS[ANIMAL[t.k][0]].n+'ได้ '+n+' ชิ้น':'กำลังรอ'+GOODS[ANIMAL[t.k][0]].n+' แตะเพื่อดู'}
  else if(t.k=='fishing'){a=nameAt(t);b='แตะเพื่อตกปลา'}
  else if(t.k=='stall'){const n=onStall(t);a=nameAt(t);b=n?'มีของขาย '+n+' ชิ้น แตะเพื่อดู':'แผงว่าง แตะเพื่อวางของ'}
  else if(t.k=='barn'){a=nameAt(t)+' '+held()+'/'+D.store;b='แตะเพื่อดูของ'}
  else if(EVO[t.k]){a=titleOf(t);b=(formOf(t)>1?'ดาว '+starCount(t)+' ดวง':'EXP '+Math.floor(t.xp||0)+'/'+goalOf(t))+' แตะเพื่อดู'}
  else{a=ALL[t.k].n;b=(ALL[t.k].d||'')+(TURNS[t.k]?' (แตะเพื่อหมุน)':'')}
  if(e.dataset.v!=a+b){e.dataset.v=a+b;e.textContent=a;const s=document.createElement('small');s.textContent=b;e.append(s)}
  e.hidden=false;
  const four=!place&&blockOf(t),[x,y]=toScreen(...(four?[four.x+1,four.y+1]:[hover[0]+.5,hover[1]+.5]),(tallOf(t)||34)+10);
  e.style.transform=`translate(${Math.max(8,Math.min(W-e.offsetWidth-8,x-e.offsetWidth/2))}px,${Math.max(96,y-e.offsetHeight)}px)`;
}

/* ---------- panels ---------- */
let P=null,shown='';
const pic=k=>`<canvas class="pic" data-i="${k}"></canvas>`;
const btn=(a,t,ok=true,c='')=>`<button class="btn ${c}" data-a="${a}" ${ok?'':'disabled'}>${t}</button>`;
const wants=(w,mult=1)=>Object.entries(w).map(([k,n])=>`<span class="want ${(S.inv[k]||0)>=n?'ok':''}">${pic(k)}<b>${nameOf(k)}</b><i>${S.inv[k]||0}/${n}</i></span>`).join('');
const bar=(t,a,b)=>`<div class="goal"><span>${t}</span><span>${Math.min(a,b)}/${b}</span><div><i style="width:${Math.min(100,a/b*100)}%"></i></div></div>`;
const noBarn=()=>D.store?'':`<p class="note">ยังไม่มีที่เก็บของ สร้างยุ้งฉางก่อน ราคา ${BUILD.barn.cost} ${btn('goto:barn','สร้างยุ้งฉาง')}</p>`;
/* fishing: cast, wait for the bite, pull. A miss costs nothing */
let F={st:'idle'},ft;
function cast(){clearTimeout(ft);F={st:'wait',t:T};fx('splash');ft=setTimeout(()=>{F={st:'bite',t:T};fx('bite');render();ft=setTimeout(()=>{F={st:'miss'};render()},3000)},1500+Math.random()*3500)}
function bite(){
  const w=Object.entries(FISH).map(([k,f])=>[k,f.w*(S.book[k]?1:1.8)]);let q=Math.random()*w.reduce((a,b)=>a+b[1],0);
  for(const[n,v]of w)if((q-=v)<=0)return n;
  return'nil';
}
function pull(){
  if(F.st!='bite')return;clearTimeout(ft);
  const k=bite();
  const n=1+(P?.ref?.k=='fishing'?lucky(P.ref,'luck'):0);
  F={st:'got',k,n,first:!S.book[k]};earn(FISH[k].v*n);S.book[k]=(S.book[k]||0)+n;if(P?.ref?.k=='fishing')gain(P.ref,1);fx('splash');fx('coin');
}
function drawPond(){
  const c=$('pond');if(!c)return;const w=c.clientWidth,h=c.clientHeight,q=c.getContext('2d');if(c.width!=w*2){c.width=w*2;c.height=h*2}
  q.setTransform(2,0,0,2,0,0);const A=[1,.95,.9],rect=(f,y,n)=>{q.fillStyle=f;q.fillRect(0,y,w,n)};
  rect(lit?'#33406e':'#bfe3e0',0,h);rect(lit?'#2f5570':'#5fb0bf',h*.36,h);rect(lit?'#264a66':'#4a9bad',h*.7,h);
  q.fillStyle=lit?'#2f5a4c':'#7fb868';q.beginPath();for(let i=0;i<=12;i++)q.lineTo(w*i/12,h*.36-6-Math.sin(i*1.7)*7);q.lineTo(w,h*.38);q.lineTo(0,h*.38);q.fill();
  for(let i=0;i<4;i++){const x=(hash(i,51)*w+T*(12+i*5)*(i%2?1:-1)%w+w*3)%w,y=h*(.62+i*.09);q.fillStyle='rgba(25,50,75,.3)';q.beginPath();q.ellipse(x,y,13+i*3,5,0,0,7);q.fill()}
  const on=F.st=='wait'||F.st=='bite',bx=w*.55,by=h*.55+(still?0:Math.sin(T*2)*2)+(F.st=='bite'?Math.sin(T*22)*4+6:0);
  q.strokeStyle='#7c5140';q.lineWidth=5;q.lineCap='round';q.beginPath();q.moveTo(w*.92,h);q.quadraticCurveTo(w*.84,h*.4,w*.7,h*.1);q.stroke();
  if(on){q.strokeStyle='#fff6e3';q.lineWidth=1.2;q.beginPath();q.moveTo(w*.7,h*.1);q.quadraticCurveTo(w*.6,h*.4,bx,by-8);q.stroke();
    q.strokeStyle='#ffffff99';q.lineWidth=1.6;const f=(T*(F.st=='bite'?2.4:.7))%1;q.globalAlpha=1-f;q.beginPath();q.ellipse(bx,h*.56,8+f*34,3+f*11,0,0,7);q.stroke();q.globalAlpha=1;
    q.fillStyle='#fff6e3';q.beginPath();q.arc(bx,by,7,0,7);q.fill();q.fillStyle='#e2654a';q.beginPath();q.arc(bx,by,7,3.142,0);q.fill()}
}
/* festivals */
const KRA=[['ใบตอง','#4f9a55','#f08aa5'],['ดอกบัว','#e77fa3','#fbd0dd'],['ขนมปัง','#e0a45c','#fbe3b0']];
let sent=[],kind=0;
/* a festival still to visit: today's, or the last Loy Krathong if nothing was ever floated */
const pending=()=>fest()||(S.fest.startsWith('krathong')&&!S.floats?'krathong':null);
function party(){
  const f=pending();if(!f)return $('panel').close();
  if(f=='krathong'){
    const day=Math.floor(S.clock/DAY),q=S.clock/DAY-day;if(q<.72||q>.86)S.clock=(day+.72)*DAY;
    S.encore={f,until:(day+1)*DAY};S.fest=f+day;sent=[];show('krathong');
  }else{
    $('panel').close();setTool('hand');
    if(folk.length){const v=folk[folk.length>>1];cam.x=(v.x-v.y)*32;cam.y=(v.x+v.y+1)*16}
    cam.z=Math.max(cam.z,1.5);clampCam();toast('แตะชาวบ้านเพื่อสาดน้ำ',4000);
  }
}
function letGo(lamp){
  if(sent.length>40)sent.shift();sent.push({lamp,k:kind,t:T,x:(Math.random()-.5)*.36});
  if(lamp)fx('bite');else{(S.floats??=[]).push(kind);if(S.floats.length>10)S.floats.shift();fx('splash')}
  if(S.gift!=S.fest){S.gift=S.fest;const m=300*(S.tier+1);S.money+=m;fx('tada');partyNote='ได้พรจากแม่คงคา เป็นเงิน '+m.toLocaleString('th-TH')}
  else partyNote=lamp?'โคมลอยขึ้นฟ้าไปแล้ว':'กระทงลอยออกไปแล้ว';
}
let partyNote='';
function splashAt(sx,sy){
  if(fest()!='songkran'||tool!='hand')return false;
  const v=folk.find(v=>{const o=v.lane*.7,[x,y]=toScreen(v.x+.5+o,v.y+.5+o,9);return Math.hypot(x-sx,y-sy)<Math.max(20,17*cam.z)});if(!v)return false;
  for(let i=0;i<22;i++)bits.push({x:v.x+.5,y:v.y+.5,z:14,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,vz:50+Math.random()*70,c:i%3?'#c8f0f6':'#7fcfe0',a:0});
  fx('splash');v.wait=1.2;if(!(v.dry>T)){v.dry=T+5;S.money+=5;pop(v.x,v.y,'+5',22);hud()}
  return true;
}
function halo(q,x,y,rad,a=.5){const e=q.createRadialGradient(x,y,0,x,y,rad);e.addColorStop(0,`rgba(255,200,100,${a})`);e.addColorStop(1,'rgba(255,170,80,0)');q.fillStyle=e;q.fillRect(x-rad,y-rad,rad*2,rad*2)}
function krathong(q,x,y,z,k){
  const[,leaf,petal]=KRA[k];q.save();q.translate(x,y);q.scale(z,z);halo(q,0,-14,34);
  const o=(a,b,w,h,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(a,b,w,h,0,0,7);q.fill()};
  o(0,5,20,5,'rgba(255,210,130,.25)');
  for(let i=-3;i<4;i++){q.fillStyle=leaf;q.beginPath();q.moveTo(i*5-5,1);q.lineTo(i*6.6,-12+Math.abs(i));q.lineTo(i*5+5,1);q.fill()}
  o(0,0,19,6.5,leaf);o(0,-2,15,4.4,petal);
  for(const a of[-9,-3,4,10])o(a,-5,3.6,3.2,a%2?'#f6bd4b':petal);
  q.fillStyle='#fff6e3';q.fillRect(-1.4,-19,2.8,14);o(0,-22,2.2,4,'#ffd873');q.strokeStyle='#c98f5f';q.lineWidth=1;for(const a of[-5,5]){q.beginPath();q.moveTo(a,-5);q.lineTo(a*1.3,-20);q.stroke()}
  q.restore();
}
function lantern(q,x,y,z){halo(q,x,y,30*z,.45);q.fillStyle='#ffb64d';q.beginPath();q.moveTo(x-7*z,y+10*z);q.lineTo(x+7*z,y+10*z);q.lineTo(x+10*z,y-7*z);q.quadraticCurveTo(x,y-17*z,x-10*z,y-7*z);q.fill();q.fillStyle='#fff0bd';q.fillRect(x-4*z,y+4*z,8*z,6*z)}
function drawParty(){
  const c=$('river');if(!c)return;const w=c.clientWidth,h=c.clientHeight,q=c.getContext('2d');if(c.width!=w*2){c.width=w*2;c.height=h*2}
  q.setTransform(2,0,0,2,0,0);const t=still?0:T,hy=h*.46;
  let e=q.createLinearGradient(0,0,0,hy);e.addColorStop(0,'#1f2452');e.addColorStop(1,'#5a4a86');q.fillStyle=e;q.fillRect(0,0,w,hy);
  for(let i=0;i<50;i++){q.fillStyle=`rgba(255,250,225,${.3+.5*Math.abs(Math.sin(t*.6+i))})`;q.fillRect(hash(i,61)*w,hash(i,62)*hy*.85,1.6,1.6)}
  halo(q,w*.76,hy*.36,80,.35);q.fillStyle='#fff3cf';q.beginPath();q.arc(w*.76,hy*.36,24,0,7);q.fill();
  for(let i=0;i<9;i++){const f=(t*.018+i/9)%1;q.globalAlpha=Math.min(1,(1-f)*3,f*6);lantern(q,hash(i,71)*w+Math.sin(t*.4+i)*8,hy*(1-f*1.1),.42+.3*(1-f))}q.globalAlpha=1;
  /* far bank with a temple and stalls */
  q.fillStyle='#2a2650';q.beginPath();q.moveTo(0,hy);for(let i=0;i<=14;i++)q.lineTo(w*i/14,hy-9-Math.sin(i*1.9)*6);q.lineTo(w,hy);q.fill();
  const tx=w*.24;for(const[a,b,d]of[[34,0,16],[24,12,18],[14,26,16]]){q.beginPath();q.moveTo(tx-a,hy-8-b);q.lineTo(tx,hy-8-b-d);q.lineTo(tx+a,hy-8-b);q.fill()}q.fillRect(tx-22,hy-14,44,14);q.fillRect(tx-1.2,hy-62,2.4,14);
  for(let i=0;i<16;i++){const x=w*(i+.5)/16,y=hy-5-Math.sin(i*2.4)*2;halo(q,x,y,11,.5);q.fillStyle='#ffd98a';q.fillRect(x-1.5,y-1.5,3,3)}
  e=q.createLinearGradient(0,hy,0,h);e.addColorStop(0,'#4a4a80');e.addColorStop(1,'#1d2b57');q.fillStyle=e;q.fillRect(0,hy,w,h-hy);
  for(let i=0;i<26;i++){const y=hy+4+(h-hy)*hash(i,81),m=i<11,x=m?w*.76+Math.sin(t+i)*9:hash(i,82)*w+Math.sin(t*.5+i)*10,l=m?22-i:10+hash(i,83)*20;q.fillStyle=m?'rgba(255,243,207,.4)':'rgba(170,180,230,.2)';q.fillRect(x-l/2,m?hy+5+i*7:y,l,1.8)}
  const all=[];
  for(let i=0;i<13;i++){const d=hash(i,91),y=hy+10+d*(h-hy)*.6;all.push([y,()=>krathong(q,(hash(i,92)*w+t*(2+d*5))%(w+60)-30,y+Math.sin(t+i)*1.4,.28+d*.5,i%3)])}
  for(const o of sent){const a=T-o.t;if(o.lamp){const f=a/13;if(f<1)all.push([9999,()=>{q.globalAlpha=Math.min(1,(1-f)*4);lantern(q,w*(.5+o.x)+Math.sin(a*.7)*12,h*.86-f*h*1.05,1.7-f*1.1);q.globalAlpha=1}])}
    else{const f=1-Math.exp(-a/7),y=h-24-f*(h-hy-46);all.push([y,()=>krathong(q,w*(.5+o.x*(.4+f*1.6))+Math.sin(a*.6)*7*f,y+Math.sin(a*2)*1.6,1.7-f*1.15,o.k)])}}
  all.sort((a,b)=>a[0]-b[0]);for(const o of all)o[1]();
}
const JOBTIP={farmer:'ชาวไร่ดูแลแปลงที่มีอยู่แล้ว คุณแค่วางแปลงใหม่',lumber:'ตัดต้นไม้นอกเขตที่ดินและในป่าปลูก',wright:'ใช้ไม้ในยุ้งครั้งละ 2 ชิ้น เพิ่ม EXP ให้อาคารอื่น',fisher:'ต้องมีบ่อตกปลาในระยะ',herder:'ต้องมีเล้าไก่หรือคอกวัวในระยะ',trader:'หาบของจากยุ้งไปวางบนแผงในระยะ เลือกของราคาดีก่อน เว้นของที่ออเดอร์ ศาลากลาง เรือ และครัวต้องใช้',cook:'เอาของจากยุ้งไปทำในครัว โรงคั่ว และโรงขนมในระยะ เสร็จแล้วเก็บเข้ายุ้งให้ ยิ่งเลเวลสูงยิ่งทำได้ไวและทีละหลายที่',chief:'แบ่งงานให้ชาวไร่ทุกเกาะ กันของหนึ่งในสามไว้ให้แผงตลาด และเดินไปดูงานบ้านอาชีพในระยะ คนงานบ้านนั้นได้ EXP เพิ่ม'};
const doing=c=>c.wait>0&&c.st=='idle'?'พักอยู่ รองานใหม่':c.st=='drop'?'แบกของไปส่ง':c.st=='fetch'?{trader:'ไปรับของที่ยุ้ง',cook:'ไปหยิบของในยุ้ง'}[c.home.k]||'ไปเอาไม้ที่ยุ้ง':c.home.k=='trader'&&c.st=='work'?'หาบของไปขึ้นแผง':c.home.k=='cook'&&c.st=='work'?c.deal?.k?'ไปทำ'+GOODS[c.deal.k].n:'ไปเก็บของที่ทำเสร็จ'
  :c.home.k=='chief'&&c.st=='work'?{send:'ไปส่งออเดอร์',boat:'ไปขนของขึ้นเรือ',swap:'ไปขอเปลี่ยนออเดอร์'}[c.deal?.d]||'ไปดูงานที่'+nameAt(S.tiles.get(c.to)||c.home):c.st=='work'?(c.path.length?'กำลังเดินไปทำงาน':'กำลังทำงาน'):'อยู่แถวบ้าน';
/* is there anything of the right kind within this house's reach? */
function hasSite(t){
  const[x,y]=whereIs(t),R=reach(t);
  for(let v=y-R;v<=y+R;v++)for(let u=x-R;u<=x+R;u++)if(SITE[t.k](at(u,v),u,v,t))return true;
  return false;
}
const NOSITE={farmer:'ยังไม่มีแปลงผักในระยะ ปลูกผักใกล้บ้านนี้ก่อน',lumber:'ยังไม่มีต้นไม้ในระยะ วางป่าปลูกใกล้บ้านนี้ก่อน',wright:'ยังไม่มีอาคารอื่นในระยะ',fisher:'ยังไม่มีบ่อตกปลาในระยะ สร้างใกล้บ้านนี้ก่อน',herder:'ยังไม่มีเล้าไก่หรือคอกวัวในระยะ สร้างใกล้บ้านนี้ก่อน',trader:'ยังไม่มีแผงตลาดในระยะ สร้างใกล้บ้านนี้ก่อน',cook:'ยังไม่มีครัว โรงคั่ว หรือโรงขนมในระยะ สร้างใกล้บ้านนี้ก่อน',chief:'ยังไม่มีบ้านอาชีพอื่นในระยะ'};
/* one line for each worker of a house */
const people=t=>(t.w||[]).slice(0,crewOf(t)).map((w,i)=>{const l=levelOf(w),lo=5*(l-1)**2,hi=5*l**2,c=crew.find(c=>c.w===w);
  return`<div class="item"><canvas class="face" data-w="${t.k}:${stageOf(w)}"></canvas><div><b>${w.n} ${t.k=='chief'?i?'ผู้ช่วย':'หัวหน้า':STAGE[stageOf(w)]} Lv ${l}</b><span>${c?doing(c):''}</span><div class="lv"><i style="width:${l>9?100:(w.xp-lo)/(hi-lo)*100}%"></i></div></div></div>`}).join('');
const VIEW={
  job(){
    const t=P.ref;if(t.k=='chief')return chiefView(t);
    const warn=!hasSite(t)?NOSITE[t.k]:t.k=='wright'&&!D.own.has('barn')?'ช่างไม้ต้องมียุ้งฉางและไม้จากคนตัดไม้':t.k=='trader'&&!D.own.has('barn')?'พ่อค้าต้องมียุ้งฉางไว้ไปรับของ':t.k=='cook'&&!D.own.has('barn')?'แม่ครัวต้องมียุ้งฉางไว้ไปหยิบของ':'';
    return[nameAt(t),growing(t)+(warn?`<p class="warn">${warn}</p>`:'')+`<p>${JOBTIP[t.k]}</p><div class="seg"><span>ทำงานในระยะรอบบ้าน</span>${btn('range','ดูระยะ',true,'alt')}</div>`+people(t)
      +(t.k=='trader'?`<h3>เหลือไว้ในยุ้งอย่างละ</h3><div class="seg">${[0,5,10,20].map(n=>btn('hold:'+n,n+' ชิ้น',true,S.hold==n?'':'alt')).join('')}</div>`:'')
      +(t.k=='cook'?dishes(t):'')
      +(t.k=='farmer'?`<h3>ให้ปลูกอะไร</h3><div class="crops"><button data-a="crop:" class="${t.crop?'':'on'}">${pic('carrot')}<b>${headed()?'ตามหัวหน้าหมู่บ้าน':'ชนิดเดิม'}</b></button>${Object.keys(CROPS).filter((near=>k=>(open(CROPS[k])||S.seen?.[k])&&inSea(CROPS[k])&&(!CROPS[k].isle||near.has(CROPS[k].isle)))(kindsNear(t))).map(k=>`<button data-a="crop:${k}" class="${t.crop==k?'on':''}">${pic(k)}<b>${CROPS[k].n}</b></button>`).join('')}</div>`:'')
      +`<div class="row">${btn('spin','หมุน',true,'alt')}${btn('shift','ย้าย',true,'alt')}</div>`];
  },
  krathong(){
    return['งานลอยกระทง',`<canvas id="river"></canvas><div class="catch"><p>${partyNote||'เลือกกระทง แล้วลอยลงน้ำได้เลย'}</p></div>
      <div class="row picks">${KRA.map((k,i)=>`<button class="btn alt" data-a="style:${i}" aria-pressed="${kind==i}"><canvas data-k="${i}"></canvas>${k[0]}</button>`).join('')}</div>
      <div class="row">${btn('float','ลอยกระทง',true,'big hot')}${btn('lamp','ปล่อยโคม',true,'big')}</div>`];
  },
  fish(){
    const m={idle:'เหวี่ยงเบ็ดแล้วรอทุ่นกระตุก',wait:'รอปลากินเบ็ด',bite:'ปลากินเบ็ดแล้ว ดึงเลย',miss:'ปลาหลุดไป ลองใหม่ได้เลย',got:''}[F.st],f=FISH[F.k];
    return[nameAt(P.ref),`<canvas id="pond"></canvas><div class="catch">${F.st=='got'?`${pic(F.k)}<p><b>ได้${f.n}${F.n>1?' '+F.n+' ตัว':''}</b> ขายได้ ${f.v*F.n}${F.first?' ชนิดใหม่ ลงสมุดแล้ว':''}</p>`:`<p>${m}</p>`}</div>
      <div class="row">${F.st=='bite'?btn('pull','ดึงเบ็ด',true,'big hot'):btn('cast',F.st=='idle'?'เหวี่ยงเบ็ด':F.st=='wait'?'กำลังรอ':'เหวี่ยงอีกครั้ง',F.st!='wait','big')}</div><p>เจอแล้ว ${Object.keys(FISH).filter(k=>S.book[k]).length} จาก 12 ชนิด</p>`+growing(P.ref)+turnMove()];
  },
  book(){
    return['สมุดสะสม',BOOK.filter(b=>b[0]!='isle'||S.isles.length).map(([id,t,ks,gift])=>{const n=ks.filter(k=>S.book[k]).length;return`<section>${bar(t,n,ks.length)}<div class="book">${ks.map(k=>`<span class="${S.book[k]?'':'no'}">${pic(k)}<b>${S.book[k]?(CROPS[k]||GOODS[k]||FISH[k]).n:'ยังไม่เจอ'}</b></span>`).join('')}</div>${S.claim[id]?'<p>รับรางวัลแล้ว</p>':btn('claim:'+id,'ครบแล้วรับ '+gift.toLocaleString('th-TH'),n==ks.length)}</section>`}).join('')+'<p>รับรางวัลหมวดผัก ของแปรรูป และปลาครบ จะปลดล็อกช้างทอง</p>'];
  },
  fest(){
    const f=FEST[P.ref];
    return['วัน'+f.n,`<p>${f.d}</p><ul><li>ได้ของขวัญ ${200*(S.tier+1)}</li><li>ทุกออเดอร์ได้เงินเพิ่มครึ่งหนึ่งทั้งวัน</li><li>ความสุขเพิ่ม 10%</li></ul>${btn('party',f.go,true,'big')}`];
  },
  orders(){
    return['ออเดอร์',noBarn()+(docked()?`<p class="note">เรือจาก${townOf(S.boat)[0]}จอดรอเหมาของอยู่ ${btn('port','ไปดูเรือ')}</p>`:'')+(fest()?`<p class="note">วัน${FEST[fest()].n} ทุกออเดอร์ได้เงินเพิ่มครึ่งหนึ่ง</p>`:'')+S.orders.map((o,i)=>`<article><canvas class="face" data-f="${o.who}"></canvas><div><h3>${WHO[o.who]}</h3><p>${SAY[o.say]}</p><div class="wants">${wants(o.want)}</div><div class="row">${btn('send:'+i,'ส่งของ ได้ '+payOf(o).toLocaleString('th-TH'),has(o.want))}${btn('skip:'+i,'ขอเปลี่ยน',true,'alt')}</div></div></article>`).join('')
      +`<section><h3>ระดับต่อไป: ${S.tier+2} ${rank(S.tier+1)}</h3>${goalView()}${S.tier>3&&D.own.has('hall')?btn('hall','ไปศาลากลาง'):''}</section>`];
  },
  barn(){
    const ks=Object.keys(S.inv);
    return[(P.ref?nameAt(P.ref):'ยุ้งฉาง')+' '+held()+'/'+D.store,noBarn()+(D.store?`<div class="seg"><span>ผักที่เก็บ</span>${btn('keep:1','เข้ายุ้ง',true,S.keep?'':'alt')}${btn('keep:0','ขายเลย',true,S.keep?'alt':'')}</div>`:'')
      +(ks.length?ks.map(k=>`<div class="item two">${pic(k)}<div><b>${nameOf(k)}</b><span>มี ${S.inv[k]} ขายชิ้นละ ${money(price(k))} ${trend(k)}</span></div>${btn('sell1:'+k,'ขาย 1',true,'alt')}${btn('sell:'+k,'ขายหมด')}</div>`).join(''):'<p>ยังว่างอยู่ เก็บผักแล้วจะมาอยู่ที่นี่ ถ้ายุ้งเต็มจะขายให้เอง</p>')
      +(P.ref?growing(P.ref)+turnMove():'')];
  },
  fact(){
    const t=P.ref,q=t.q||[];
    return[nameAt(t),noBarn()+`<div class="queue">${q.length?q.map(b=>`<span>${pic(b.r)}<i data-end="${b.end}"></i></span>`).join(''):'<p>ยังไม่ได้สั่งทำอะไร ต่อคิวได้ 6 อย่าง</p>'}</div>`+(readyQ(t)?btn('collect','เก็บของที่เสร็จแล้ว'):'')
      +FACT[t.k].filter(a=>!GOODS[a[0]].isle||OWN.has(GOODS[a[0]].isle)).map(([k,w,sec,tier])=>S.tier<(tier||0)?`<div class="item off">${pic(k)}<div><b>${GOODS[k].n}</b><span>ต้องเป็น${TIERS[tier].n}</span></div></div>`
        :`<div class="item">${pic(k)}<div><b>${GOODS[k].n}</b><span>${Math.ceil(sec/perk(t,'quick'))} วินาที ขายได้ ${price(k)}</span><div class="wants">${wants(w)}</div></div>${btn('make:'+k,'ทำ',has(w)&&q.length<6)}</div>`).join('')
      +growing(t)+turnMove()];
  }
};
