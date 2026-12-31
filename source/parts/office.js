/* ---------- the headman's house and the cook's choice: panels ---------- */
const RULE={need:['ตามที่เมืองต้องการ','ปลูกของที่ออเดอร์ เรือ ศาลากลาง และครัวรออยู่ก่อน ที่เหลือปลูกของราคาดี'],cash:['เน้นทำเงิน','ปลูกผักที่กำไรดี สลับกันหลายชนิด'],same:['ชนิดเดิม','เก็บแล้วปลูกซ้ำเหมือนเดิม']};
const planName=i=>{const p=planOf(i);return RULE[p]?.[0]||'ปลูก'+CROPS[p].n};
const growable=o=>Object.keys(CROPS).filter(k=>(open(CROPS[k])||S.seen?.[k])&&inSea(CROPS[k])&&(!CROPS[k].isle||CROPS[k].isle==o.type));
const ownWay=()=>(D.spots.farmer||[]).map(i=>S.tiles.get(i)).filter(t=>t.crop);
function chiefView(t){
  const f=formOf(t),plots=ISL.map(()=>0),w=wanted(),miss=Object.keys(w).filter(k=>k!='wood'&&(S.inv[k]||0)<w[k]).sort((a,b)=>price(b)-price(a)).slice(0,8);
  for(const i of D.spots.soil||[]){const n=ISL.indexOf(GROUND.get(i));if(n>=0)plots[n]++}
  const own=ownWay();
  const did=S.did?.d==dayNo()&&S.did;
  return[nameAt(t),growing(t)+`<p>${JOBTIP.chief}</p>`+people(t)
    +`<h3>ทำแทนให้</h3>`+DUTY.map(([k,n,d],i)=>`<div class="item one ${i>f?'off':''}"><div><b>${n}</b><span>${i>f?'ทำได้ตั้งแต่ร่างที่ '+(i+1):d}</span></div>${i>f?'':btn('duty:'+k,S.duty[k]===false?'ปิดอยู่':'เปิดอยู่',true,S.duty[k]===false?'alt':'')}</div>`).join('')
    +(did?`<p>วันนี้ส่งออเดอร์ให้แล้ว ${did.n} ครั้ง ได้เงิน ${money(did.m)}</p>`:'')
    +(miss.length?`<h3>เมืองยังขาด</h3><div class="wants">${miss.map(k=>`<span class="want">${pic(k)}<b>${nameOf(k)}</b><i>${S.inv[k]||0}/${w[k]}</i></span>`).join('')}</div>`:'')
    +`<h3>แต่ละเกาะปลูกอะไร</h3>`+(own.length?`<div class="item one"><div><b>มี ${own.length} บ้านชาวไร่ปลูกตามที่ตั้งเอง</b><span>บ้านที่เหลือปลูกตามหัวหน้า</span></div>${btn('follow','ให้ทำตามทุกบ้าน',true)}</div>`:'<p>ชาวไร่ทุกบ้านปลูกตามนี้</p>')
    +ISL.map((o,i)=>ours(o)?`<div class="item one">${pic(o.mark?TYPE[o.type].crop:'house')}<div><b>${nameOfIsle(o)}</b><span>${planName(i)} <i class="nb">${plots[i]?plots[i]+' แปลง':'ยังไม่มีแปลง'}</i></span></div>${btn('plan:'+i,'เปลี่ยน',true,'alt')}</div>`:'').join('')
    +`<div class="seg"><span>ไปดูงานบ้านอื่นในระยะ</span>${btn('range','ดูระยะ',true,'alt')}</div>`+turnMove()];
}
Object.assign(VIEW,{
  plan(){
    const i=P.ref,o=ISL[i],now=planOf(i),many=ISL.filter(ours).length>1&&!CROPS[now]?.isle;
    return[nameOfIsle(o),Object.entries(RULE).map(([k,[n,d]])=>`<div class="item one"><div><b>${n}</b><span>${d}</span></div>${btn('rule:'+k,now==k?'ใช้อยู่':'เลือก',now!=k)}</div>`).join('')
      +`<h3>หรือปลูกชนิดเดียวทั้งเกาะ</h3><div class="crops">${growable(o).map(k=>`<button data-a="rule:${k}" class="${now==k?'on':''}">${pic(k)}<b>${CROPS[k].n}</b></button>`).join('')}</div>`
      +`<div class="row">${btn('office','กลับไปบ้านหัวหน้า',true)}${many?btn('ruleall','ใช้แบบนี้ทุกเกาะ',true,'alt'):''}</div>`];
  }
});
/* what one house of cooks makes. Nothing chosen: whatever the town needs */
const dishes=t=>`<h3>ให้ทำอะไร</h3><div class="crops"><button data-a="dish:" class="${t.mk?'':'on'}">${pic('stir')}<b>ตามที่เมืองต้องการ</b></button>${Object.keys(FACT).filter(f=>D.own.has(f)).flatMap(f=>FACT[f].filter(canMake)).map(([k])=>`<button data-a="dish:${k}" class="${t.mk==k?'on':''}">${pic(k)}<b>${GOODS[k].n}</b></button>`).join('')}</div>`;
Object.assign(DO,{
  duty(k){if(S.duty[k]===false)delete S.duty[k];else S.duty[k]=false},
  follow(){for(const t of ownWay())t.crop=null;toast('ชาวไร่ทุกบ้านจะปลูกตามหัวหน้าหมู่บ้าน')},
  plan(i){show('plan',+i)},
  rule(k){if(k=='need')delete S.plan[P.ref];else S.plan[P.ref]=k;lacks.at=0},
  ruleall(){const p=planOf(P.ref);ISL.forEach((o,i)=>{if(p=='need')delete S.plan[i];else S.plan[i]=p});toast('ทุกเกาะ: '+planName(P.ref))},
  office(){const i=D.spots.chief?.[0];if(i==null)$('panel').close();else show('job',S.tiles.get(i))},
  dish(k){P.ref.mk=k||null}
});
LOOKING.add('plan').add('office');
