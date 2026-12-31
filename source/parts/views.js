/* ---------- the town hall, new islands and the map ---------- */
const money=n=>n.toLocaleString('th-TH');
const pays=(t,a,b)=>`<div class="goal"><span>${t}</span><span>${money(Math.min(a,b))}/${money(b)}</span><div><i style="width:${Math.min(100,a/b*100)}%"></i></div></div>`;
const hallPic=(lv,cap,c='',most=lv)=>`<span class="${c}"><canvas class="pic" data-hall="${lv}" data-most="${most}"></canvas><b>${cap}</b></span>`; /* most: the tallest one beside it, so that they are drawn to one scale */
/* what the next level brings, so there is something to look forward to */
function brings(t){
  const lv=t+1,a=[];
  if(lv>5)a.push('ศาลากลางสูงขึ้นอีก 1 ชั้น');if(lv>2)a.push('ได้เลือกเกาะใหม่ 1 เกาะ');
  if(lv%5==0)a.push('ถนน สะพาน และโคมทั้งเมืองเปลี่ยนเป็น'+styled(lv/5).n);
  if(lv%10==0)a.push('ศาลากลางเปลี่ยนร่างเป็น'+hallLook(lv/10).n);
  return a;
}
const goalView=()=>{
  const n=TIERS[S.tier+1],G=S.goal;
  if(n)return bar('ชาวบ้าน',S.pop,n.pop)+bar('ส่งออเดอร์',S.sent,n.sent);
  if(!G)return'';
  return pays('เงิน',S.money,G.pay)+(Object.keys(G.want).length?`<div class="wants">${wants(G.want)}</div>`:'');
};
Object.assign(VIEW,{
  hall(){
    const lv=S.tier+1,form=(Math.floor(lv/10)+1)*10,early=!!TIERS[S.tier+1];
    return['ศาลากลาง',`<div class="forms">${hallPic(lv,'ตอนนี้ ระดับ '+lv,'now',form)}${hallPic(lv+1,'ระดับ '+(lv+1),'',form)}${hallPic(form,'ร่างใหม่ ระดับ '+form,lv+1<form?'no':'')}</div>
      <h3>เลื่อนเป็นระดับ ${lv+1} ${rank(S.tier+1)}</h3>${goalView()}
      ${early?'<p>ครบเมื่อไร เมืองเลื่อนระดับให้เอง</p>':`<div class="row">${btn('rise','เลื่อนระดับ',canRise(),'big')}${Object.keys(S.goal?.want||{}).length?btn('reask','ขอเปลี่ยนของ',true,'alt'):''}</div><p>เงินที่ต้องใช้ล็อกไว้แล้ว ไม่ขึ้นตามรายได้</p>`}
      <h3>ระดับ ${lv+1} จะได้</h3><ul>${brings(S.tier+1).map(a=>`<li>${a}</li>`).join('')}</ul>`+(P.ref?`<div class="row">${btn('spin','หมุน',true,'alt')}${btn('shift','ย้าย',true,'alt')}</div>`:'')];
  },
  isle(){
    const c=offers(),n=due();
    if(!c)return['เกาะใหม่',`<p>เลื่อนระดับเมืองครั้งหน้า จะได้เลือกเกาะใหม่อีก 1 เกาะ</p>${btn('close','กลับเมือง')}`];
    return['เลือกเกาะใหม่',`<p>เลือกได้ 1 จาก 3 เกาะ${n>1?` ตอนนี้เลือกได้ ${n} ครั้ง`:''}</p><div class="isles">`+c.map((q,i)=>{const y=TYPE[q.k],had=countOf(q.k);
      return`<button data-a="settle:${i}"><canvas data-isle="${i}"></canvas><div><b>${y.n}</b><span>${y.d}</span><span>ปลูก${CROPS[y.crop].n} ทำ${GOODS[y.good].n}</span>${had?`<span class="up">มีแล้ว ${had} เกาะ ของขายแพงขึ้น 10%</span>`:''}</div></button>`}).join('')+'</div>'];
  },
  land(){
    const c=LAND[S.land],n=due();
    return['ที่ดิน',(n?`<p class="note">เลือกเกาะใหม่ได้ ${n} เกาะ ${btn('pick','เลือกเกาะ')}</p>`:'')
      +(S.land<5?`<div class="item"><div><b>ขยายเกาะหลัก</b><span>กว้างขึ้นเป็น ${12+S.land*2}×${12+S.land*2} ช่อง</span></div>${btn('expand','ซื้อ '+money(c),S.money>=c)}</div>`:'')
      +(S.isle?'':`<div class="item"><div><b>เกาะตะวันออก</b><span>${S.tier<B.tier?'ซื้อได้เมื่อเป็น'+TIERS[B.tier].n:'12×12 ช่อง พร้อมสะพานข้าม'}</span></div>${btn('isle','ซื้อ '+money(B.cost),S.tier>=B.tier&&S.money>=B.cost)}</div>`)
      +`<p>ตอนนี้มีเงิน ${money(S.money)}</p><canvas id="map" data-v="${ISL.length}.${S.isle}"></canvas><div class="crops">${ISL.map((o,i)=>ours(o)?`<button data-a="fly:${i}">${pic(o.mark?TYPE[o.type].crop:'house')}<b>${nameOfIsle(o)}</b></button>`:'').join('')}</div>`
      +(n?'':`<p>เกาะใหม่มาทุกครั้งที่เมืองเลื่อนระดับ${S.tier<2?' ตั้งแต่ระดับ 3':''}</p>`)];
  },
  tier(){
    const lv=S.tier+1,n=TIERS[S.tier],u=Object.entries({...CROPS,...BUILD}).filter(([,o])=>o.tier==S.tier&&!o.one),got=due();
    return['ระดับ '+lv+' '+rank(S.tier),(D.own.has('hall')?`<div class="forms">${hallPic(lv-1,'เดิม','',lv)}${hallPic(lv,'ตอนนี้','now')}</div>`:'')
      +(n?`<p>ชาวบ้านมอบเงินขวัญถุง ${money(n.gift)}${u.length?' และปลดล็อกของใหม่':''}</p>`:'')+(u.length?`<div class="new">${u.map(([k,o])=>`<span>${pic(k)}<b>${o.n}</b></span>`).join('')}</div>`:'')
      +`<ul>${brings(S.tier).filter(a=>!a.includes('เกาะใหม่')).map(a=>`<li>${a}</li>`).join('')}${S.tier==1&&!D.own.has('hall')?'<li>สร้างศาลากลางได้แล้ว ฟรี</li>':''}${S.tier==B.tier&&!S.isle?'<li>เกาะตะวันออกเปิดขายแล้ว ดูได้ที่ปุ่ม “ที่ดิน”</li>':''}</ul>
      <div class="row">${got?btn('pick','เลือกเกาะใหม่',true,'big hot'):''}${S.tier==1&&!D.own.has('hall')?btn('goto:hall','สร้างศาลากลาง',true,'big'):btn('close','กลับเมือง',true,got?'alt':'big')}</div>`];
  },
  news(){
    const l=FRESH.filter(o=>o.v>(S.news||0)).reverse(),go=l.map(o=>o.go()).find(Boolean);
    return[l.length>1?'มีของใหม่ในเมือง':l[0]?.t||'เมืองสวนผัก',l.map(o=>`<section>${l.length>1?`<h3>${o.t}</h3>`:''}${o.h()}<ul>${o.l.map(s=>`<li>${s}</li>`).join('')}</ul></section>`).join('')
      +`<div class="row">${go?btn('goto:'+go[0],go[1],true,'big hot'):''}${btn('close','เล่นต่อ',true,go?'alt':'big')}</div>`];
  }
});
/* what came with each update; go is the building to start with, when there is none yet */
const newPics=(...l)=>`<div class="forms">${l.map(([k,f])=>`<span>${formPic(k,f)}<b>${FORMS[k]?.[f]||ALL[k].n}</b></span>`).join('')}</div>`;
const FRESH=[
  {v:2,t:'เมืองไม่มีเพดาน',h:()=>`<div class="forms">${hallPic(5,'ระดับ 5')}${hallPic(12,'ระดับ 12')}${hallPic(24,'ระดับ 24')}</div>`,go:()=>!D.own.has('hall')&&S.tier>0&&['hall','สร้างศาลากลาง'],
    l:['สร้างศาลากลางฟรี แล้วเลื่อนระดับเมืองต่อได้เรื่อยๆ','แต่ละระดับได้เลือกเกาะใหม่ 1 เกาะ มีผักและของขายเฉพาะเกาะ','ทุก 5 ระดับ ถนนกับโคมทั้งเมืองเปลี่ยนแบบ ทุก 10 ระดับ ศาลากลางเปลี่ยนร่าง']},
  {v:3,t:'ตลาดเปิดแล้ว',h:()=>newPics(['stall',0],['stall',2],['trader',1]),go:()=>!D.own.has('stall')&&S.pop>=BUILD.stall.pop&&['stall','สร้างแผงตลาด'],
    l:['วางของบนแผงตลาด ลูกค้าเดินมาซื้อเอง ได้ราคาดีกว่าขายในยุ้ง','ราคาขึ้นลงทุกวัน และมีของขายดีวันละอย่าง ราคาสองเท่า','บ้านพ่อค้าหาบของจากยุ้งไปขึ้นแผงให้เอง','เรือจากเมืองอื่นมาเหมาของที่ท่าเรือเกาะหลัก แตะที่เรือเพื่อขนของ']},
  {v:4,t:'เมืองเดินเองได้แล้ว',h:()=>newPics(['chief',1],['cook',0],['cook',1]),go:()=>!D.own.has('chief')&&S.pop>=BUILD.chief.pop?['chief','สร้างบ้านหัวหน้า']:!D.own.has('cook')&&S.pop>=BUILD.cook.pop&&['cook','สร้างบ้านแม่ครัว'],
    l:['บ้านหัวหน้าหมู่บ้านแบ่งงานให้ชาวไร่ทุกเกาะ ตั้งได้ว่าเกาะไหนปลูกอะไร','หัวหน้าช่วยส่งออเดอร์ที่ของครบ พอเปลี่ยนร่างจะขนของขึ้นเรือและเปลี่ยนออเดอร์ที่ทำไม่ได้ให้ด้วย ปิดทีละอย่างได้','บ้านแม่ครัวเอาของจากยุ้งไปทำของแปรรูป แล้วเก็บกลับเข้ายุ้งให้เอง']},
  {v:5,t:'ทุกอาคารเปลี่ยนร่างได้',h:()=>newPics(['mill',0],['mill',1],['mill',2],['mill',3]),go:()=>0,
    l:['อาคารอีก 17 ชนิด เช่น ตึก ร้าน ครัว เล้าไก่ บ่อน้ำ มี EXP และเปลี่ยนร่างได้แล้ว','ร่างสุดท้ายเลือกได้ 2 สาย หน้าตาและประโยชน์ต่างกัน เปลี่ยนสายทีหลังได้','หลังร่างสุดท้ายยังเก็บดาวต่อได้เรื่อยๆ ตึกกับบ้านบางสายสูงขึ้นอีกตามดาว','บ้านชนิดและร่างเดียวกัน 4 หลังติดกันเป็นสี่เหลี่ยม 2×2 จะรวมเป็นตึกใหญ่ อยู่ได้เพิ่มอีกครึ่งหนึ่ง']}];
/* small pictures: the hall at any level, and an island before it is chosen */
function hallIcon(c,lv,most=lv){
  const w=c.width=c.clientWidth*2||220,h=c.height=c.clientHeight*2||184,z=(h-8)/(hallH(most)+46);
  noon(()=>{const o=HALL;g=c.getContext('2d');g.setTransform(z,0,0,z,w/2,h-36*z-4);OX=OY=0;HALL=lv;hush(()=>{shade(30);thing('hall',0,0)});HALL=o;g=main});
}
const drafts=new Map;
function draft(q){ /* the island on offer, as it will look on its first day */
  const id=[q.cx,q.cy,q.k,q.s].join();let c=drafts.get(id);if(c)return c;
  const o=island(q.cx,q.cy,slotAt(q.cx),slotAt(q.cy),12,12,q.k,shape(q.s),{k:q.k,cx:q.cx,cy:q.cy,s:q.s}),things=plan(o),keepG=glows;
  o.demo=true;o.bare=[];o.roads=[];o.sig='d';for(const[i,t]of things)if(t.k=='road')o.roads.push([KX(i),KY(i)]);
  c=document.createElement('canvas');c.width=(o.box[2]+120)*.5;c.height=(o.box[3]+170)*.5;const q2=BQ;BQ=1;glows=[];
  noon(()=>hush(()=>{
    bake(o,things);g=c.getContext('2d');g.setTransform(.5,0,0,.5,(60-o.box[0])*.5,(130-o.box[1])*.5);OX=OY=0;g.drawImage(haloOf(o),o.box[0]-100,o.box[1]-100,o.box[2]+200,o.box[3]+200);g.drawImage(o.bed.c,o.box[0],o.box[1],o.box[2],o.box[3]);
    const l=[...things].filter(([,t])=>t.k!='road').map(([i,t])=>({x:KX(i),y:KY(i),t})).sort((a,b)=>a.x+a.y-b.x-b.y);
    OX=o.x0;OY=o.y0;landmark(o.type);
    for(const{x,y,t}of l){OX=x;OY=y;if(t.k=='soil')SP.soil(t.c,1,.3);else if(SP[t.k])thing(t.k,hash(x,y,5),0)}OX=OY=0;g=main;
  }));
  bedPx-=o.bed.px;BQ=q2;glows=keepG;if(drafts.size>12)drafts.clear();drafts.set(id,c);return c;
}
function isleIcon(c,i){
  const q=offers()?.[i];if(!q)return;const w=c.width=c.clientWidth*2||320,h=c.height=c.clientHeight*2||230,p=c.getContext('2d'),im=draft(q),e=p.createLinearGradient(0,0,0,h),z=Math.min(w/im.width,h/im.height)*1.12;
  e.addColorStop(0,'#8fd6d0');e.addColorStop(1,'#5fb2be');p.fillStyle=e;p.fillRect(0,0,w,h);p.drawImage(im,(w-im.width*z)/2,(h-im.height*z)/2,im.width*z,im.height*z);
}
/* every island from above; tap one to go there */
let mapFit=null;
function drawMap(c){
  const w=c.width=c.clientWidth*2||640,h=c.height=c.clientHeight*2||400,q=c.getContext('2d');let a=1e9,b=1e9,d=-1e9,f=-1e9;
  for(const o of ISL){a=Math.min(a,o.box[0]);b=Math.min(b,o.box[1]-60);d=Math.max(d,o.box[0]+o.box[2]);f=Math.max(f,o.box[1]+o.box[3])}
  const z=Math.min(w/(d-a),h/(f-b))*.96,ox=w/2-(a+d)/2*z,oy=h/2-(b+f)/2*z;mapFit=[z,ox,oy];
  q.fillStyle='#74c4c8';q.fillRect(0,0,w,h);q.setTransform(z,0,0,z,ox,oy);q.lineJoin='round';
  const coast=(o,k,dy)=>{q.beginPath();for(const p of o.path)q.lineTo((p[0]+p[2]*k-p[1]-p[3]*k)*32,(p[0]+p[2]*k+p[1]+p[3]*k)*16+dy);q.closePath()};
  q.strokeStyle='#a8743f';q.lineWidth=18;for(const s of SPANS){const m=s.down?[s.v+.5,s.a,s.v+.5,s.a+s.n]:[s.a,s.v+.5,s.a+s.n,s.v+.5];q.beginPath();q.moveTo((m[0]-m[1])*32,(m[0]+m[1])*16);q.lineTo((m[2]-m[3])*32,(m[2]+m[3])*16);q.stroke()}
  for(const o of ISL){const t=TYPE[o.type],on=ours(o);q.globalAlpha=on?1:.45;q.fillStyle=q.strokeStyle='#f3ddab';q.lineWidth=46;coast(o,.3,16);q.fill();q.stroke();q.fillStyle=t.g[0];coast(o,0,0);q.fill();
    if(on)for(const i of o.items||[])if(i.t&&ALL[i.t.k]?.h>40){q.fillStyle=ALL[i.t.k].c;q.beginPath();q.arc((i.x-i.y)*32,(i.x+i.y+1)*16-10,17,0,7);q.fill()}
    if(o.mark){q.fillStyle='#fff6e3';q.beginPath();q.arc((o.x0-o.y0)*32,(o.x0+o.y0+3)*16-16,44,0,7);q.fill();q.fillStyle=CROPS[t.crop].c;q.beginPath();q.arc((o.x0-o.y0)*32,(o.x0+o.y0+3)*16-16,32,0,7);q.fill()}}
  q.globalAlpha=1;q.strokeStyle='#e2654a';q.lineWidth=5/z;q.strokeRect(cam.x-W/2/cam.z,cam.y-H/2/cam.z,W/cam.z,H/cam.z);q.setTransform(1,0,0,1,0,0);
}
function mapTap(e){
  const c=e.target,r=c.getBoundingClientRect(),[z,ox,oy]=mapFit||[1,0,0],x=((e.clientX-r.left)*c.width/r.width-ox)/z,y=((e.clientY-r.top)*c.height/r.height-oy)/z;let best=null,d=1e9;
  for(const o of ISL){const v=Math.hypot(x-(o.mx-o.my)*32,(y-(o.mx+o.my)*16)*2);if(ours(o)&&v<d){d=v;best=o}}
  if(best&&d<900){$('panel').close();flyTo(best);toast(nameOfIsle(best))}
}
