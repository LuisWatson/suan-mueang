/* ---------- input ---------- */
const ptr=new Map();let drag=null,pinch=null,lastTouch=0,calm=0;
function zoomAt(sx,sy,f){const wx=(sx-W/2)/cam.z+cam.x,wy=(sy-mid())/cam.z+cam.y;cam.z*=f;clampCam();cam.x=wx-(sx-W/2)/cam.z;cam.y=wy-(sy-mid())/cam.z;clampCam()}
function paintable(x,y){
  if(!mine(x,y))return false;const t=at(x,y);
  if(tool=='hand')return ripe(x,y)||!!readyQ(t)||!!readyA(t);
  if(tool=='plant')return !t||t.k=='soil';
  if(tool=='road')return !t||t.k=='soil'&&!t.t;
  return tool=='dig'&&!!t&&t.k!='hall';
}
cv.addEventListener('pointerdown',e=>{
  fly=null;lastTouch=Date.now();clearTimeout(calm);
  try{cv.setPointerCapture(e.pointerId)}catch{}
  ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size==2){drag=hover=null;const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}
  if(ptr.size>2)return;
  const p=aim(e.clientX,e.clientY);hover=p;
  /* a finger wobbles more than a mouse, so it has to move further before a tap turns into a drag */
  drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,p,far:e.pointerType=='mouse'?7:11,paint:e.button==0&&paintable(...p),b:e.button,moved:false,seen:new Set(),lift:tool=='move'&&!carry&&e.button==0&&mine(...p)&&!!at(...p)};
});
function paint(x,y){const k=x+','+y;if(!drag.seen.has(k)){drag.seen.add(k);if(paintable(x,y))act(x,y,false)}}
cv.addEventListener('pointermove',e=>{
  if(ptr.has(e.pointerId))ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptr.size==2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;cam.x-=(x-pinch.x)/cam.z;cam.y-=(y-pinch.y)/cam.z;zoomAt(x,y,d/pinch.d);pinch={d,x,y};return}
  hover=aim(e.clientX,e.clientY);
  if(!drag)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>drag.far){drag.moved=true;if(drag.paint)paint(...drag.p);if(drag.lift)drag.lift=lift(...drag.p)}
  if(!drag.moved)return;
  if(drag.lift){hover=toTile(e.clientX,e.clientY);return}
  if(e.pointerType!='mouse'&&(tool=='hand'||!drag.paint))hover=null; /* no name tag under a finger that is on its way */
  const dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;
  if(drag.paint){const n=Math.ceil(Math.hypot(dx,dy)/8);for(let i=1;i<=n;i++)paint(...toTile(drag.lx+dx*i/n,drag.ly+dy*i/n))}
  else{cam.x-=dx/cam.z;cam.y-=dy/cam.z;clampCam()}
  drag.lx=e.clientX;drag.ly=e.clientY;
});
function up(e){
  const two=!!pinch;ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;
  if(drag&&!drag.moved&&!two&&e.type=='pointerup'&&drag.b==0&&!splashAt(e.clientX,e.clientY)){if(tool=='hand'&&boatHit(e.clientX,e.clientY))show('boat');else act(...drag.p,true)}
  if(drag?.lift&&drag.moved&&carry){const p=toTile(e.clientX,e.clientY);if(e.type=='pointerup'&&fits(...p))setDown(...p);else{letDown();toast('วางตรงนี้ไม่ได้ กลับไปที่เดิม')}}
  drag=null;if(e.pointerType!='mouse'){clearTimeout(calm);if(tool!='hand')hover=null;else calm=setTimeout(()=>{if(!drag)hover=null},2600)}
}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',e=>{if(!drag&&e.pointerType=='mouse')hover=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0012))},{passive:false});
/* iPhones zoom the whole page with two fingers unless told not to */
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTool(b.dataset.k)});
$('tray').addEventListener('wheel',e=>{if(!e.deltaX){e.preventDefault();$('tray').scrollLeft+=e.deltaY}},{passive:false});
/* the row also follows the mouse when it is dragged; that must not count as choosing a packet */
let slide=null,slid=false;
$('tray').addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&!e.button)slide={x:e.clientX,at:$('tray').scrollLeft}});
addEventListener('pointermove',e=>{if(!slide)return;const d=e.clientX-slide.x;if(Math.abs(d)>6)slid=true;if(slid)$('tray').scrollLeft=slide.at-d});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(slide){slide=null;setTimeout(()=>slid=false,0)}});
$('tray').addEventListener('scroll',ends,{passive:true});
for(const[i,b]of[...document.querySelectorAll('.more')].entries())b.onclick=()=>$('tray').scrollBy({left:(i?1:-1)*$('tray').clientWidth*.7,behavior:still?'auto':'smooth'});
$('tray').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||slid)return;pick[tool]=b.dataset.k;for(const c of $('tray').children)c.setAttribute('aria-pressed',c==b);turnBtn();const o={...CROPS,...ALL}[b.dataset.k];if(o.isle&&CROPS[b.dataset.k])toast(o.n+': ปลูกได้เฉพาะบน'+TYPE[o.isle].n);else if(o.d)toast(o.n+': '+o.d)});
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.code=='KeyR'&&!e.ctrlKey&&!e.metaKey)rotate();
  const i=+(e.code.match(/^(?:Digit|Numpad)(\d)$/)?.[1]||0);if(i>0&&i<9)setTool(TOOLS[i-1][0]);
  if(e.key=='Escape')setTool('hand');
  const m={ArrowLeft:[-40,0],ArrowRight:[40,0],ArrowUp:[0,-40],ArrowDown:[0,40]}[e.key];if(m&&(document.activeElement==cv||document.activeElement==document.body)){fly=null;cam.x+=m[0]/cam.z;cam.y+=m[1]/cam.z;clampCam()}
  if(e.key=='+'||e.key=='=')zoomAt(W/2,mid(),1.15);if(e.key=='-')zoomAt(W/2,mid(),.87);
});
let sure=false;const unsure=()=>{sure=false;$('reset').textContent='เริ่มเมืองใหม่'};
$('turn').onclick=rotate;
$('menu').onclick=()=>{unsure();where();$('help').showModal();$('help').scrollTop=0};
$('play').onclick=()=>$('help').close();
$('reset').onclick=()=>{
  if(!sure){sure=true;$('reset').textContent='ลบเมืองเดิม กดอีกครั้ง';return}
  const snd=S.snd,rev=S.rev;keepOld();fresh();S.snd=snd;S.rev=rev;S.news=NEWS;S.unsent=1;moveIn();save();$('help').close();home();
};
addEventListener('resize',()=>{resize();clampCam();ends()});
addEventListener('pagehide',()=>{if(S){save();leave()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();leave()}else{back();sim()}});

