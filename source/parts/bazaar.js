/* ---------- stalls, the pier and the boat: pictures ---------- */
const colourOf=k=>(CROPS[k]||GOODS[k]||FISH[k]).c;
let WARES=null; /* what lies on the stall being drawn, as [colour, 1 to 3] */
const SAMPLE=[['#ec8436',3],['#dc4b3c',3],['#7cb655',3],['#efb734',2],['#8a5aa8',3],['#e98bab',3],['#d9702b',2],['#3f8a4c',3]];
const waresOf=t=>(t.s||[]).map(b=>[colourOf(b.k),Math.max(1,Math.ceil(b.n/stackOf(t)*3))]);
function heap(x,y,z,r,[c,m]){ /* a basket of something; the pile shrinks as it sells */
  dot(x,y,z+1.6,r,'#8a5a3c',.52);dot(x,y,z+2.4,r*.84,tint(c,-.3),.5);const px=X(x,y),py=Y(x,y,z+3),q=r*.44;
  for(const[a,b]of[[[-.5,.1],[.5,.1],[0,.36]],[[-.5,-.1],[.5,-.1],[-.24,.4],[.3,.36]],[[-.6,-.05],[.6,-.05],[-.3,.36],[.34,.34],[-.24,-.62],[.28,-.6],[.02,-1.05]]][m-1])puff(px+a*r,py+b*r*.7,q,c);
}
/* the other line: a night market under strings of lamps */
function nightMarket(w){
  shade(32);box(.02,.02,.98,.98,0,2.4,'#a493a6','#8f7f93','#6b5c74');for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)poly('#b7a7b6',[.02+i*.24,.02+j*.24,2.5],[.26+i*.24,.02+j*.24,2.5],[.26+i*.24,.26+j*.24,2.5],[.02+i*.24,.26+j*.24,2.5]);
  for(const a of[.1,.5,.9])line('#5b4a66',2.4,[a,.1,2],[a,.1,28]);box(.08,.16,.92,.38,2,13,'#d9a26e','#a8714b','#7c5140');
  [.22,.5,.78].forEach((x,i)=>w[3+i]&&heap(x,.27,13,5.4,w[3+i]));for(const a of[.1,.5,.9])line('#5b4a66',2.4,[a,.42,2],[a,.42,27]);
  hip(.08,.06,.49,.44,27,16,'#7a67a8','#59488a');hip(.51,.06,.92,.44,27,16,'#e2654a','#b8472f');for(const a of[.285,.715])spike(a,.25,42,3);for(const a of[.285,.715])redLamp(a,.48,20,'#f6bd4b');
  [[.2,'#2f8f94'],[.5,'#e98bab'],[.8,'#f0b443']].forEach(([x,c],i)=>{box(x-.125,.66,x+.125,.88,2,10,'#e6bb84',c,tint(c,-.25));poly('#fff6e3',[x-.125,.881,8],[x+.125,.881,8],[x+.125,.881,10],[x-.125,.881,10]);w[i]&&heap(x,.77,10,5.4,w[i])});
  for(const a of[.04,.96])line('#5b4a66',2.2,[a,.95,2],[a,.95,34]);bulbs([.04,.95,34],[.1,.1,29],6,4);bulbs([.96,.95,34],[.9,.1,29],6,4);bulbs([.04,.95,34],[.96,.95,34],10,8);
  glow(.5,.85,20,58);glow(.28,.48,20,34);glow(.72,.48,20,34);
}
SP.stall=()=>{
  if(FORM>2)return nightMarket(WARES||SAMPLE);const f=FORM,w=WARES||SAMPLE,n=[2,3,4][f],z=f>1?3:0,top=z+[30,33,34][f],post=['#a8834e','#94603f','#a8452f'][f],[a1,a2]=[['#e2654a','#fff6e3'],['#2f8f94','#fff6e3'],['#c4553f','#f6bd4b']][f],r=[7,5.6,4.7][f],xs=[[.3,.7],[.23,.5,.77],[.19,.4,.6,.81]][f];
  shade([25,29,32][f]);if(f>1)box(.02,.02,.98,.98,0,3,'#efe4d4','#d8cab6','#b9aa96');
  for(const a of[.1,.9])line(post,[2.6,3,3.6][f],[a,.12,z],[a,.12,top+4]);
  box(.16,.14,.46,.34,z,z+10,'#e0b985','#b98054','#94603f');box(.54,.16,.82,.34,z,z+6,'#d9a26e','#a8714b','#7c5140');
  for(const a of[.1,.9])line(post,[2.6,3,3.6][f],[a,.5,z],[a,.5,top-3]);
  box(.06,.42,.94,.67,z,z+13,'#d9a26e','#a8714b','#7c5140');xs.forEach((x,i)=>w[n+i]&&heap(x,.545,z+13,r,w[n+i]));
  box(.06,.67,.94,.94,z,z+7,'#e6bb84','#c08a58','#94603f');if(f)for(let i=0;i<5;i++)poly(i%2?a2:a1,[.07+i*.172,.945,z+7],[.242+i*.172,.945,z+7],[.242+i*.172,.945,z+1],[.07+i*.172,.945,z+1]);
  xs.forEach((x,i)=>w[i]&&heap(x,.805,z+7,r,w[i]));
  if(f<2){ /* striped cloth, scalloped along the front */
    const k=f?8:6,s=.92/k;for(let i=0;i<k;i++){const a=.04+i*s;poly(i%2?a2:a1,[a,.02,top+7],[a+s,.02,top+7],[a+s,.56,top-4],[a,.56,top-4]);const x=X(a+s/2,.56),y=Y(a+s/2,.56,top-4);g.fillStyle=C(tint(i%2?a2:a1,-.16));g.beginPath();g.ellipse(x,y,s*17,4.4,.46*M,0,3.142);g.fill()}
    if(f)for(const a of[.04,.96])dot(a,.02,top+8,2.2,'#f3cb62');
  }else{
    gable(.02,0,.98,.58,top+1,17,a1,'#8a3b2b','#f3c23f','#ffdc73');
    for(const[a,b]of[[1.07,.65],[-.07,.65]])line('#f3c23f',2.4,[a,b,top-4],[a+(a>.5?.06:-.06),b+.03,top+3]);for(const a of[-.05,1.05])line('#f3c23f',2.2,[a,.29,top+17],[a,.29,top+25]);
    for(let i=0;i<6;i++)dot(.1+i*.16,.66,top-7-Math.sin(i/5*3.14)*3,1.9,lit?'rgb(255,226,140)':['#fff0c4','#f08aa5','#8ad3da'][i%3]);
  }
  glow(.5,.8,16,[34,42,54][f]);
};
/* the pier stands on the shore of the main island, below its western corner */
function pierArt(){
  for(const y of[.9,1.9,2.9,3.8])for(const x of[.06,.56])line('#6b4636',3.8,[x,y,-26],[x,y,-6]);
  box(.02,-.12,.6,.36,-12,-3,'#e0b985','#b98054','#94603f');box(0,.36,.62,4,-12,-9,'#d9a26e','#a8714b','#7c5140');
  for(let i=0;i<14;i++)line('#b07a4c',1.1,[.03,.5+i*.26,-9],[.59,.5+i*.26,-9]);
  box(.32,.62,.56,.9,-9,0,'#e0b985','#c08a58','#94603f');box(.32,.95,.52,1.18,-9,-2,'#e0b985','#c08a58','#94603f');puff(X(.44,.76),Y(.44,.76,2),5,'#8ac067',.7);
  line('#5b4a66',2.4,[.56,3.86,-9],[.56,3.86,20]);dot(.56,3.86,24,4.8,lit?'rgb(255,226,140)':'#fff0c4');dot(.56,3.86,28,4.2,'#5b4a66',.45);glow(.56,3.86,20,52);
}
/* a rice barge with a rounded roof. full: how much of what it came for is aboard, 0 to 1 */
function boatArt(flag,full,bob,cols){
  const Z=bob-22,n=14,w=t=>.47*Math.sqrt(Math.max(0,1-Math.abs(t)**3.6)),rim=t=>Z+10+10*Math.abs(t)**3.4,low=t=>Z-3+12*Math.abs(t)**6,side=(k,f)=>Array.from({length:n+1},(_,i)=>{const t=i/n*2-1;return[k*w(t),t*1.6,f(t)]});
  blur(X(0,0),Y(0,0,-24),70,34,'20,60,90',.4);
  poly('#8a4a33',...side(-1,rim),...side(1,rim).reverse());poly('#d9a26e',...side(-.84,t=>rim(t)-4),...side(.84,t=>rim(t)-4).reverse());
  const crates=[[-.32,.72],[-.02,.72],[-.32,1],[-.02,1],[-.18,.86]],m=Math.round(full*5);
  /* roof: woven bamboo over hoops */
  const a0=-1.12,a1=.5,hoop=(y,a)=>[.39*Math.cos(a),y,Z+7+21*Math.sin(a)];
  for(let i=8;i>=0;i--){const u=i/9*Math.PI,v=(i+1)/9*Math.PI,c=(u+v)/2;poly(tint('#d8b062',.24*Math.sin(c)-.24*Math.cos(c)),hoop(a0,u-.02),hoop(a1,u-.02),hoop(a1,v),hoop(a0,v))}
  for(const y of[-1.1,-.7,-.3,.1,.48]){g.strokeStyle=C('#94713a');g.lineWidth=1.5;g.beginPath();for(let i=0;i<=10;i++){const p=hoop(y,i/10*Math.PI*.86);g.lineTo(X(p[0],p[1]),Y(...p))}g.stroke()}
  poly('#5b3a2c',...Array.from({length:11},(_,i)=>hoop(a1,i/10*Math.PI)));dot(-.02,a1,Z+20,3.2,lit?'rgb(255,214,120)':'#e2654a',1.2);glow(0,a1+.1,Z+18,44);
  for(let i=0;i<m;i++){const[x,y]=crates[i],z=Z+7+(i>3?9:0);box(x,y,x+.26,y+.24,z,z+8,'#e0b985','#c08a58','#94603f');puff(X(x+.13,y+.12),Y(x+.13,y+.12,z+9),4.6,cols[i%cols.length],.75)}
  g.save();g.translate(X(.2,1.26),Y(.2,1.26,Z+10));const ox=OX,oy=OY;OX=OY=0;villager({c:flag,hat:true});OX=ox;OY=oy;g.restore();
  face3('#a85a3a',.22,-.24,1.4,...side(1,rim),...side(.74,low).reverse());line('#f3cb62',2.2,...side(1,rim));line('#7c3f2a',1.4,...side(.93,t=>rim(t)-5));
  line('#7c5140',2.2,[0,-1.36,Z+15],[0,-1.36,Z+50]);const p=sway(3,2.4),x=X(0,-1.36),y=Y(0,-1.36,Z+50);g.fillStyle=C(flag);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y+p,x+19,y+5);g.quadraticCurveTo(x+9,y+9+p,x,y+11);g.fill();
}
const loadOf=b=>{let a=0,c=0;for(const k in b.want){a+=Math.min(b.want[k],b.got[k]||0);c+=b.want[k]}return c?a/c:0};
function portArt(front){ /* called twice: a boat still far down the channel is in front of the bridge that crosses it */
  const f=boatAt(),y=PORT.y+26*f;if(f!=null&&y>29.6==front&&seen(PORT.x,y,200))shipArt(f,y);
  if(!front&&boatOpen()&&seen(1,22,220))stick(picture('pier',300,60,110,1e9,pierArt),(1-20)*32,(1+20)*16);
}
function shipArt(f,y){
  OX=PORT.x;OY=y;const o=g.globalAlpha,b=S.boat;g.globalAlpha=Math.min(1,(1-f)*6);
  g.strokeStyle=C('#ffffff');for(let i=0;i<2;i++){const q=still?.5:(T*.22+i/2)%1;g.globalAlpha=(1-q)*.5*Math.min(1,(1-f)*6);g.lineWidth=2.4*(1-q)+.6;g.beginPath();g.ellipse(X(0,0),Y(0,0,-24),52+q*(f>0?46:16),22+q*(f>0?20:8),-.46,0,7);g.stroke()}
  g.globalAlpha=Math.min(1,(1-f)*6);boatArt(townOf(b)[1],loadOf(b),still?0:Math.sin(T*1.3)*1.1,Object.keys(b.want).map(colourOf));
  if(cam.z>=FAR&&docked()&&Object.keys(b.want).some(k=>boatNeed(k)&&S.inv[k])){const z=26+(still?0:Math.sin(T*3)*2);dot(0,-.4,z,12,'#fff6e3');dot(0,-.4,z,7.6,'#f6bd4b');dot(0,-.4,z,4.6,'#d9952a');dot(0,-.4,z,3.2,'#ffe08a')}
  g.globalAlpha=o;OX=OY=0;
}
function shipIcon(c){
  const b=S.boat;if(!b?.want)return;const w=c.width=c.clientWidth*2||640,h=c.height=c.clientHeight*2||300,z=h/128;
  noon(()=>hush(()=>{g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);const e=g.createLinearGradient(0,0,0,h);e.addColorStop(0,'#9be3d6');e.addColorStop(1,'#4fa9b8');g.fillStyle=e;g.fillRect(0,0,w,h);
    g.setTransform(z,0,0,z,w/2,h*.56);g.fillStyle='#ffffff';for(let i=0;i<16;i++){g.globalAlpha=.28;g.fillRect((hash(i,3)-.5)*w/z,(hash(i,4)-.5)*120,16+hash(i,5)*22,2)}g.globalAlpha=1;OX=OY=0;boatArt(townOf(b)[1],loadOf(b),6,Object.keys(b.want).map(colourOf));g=main}));
}

/* ---------- stalls, traders and the boat: panels ---------- */
/* how today's price differs from the usual one */
const trend=k=>{const r=rate(k);return r>1.04?`<em class="up">${Math.round(r*100-100)}%</em>`:r<.96?`<em class="dn">${Math.round(100-r*100)}%</em>`:''};
const turnMove=()=>`<div class="row">${btn('spin','หมุน',true,'alt')}${btn('shift','ย้าย',true,'alt')}</div>`;
Object.assign(VIEW,{
  stall(){
    const t=P.ref,q=t.s||[],hot=S.hot?.d==dayNo()&&S.hot.k,ks=Object.keys(S.inv).sort((a,b)=>price(b)-price(a)),o=S.sold?.d==dayNo()?S.sold:{m:0,y:S.sold?.d==dayNo()-1?S.sold.m:0};
    return[nameAt(t),noBarn()+(hot?`<p class="note">วันนี้${nameOf(hot)}ขายดี ราคาสองเท่า</p>`:'')+`<h3>บนแผง ${q.length}/${slots(t)} ช่อง</h3>`
      +(q.length?q.map(b=>`<div class="item one">${pic(b.k)}<div><b>${nameOf(b.k)}</b><span>เหลือ ${b.n}/${stackOf(t)} <i class="nb">ชิ้นละ ${money(stallPrice(b.k,t))} ${trend(b.k)}</i></span></div>${btn('off:'+b.k,'เก็บลง',true,'alt')}</div>`).join(''):'<p>แผงว่างอยู่ วางของแล้วลูกค้าจะเดินมาซื้อเอง</p>')
      +`<h3>ของในยุ้ง</h3>`+(ks.length?btn('fill','เติมให้เต็มแผง',(w=>ks.some(k=>roomOn(t,k)&&spare(k,0,w)))(wanted()))+ks.map(k=>`<div class="item one">${pic(k)}<div><b>${nameOf(k)}</b><span>มี ${S.inv[k]} <i class="nb">วันนี้ชิ้นละ ${money(stallPrice(k,t))} ${trend(k)}</i></span></div>${btn('put:'+k,'ขึ้นแผง',roomOn(t,k)>0)}</div>`).join(''):'<p>ยุ้งยังว่าง เก็บผักก่อนแล้วค่อยเอามาวาง</p>')
      +`<h3>แผงทั้งเมืองวันนี้</h3><p>ขายได้ ${money(o.m)}${o.y?' เมื่อวาน '+money(o.y):''} ลูกค้ามากขึ้นตามจำนวนชาวบ้านและความสุข</p>`
      +growing(t)+turnMove()];
  },
  boat(){
    const b=S.boat;if(!docked())return['ท่าเรือ',`<p>${!b?.want?'ยังไม่มีเรือเข้ามา อีกสักพักจะมีเรือจากเมืองอื่นมาเหมาของ':b.off?'เรือกำลังกลับเมือง อีกไม่นานลำใหม่จะมา':'เรือกำลังแล่นเข้ามา'}</p>${btn('close','กลับเมือง')}`];
    const ks=Object.keys(b.want);
    return['เรือจาก'+townOf(b)[0],`<canvas id="ship"></canvas><p>มาเหมาของกลับไปขาย จ่ายแพงกว่าราคาปกติเกือบเท่าตัว ได้เงินทันทีที่ของขึ้นเรือ</p>`
      +ks.map(k=>{const g=b.got[k]||0,l=boatNeed(k);return`<div class="item two">${pic(k)}<div><b>${nameOf(k)}</b><span>${l?`ขึ้นเรือแล้ว ${g}/${b.want[k]} จ่ายชิ้นละ ${money(b.pay[k])}`:'ครบแล้ว '+b.want[k]+' ชิ้น'}</span><div class="lv"><i style="width:${g/b.want[k]*100}%"></i></div></div>${l?btn('load:'+k,S.inv[k]?'ขนขึ้นเรือ '+Math.min(l,S.inv[k]):'ยังไม่มีของ',!!S.inv[k]):''}</div>`}).join('')
      +`<div class="row" style="margin-top:12px">${btn('loadall','ขนทุกอย่างที่มี',ks.some(k=>boatNeed(k)&&S.inv[k]),'big hot')}</div><p>เต็มลำได้เพิ่มอีก 1 ใน 4 ของเงินทั้งหมด เรือรออีก <i data-until="${b.until}"></i> ไม่เต็มลำก็ไม่เป็นไร</p>`];
  }
});
Object.assign(DO,{
  put(k){const t=P.ref,n=layOut(t,k,S.inv[k]||0);if(n){add(k,-n);fx('sow')}},
  off(k){const t=P.ref,b=t.s?.find(b=>b.k==k);if(b){add(k,b.n);t.s.splice(t.s.indexOf(b),1);fx('pluck')}},
  fill(){const t=P.ref,w=wanted();for(const k of Object.keys(S.inv).sort((a,b)=>price(b)-price(a))){const n=layOut(t,k,spare(k,0,w));if(n)add(k,-n)}fx('sow')},
  hold(n){S.hold=+n},
  load(k){if(board(k))fx('coin');boatDone()},
  loadall(){let n=0;for(const k in S.boat.want)n+=board(k);if(n)fx('coin');boatDone()},
  port(){$('panel').close();visitPort()}
});
LOOKING.add('port');
function visitPort(){if(S.boat)S.boat.seen=1;toPort();nudge();setTimeout(()=>{if(docked()&&!document.querySelector('dialog[open]'))show('boat')},still?0:1000)}
