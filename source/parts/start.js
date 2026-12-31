/* ---------- start ---------- */
/* the opening view: close enough on a phone for a finger to hit one square */
function home(){const s=Math.min(W,H)<560;cam.x=0;cam.y=320;cam.z=s?Math.max(.95,Math.min(1.15,W/390)):Math.max(.66,Math.min(1.7,W/720,(H-190)/370));clampCam()}
/* another town takes the place of the one on screen: a new one, or the one kept in the account */
function moveIn(){
  crew=[];folk=[];buyers=[];bits=[];floats=[];fly=null;hover=null;letDown();RISE.clear();EV.clear();QUEUED.clear();newly=0;
  for(const o of atlas.values())for(const k of['bed','shot'])if(o[k]){bedPx-=o[k].px;o[k].c.width=o[k].c.height=0;o[k]=null}
  atlas.clear();drafts.clear();chart();extent();derive();
  const gone=(Date.now()-S.last)/1000;if(gone>60)away(gone);delete S.was;
  lastSim=Date.now();lastSea=season();fillOrders();setGoal();setTool('hand');volume();hud();syncCrew();clampCam();
}
function start(data){
  if(matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<600)lean=1;
  const mineAlready=load(data);resize();extent();home();derive();
  const gone=(Date.now()-S.last)/1000;if(gone>60)away(gone);delete S.was;
  lastSim=Date.now();tools();fillOrders();setGoal();hud();volume();lastSea=season();
  for(const b of $('tools').children){const c=b.querySelector('canvas');if(c)icon(c,TOOLS.find(t=>t[0]==b.dataset.k)[2],b.dataset.k=='plant'?1.4:1.7)}
  syncCrew();
  let prev=performance.now();
  (function frame(now){
    requestAnimationFrame(frame);if(now-prev<11)return; /* about 60 pictures a second is enough, also on faster screens */
    const ms=now-prev,dt=Math.min(.1,Math.max(0,ms/1000));prev=now;watch(ms);
    if(!paused){stepFolk(dt);stepCrew(dt);stepBuyers(dt)}
    if(fly){const f=Math.min(1,dt*4);cam.x+=(fly.x-cam.x)*f;cam.y+=(fly.y-cam.y)*f;cam.z+=(fly.z-cam.z)*f;if(Math.abs(fly.x-cam.x)<1&&Math.abs(fly.y-cam.y)<1&&Math.abs(fly.z-cam.z)<.01)fly=null}
    draw(now,dt);if(P?.kind=='fish')drawPond();if(P?.kind=='krathong')drawParty();tip();
  })(prev);
  setInterval(sim,500);setInterval(()=>{if(unsaved||saveTook<12||Date.now()-S.last>20000)save()},5000);setInterval(()=>{if(unsaved&&saveTook<30)save()},1000);
  window.claude?.hot?.snapshot?.(()=>pack());
  if(mineAlready)hello();link(mineAlready);
}
function hello(){ /* a word for whoever just arrived */
  if(S.clock<20)toast('แตะผักที่มีประกายเพื่อเก็บขาย',6000);
  if((S.news||0)<NEWS){if(S.clock>=20&&S.tier>0)setTimeout(()=>{if(!document.querySelector('dialog[open]'))show('news')},900);else S.news=NEWS}
}
/* test helper: town.skip(60) moves time forward */
window.town={get crew(){return crew},step(n){for(let i=0;i<n;i+=.1)stepCrew(.1)},make(t,g){P={kind:'fact',ref:t};DO.make(g)},do(t,k,x,y){const o=tool,q={...pick};tool=t;if(k)pick[t]=k;act(x,y,false);tool=o;pick=q},ripe,mine,at,put,K,KX,KY,cam,settle,levelUp,offers,show,home,flyTo,get ISL(){return ISL},get lean(){return lean},set lean(v){lean=v;resize()},get D(){return D},order:DO,get S(){return S},get info(){return{pics:pics.size,picPx,bedPx,frameNo,pace}},toScreen,
  skip(s){S.clock+=s;S.money+=Math.round(D.income*s/10);for(const t of S.tiles.values()){if(t.g)t.g-=s*1000;if(t.a)t.a-=s*1000;if(t.t)t.t-=s*1000;for(const b of t.q||[])b.end-=s*1000}derive();grow(Math.floor(s/5));fillOrders();promote();setGoal();hud()}};
