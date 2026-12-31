function show(kind,ref){if(kind=='fish')F={st:'idle'};if(kind=='boat'&&S.boat)S.boat.seen=1;P={kind,ref};shown='';const d=$('panel');if(!d.open)d.showModal();render();$('body').scrollTop=0}
let pressed=false; /* a finger is on the panel: it must not be rebuilt underneath */
$('panel').addEventListener('pointerdown',()=>pressed=true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>setTimeout(()=>pressed=false,0));
function render(now){
  if(!P||!$('panel').open||pressed&&!now)return;
  const[h,b]=VIEW[P.kind](),el=$('body');
  if(h+b!=shown){
    const f=document.activeElement?.dataset?.a;shown=h+b;$('ptitle').textContent=h;el.innerHTML=b;
    for(const c of el.querySelectorAll('[data-i]'))c.dataset.form?formIcon(c,c.dataset.i,+c.dataset.form,0,!!c.dataset.four,!!c.dataset.alone):icon(c,c.dataset.i,CROPS[c.dataset.i]?1.3:1.2);
    for(const c of el.querySelectorAll('[data-w]'))badge(c,...c.dataset.w.split(':').map((v,i)=>i?+v:v));
    for(const c of el.querySelectorAll('[data-k]')){c.width=120;c.height=88;krathong(c.getContext('2d'),60,60,2.1,+c.dataset.k)}
    for(const c of el.querySelectorAll('[data-f]'))face(c,+c.dataset.f);
    for(const c of el.querySelectorAll('[data-hall]'))hallIcon(c,+c.dataset.hall,+c.dataset.most);
    for(const c of el.querySelectorAll('[data-isle]'))isleIcon(c,+c.dataset.isle);
    if($('ship'))shipIcon($('ship'));if($('map')){drawMap($('map'));$('map').onclick=mapTap}
    if(f)[...el.querySelectorAll('[data-a]')].find(x=>x.dataset.a==f)?.focus();
  }
  for(const e of el.querySelectorAll('[data-until]')){const l=Math.max(0,Math.ceil(e.dataset.until-S.clock)),v=l>59?`${Math.floor(l/60)} นาที ${l%60} วิ`:l+' วิ';if(e.textContent!=v)e.textContent=v}
  for(const e of el.querySelectorAll('[data-end]')){const l=Math.ceil((e.dataset.end-Date.now())/1000),v=l>0?l+' วิ':'เสร็จ';if(e.textContent!=v)e.textContent=v}
}
const DO={
  send(i){if(deliver(+i))fx('coin')},
  skip(i){S.orders.splice(i,1,newOrder())},
  keep(v){S.keep=v=='1'},
  sell1(k){if(S.inv[k]){add(k,-1);earn(price(k));fx('coin')}},
  sell(k){earn(price(k)*(S.inv[k]||0));delete S.inv[k];fx('coin')},
  claim(id){const b=BOOK.find(b=>b[0]==id);if(S.claim[id]||!b[2].every(k=>S.book[k]))return;S.claim[id]=1;S.money+=b[3];fx('tada');if(bookDone())toast('ปลดล็อกช้างทองแล้ว',5000);tray()},
  cast,pull,party,
  crop(k){P.ref.crop=k||null},
  style(i){kind=+i},float(){letGo(false)},lamp(){letGo(true)},
  make(k){const t=P.ref,a=recipe(t.k,k);t.q??=[];if(t.q.length>5||!has(a[1]))return;take(a[1]);brew(t,k)},
  collect(){if(readyQ(P.ref))collect(...whereIs(P.ref),P.ref)},
  spin(){spin(P.ref);$('panel').close()},
  shift(){const p=whereIs(P.ref);$('panel').close();setTool('move');lift(...p)},
  expand,isle:buyIsle,settle(i){settle(+i)},rise:levelUp,reask(){if(S.goal)S.goal.want=askFor()},pick(){show('isle')},hall(){show('hall',S.tiles.get(hallAt()))},
  fly(i){const o=ISL[+i];$('panel').close();if(o)flyTo(o)},
  goto(k){$('panel').close();pick.build=k;setTool('build');nudge();if(k=='hall')toast('แตะช่องว่างที่จะวางศาลากลาง',4000)},
  range(){const t=P.ref;$('panel').close();lookAt(t,7,true)},
  close(){$('panel').close()}
};
const LOOKING=new Set(['close','range','goto','fly','pick','hall','begin','choose','party']); /* these change nothing in the town */
$('panel').addEventListener('click',e=>{
  if(e.target==$('panel')||e.target.closest('#x'))return $('panel').close();
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  const[a,v]=b.dataset.a.split(':');DO[a](v);if(!LOOKING.has(a))done();render(true);
});
$('orders').onclick=()=>show('orders');$('store').onclick=()=>show('barn');$('book').onclick=()=>show('book');
$('party').onclick=party;$('grow').onclick=takeStep;
$('panel').addEventListener('close',()=>{
  if(P?.kind=='krathong'){partyNote='';cam.z=Math.max(.7,Math.min(1.1,W/900));cam.x=-150;cam.y=560;clampCam();toast('กระทงของคุณลอยอยู่หน้าเกาะ',4500)}
  const was=P?.kind;P=null;clearTimeout(ft);F={st:'idle'};if(was=='news'){S.news=NEWS;unsaved=true}
  if(was=='wait'&&waiting)begin();if(was=='two'&&asking)setTimeout(()=>asking&&show('two'),60);if(S)nudge()});
