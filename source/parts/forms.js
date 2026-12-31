/* ---------- panels about growing ----------
   growing(t) is the strip every panel of a building carries: its four looks, how far it is, what it gives now and next.
   fork is the choice between the two lines, ready is the list of everything waiting to change. */
function formIcon(c,k,q,l=0,four=false,alone=false){ /* one look. The looks of one kind share a scale, so that growing shows */
  const cw=c.clientWidth||120,ch=c.clientHeight||92,w=c.width=cw*2,h=c.height=ch*2,tall=i=>four?highOf2(k,i,0):highOf(k,i,0);
  const top=alone?tall(q):Math.max(...[0,1,2,3].map(tall)),z=2*Math.min(four?1.4:ch>110?2.1:1.7,(ch-4)/(top+(four?66:32)),cw/(four?142:76));
  noon(()=>{g=c.getContext('2d');g.setTransform(z,0,0,z,w/2,h-(four?68:36)*z);OX=OY=0;hush(()=>{STARS=l;if(four)bigThing(k,q,0);else{sq('#b3d57c');ground(k,3,4);FORM=q;thing(k,0,0)}});g=main});
}
const formPic=(k,q,four,alone)=>`<canvas class="pic" data-i="${k}" data-form="${q}"${four?' data-four="1"':''}${alone?' data-alone="1"':''}></canvas>`;
/* what a building, or all four homes of a block, would give with that look */
function tellsOf(t,q){
  const u=unitOf(t);if(u.length<2)return tells(t.k,q,starsOf(t));
  return Object.keys(PERK[t.k]).map(w=>TELL[w](w=='cap'?u.reduce((n,o)=>n+Math.round(perkOf(o.k,w,q,starsOf(o))),0)*1.5:u.reduce((n,o)=>n+perkOf(o.k,w,q,starsOf(o)),0))).filter(Boolean);
}
const chips=(t,l)=>l.length?`<div class="gets"><b>${t}</b>${l.map(s=>`<span>${s}</span>`).join('')}</div>`:'';
const HOW={barn:'เมื่อเก็บของเข้ายุ้ง',stall:'เมื่อขายของได้',kitchen:'เมื่อทำของเสร็จ',roaster:'เมื่อทำของเสร็จ',bakery:'เมื่อทำของเสร็จ',coop:'เมื่อเก็บไข่',cow:'เมื่อเก็บนม',fishing:'เมื่อตกปลาได้'};
const howOf=k=>`EXP ขึ้น${JOB[k]?'เมื่อคนงานทำงาน':BIG4[k]?'เองเมื่อเมืองมีคนอยู่เกินครึ่ง':HOW[k]||'เองเรื่อยๆ'}${k=='wright'?'':' ช่างไม้ช่วยเร่งได้'}`;
function growing(t){
  const k=t.k,f=formOf(t),q=lookOf(t),b=blockOf(t),u=unitOf(t),best=u.reduce((a,o)=>(o.xp||0)/goalOf(o)>(a.xp||0)/goalOf(a)?o:a),busy=u.some(o=>EV.has(o)||QUEUED.has(o)),now=tellsOf(t,q),l=starCount(t);
  const seenIt=i=>i<=f||f>1; /* the two lines stay a surprise until there is a choice to make */
  return`<div class="forms">${FORMS[k].map((n,i)=>`<span class="${i==q?'now':seenIt(i)?'':'no'}">${formPic(k,i,b)}<b>${seenIt(i)?n:'???'}</b></span>`).join('')}</div>`
    +(busy?'<p class="note">กำลังเปลี่ยนร่าง</p>':readyIn(t)?`<div class="row">${f?btn('fork','เลือกร่างต่อไป',true,'big hot'):btn('evolve','เปลี่ยนร่างเลย',true,'big hot')}</div>`
      :bar(f<2?'EXP ร่างต่อไป':l?`ดาว ${l} ดวง EXP ดวงต่อไป`:'EXP ดาวดวงแรก',Math.floor(best.xp||0),goalOf(best)))
    +chips('ตอนนี้',now)+(f?'':chips('ร่างต่อไป',tellsOf(t,1).filter(s=>!now.includes(s))))
    +(f==1?'<p>ร่างสุดท้ายเลือกได้ 2 สาย</p>':'')
    +(f>1?`<div class="seg"><span>${JOB[k]?'ดาวแต่ละดวงทำให้คนงานไวขึ้น 3%':'ดาวแต่ละดวงเพิ่มผลของอาคาร 5%'} เก็บได้ไม่จำกัด</span>${busy?'':btn('fork','ดูอีกสาย',true,'alt')}</div>`:'')
    +`<p>${howOf(k)}</p>`;
}
/* which panel opens for a tap. Anything that grows has one */
const panelOf=t=>t.k=='hall'?'hall':JOB[t.k]?'job':t.k=='stall'?'stall':t.k=='fishing'?'fish':FACT[t.k]?'fact':t.k=='barn'?'barn':EVO[t.k]?'grown':'';
const groupsOf=l=>{const m=new Map;for(const t of l){const id=t.k+'.'+formOf(t)+(blockOf(t)?'.4':'');m.has(id)?m.get(id).push(t):m.set(id,[t])}return[...m].sort((a,b)=>formOf(a[1][0])-formOf(b[1][0])||b[1].length-a[1].length)};
const readyNow=()=>D.ready.filter(readyIn);
Object.assign(VIEW,{
  grown(){
    const t=P.ref,b=blockOf(t);
    return[titleOf(t),(b?`<p class="note">${nameAt(t)} 4 หลังรวมกันเป็น${BIG4[t.k]} อยู่ได้เพิ่มอีกครึ่งหนึ่งของเดิม</p>`:'')+growing(t)
      +(BIG4[t.k]&&!b?`<p>วาง${ALL[t.k].n}ร่างเดียวกัน 4 หลังติดกันเป็นสี่เหลี่ยม 2×2 จะรวมเป็น${BIG4[t.k]} อยู่ได้เพิ่มอีกครึ่งหนึ่ง</p>`:'')
      +(t.k=='shop'?`<p>ร้านทุกหลังรวมกัน ตอนนี้ของขายแพงขึ้น ${pct(D.price-1)} ยิ่งมีหลายหลัง แต่ละหลังยิ่งเพิ่มน้อยลง</p>`:'')
      +(t.k=='well'?`<div class="seg"><span>วางแปลงผักไว้ในระยะ</span>${btn('range','ดูระยะ',true,'alt')}</div>`:'')
      +`<div class="row">${TURNS[t.k]?btn('spin','หมุน',true,'alt'):''}${btn('shift',b?'ย้าย 1 หลัง':'ย้าย',true,'alt')}</div>`];
  },
  fork(){
    const t=P.ref,f=formOf(t),cost=swapCost(t),b=blockOf(t),on=f>1?lookOf(t):0;
    return[f>1?'เปลี่ยนสาย':'เลือกร่างต่อไป',`<p>${f>1?'ดาวกับ EXP อยู่ครบ จ่ายแค่ค่าต่อเติม':nameAt(t)+'โตต่อได้ 2 สาย เลือกแล้วเปลี่ยนทีหลังได้'}</p><div class="ways">`
      +[2,3].map(q=>`<div class="${on==q?'now':''}">${formPic(t.k,q,b)}<b>${FORMS[t.k][q]}</b><ul>${tellsOf(t,q).map(s=>`<li>${s}</li>`).join('')}</ul>${on==q?btn('','ใช้อยู่',false):btn('into:'+(q-2),on?'เปลี่ยน '+money(cost):'เลือก',!on||S.money>=cost)}</div>`).join('')
      +`</div><div class="row">${btn('later',f>1?'กลับ':'ไว้ทีหลัง',true,'alt')}</div>`];
  },
  ready(){
    const l=readyNow(),gs=groupsOf(l),easy=l.filter(t=>!formOf(t));
    return['พร้อมเปลี่ยนร่าง',!l.length?`<p>เปลี่ยนครบทุกหลังแล้ว</p>${btn('close','กลับเมือง')}`
      :(easy.length>1&&gs.length>1?`<div class="row">${btn('everyone',`เปลี่ยน ${easy.length} หลังที่ไม่ต้องเลือก`,true,'big hot')}</div>`:'')
      +gs.map(([id,a])=>{const t=a[0],k=t.k,f=formOf(t),four=blockOf(t);
        return`<div class="item grp">${formPic(k,f,four,true)}<div><b>${four?BIG4[k]:FORMS[k][f]}</b><span>${a.length} หลัง ${f?'เลือกสาย':'เป็น'+FORMS[k][1]}</span></div><div class="two">${f?btn('group:'+id+'.0',FORMS[k][2])+btn('group:'+id+'.1',FORMS[k][3]):btn('group:'+id+'.0',a.length>1?'เปลี่ยนทั้งหมด':'เปลี่ยน')}</div></div>`}).join('')];
  }
});
Object.assign(DO,{
  fork(){show('fork',P.ref)},later(){show(panelOf(P.ref),P.ref)},
  evolve(){const t=P.ref;$('panel').close();evolve(...whereIs(t),t)},
  into(v){
    const t=P.ref,cost=swapCost(t);if(unitOf(t).some(q=>EV.has(q)||QUEUED.has(q)))return;
    if(formOf(t)<2){$('panel').close();return evolve(...whereIs(t),t,+v)}
    if(+v==(t.b||0)||S.money<cost)return;S.money-=cost;$('panel').close();const b=blockOf(t);turnInto(unitOf(t),+v);flyIn(...(b?[b.x,b.y]:whereIs(t)),t);fx('rise');
  },
  group(v){
    const a=v.split('.'),b=+a.pop(),id=a.join('.'),gs=groupsOf(readyNow()),g1=gs.find(o=>o[0]==id);if(!g1)return;
    if(gs.length<2)$('panel').close();evolveAll(g1[1],b);
  },
  everyone(){const l=readyNow().filter(t=>!formOf(t));$('panel').close();if(l.length)evolveAll(l,0)}
});
for(const k of['fork','later'])LOOKING.add(k);
