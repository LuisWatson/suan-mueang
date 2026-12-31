/* ---------- the same town on every device ----------
   The town is always played from this device, and a copy goes to the player's own private place in the artifact's
   database. Every copy has a tag: S.rev is the copy this town grew from, S.unsent counts what the player did since. */
const BACKUP='suanmueang.old';
let desk=null,cloudIs='try',known=false,remote=null,sending=false,holdUntil=0,holdFor=0,lastPush=0,lastAct=0,firstAct=0,heardAt=0,sentClock=0,asking=null,waiting=false,unread=false,part=0,slowNet;
const newTag=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
async function squeeze(s){
  if(s.length<50000||!window.CompressionStream)return[s,0];
  const u=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return[btoa(b),1];
}
async function unsqueeze(s,z){
  if(!z)return s;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
/* a town still so new that nobody would miss it */
const tiny=()=>!S.rev&&!S.tier&&!S.sent&&S.clock<200;
const keepOld=()=>{if(S&&!tiny())stash(JSON.stringify(pack()))};
function stash(s){try{localStorage.setItem(BACKUP,s)}catch{}}

async function link(mineAlready){
  const use=window.claude?.use;if(!use){cloudIs='off';if(!mineAlready)hello();return}
  if(!mineAlready){waiting=true;paused=true;setTimeout(()=>{if(waiting)show('wait')},500)} /* nothing on this device: look in the account first */
  slowNet=setTimeout(()=>{if(cloudIs=='try')cloudIs='slow';if(waiting)render()},10000);
  try{
    const[db,user]=await Promise.all([use.call(window.claude,'db'),use.call(window.claude,'user')]),id=db&&user&&await user.id();
    if(!id)return alone();
    const col=db.collection('data/users/'+id);desk={col,doc:col.doc('town')};listen();
  }catch{alone()}
}
function alone(){clearTimeout(slowNet);cloudIs='off';desk=null;begin()}
function listen(){desk.doc.onSnapshot(heard,e=>{if(e?.code=='unavailable'){cloudIs='slow';setTimeout(()=>desk&&listen(),30000)}else alone()})}
function heard(snap){
  if(snap.metadata?.fromCache||snap.metadata?.hasPendingWrites)return; /* not the account's answer yet */
  clearTimeout(slowNet);heardAt=Date.now();unread=false;remote=snap.exists?snap.data():null;known=true;if(cloudIs!='full')cloudIs='ok';
  if(!sending)decide();
}
function begin(){ /* play what is here */
  if(!waiting)return;waiting=false;paused=false;lastSim=Date.now();if(P?.kind=='wait')$('panel').close();hello();
}
/* S.trying: copies this town sent without hearing whether they arrived. They are ours too */
const same=d=>!d||d.tag===S.rev||!!S.trying?.includes(d.tag);
async function decide(){
  const d=remote;if(asking)return;
  if(same(d)){if(d){S.rev=d.tag;if(!sentClock)sentClock=+d.clock||S.clock}return begin()}
  let s,town;try{s=await fetchTown(d);town=unpack(JSON.parse(s))}catch{}
  if(remote!==d||sending)return;
  if(!town){unread=true;cloudIs='slow';return begin()} /* cannot be read: leave it alone, and do not write over it */
  if(waiting||!S.unsent||tiny())return adopt(town,d.tag);
  if(S.rev&&S.unsent<9&&d.lv>=S.tier+1){keepOld();return adopt(town,d.tag)}
  asking={d,s,town};paused=true;show('two');
}
async function fetchTown(d){
  if(typeof d.d=='string')return unsqueeze(d.d,d.z);
  const got=[];for(let i=0;i<d.n;i++){const p=await desk.col.doc('part-'+d.slot+'-'+i).get();if(p.data()?.tag!==d.tag)throw 0;got.push(p.data().d)}
  return unsqueeze(got.join(''),d.z);
}
function adopt(town,tag){
  const snd=S.snd,first=waiting,lv=S.tier;S=town;extras();S.snd=snd;S.rev=tag;S.unsent=0;delete S.trying;waiting=false;paused=false;sentClock=S.clock;
  if($('panel').open)$('panel').close();moveIn();save();
  if(first)home();hello();toast(first?'เปิดเมืองจากบัญชีของคุณแล้ว':'อัปเดตเมืองจากอีกเครื่องแล้ว',4000);if(!first&&S.tier!=lv)tray();
}
function choose(mineWins){
  const a=asking;if(!a)return;asking=null;paused=false;lastSim=Date.now();$('panel').close();
  if(mineWins=='1'){stash(a.s);S.rev=a.d.tag;S.unsent=Math.max(1,S.unsent);lastAct=0;save()}else{keepOld();adopt(a.town,a.d.tag)}
}
async function push(quick){
  if(!desk||!known||unread||sending||paused||asking||cloudIs=='full'||Date.now()<holdUntil)return;
  sending=true;const town=S,did=S.unsent,clock=S.clock,tag=newTag(),was=S.rev;let ok=false;
  try{
    if(!quick||Date.now()-heardAt>60000){ /* has another device saved since? */
      const now=await desk.doc.get();if(now.metadata?.fromCache)throw{code:'unavailable'};
      if(now.exists&&!same(now.data())){remote=now.data();return}
    }
    if(S!==town)return;
    S.trying=[...S.trying||[],tag].slice(-4);save();const[s,z]=await squeeze(JSON.stringify({...pack(),last:Date.now(),snd:undefined,trying:undefined,rev:tag,unsent:0})),size=z?200000:80000,n=Math.ceil(s.length/size);
    const doc={tag,at:Date.now(),z,n,clock:S.clock,lv:S.tier+1,pop:S.pop,money:S.money,isles:S.isles.length};
    if(n<2)doc.d=s;else{doc.slot=part=1-part;for(let i=0;i<n;i++)await desk.col.doc('part-'+part+'-'+i).set({tag,d:s.slice(i*size,(i+1)*size)})}
    if(S!==town)return;
    await desk.doc.set(doc);ok=true;holdFor=0;lastPush=heardAt=Date.now();sentClock=clock;
    if(S===town){S.rev=tag;delete S.trying;S.unsent=Math.max(0,S.unsent-did);firstAct=Date.now();unsaved=true}
  }catch(e){
    const c=e?.code;if(c=='quota_exceeded')cloudIs='full';else if(['revoked','not_granted','capability_disabled','capability_removed','invalid_argument'].includes(c)){cloudIs='off';desk=null}
    else{holdFor=Math.min(300000,Math.max(c=='resource_exhausted'?60000:15000,holdFor*2));holdUntil=Date.now()+holdFor}
  }finally{sending=false;if(!ok&&remote&&!same(remote))decide();else setTimeout(()=>{if(!sending&&remote&&!same(remote)&&remote.tag!==was)decide()},2500)}
}
/* send a little after the player pauses, or every so often during a long busy stretch */
function beat(){const now=Date.now();if(S?.unsent&&now-lastPush>10000&&(now-lastAct>3500||now-firstAct>15000))push()}
function leave(){if(S&&S.unsent||S&&known&&!waiting&&S.rev&&S.clock-sentClock>45)push(true)}
/* the page is in front again: look at once whether the town was played somewhere else */
function back(){lastSim=Math.max(lastSim,Date.now()-7200000);if(desk&&known&&!sending&&Date.now()-heardAt>15000)desk.doc.get().then(heard,()=>{})}
const ago=t=>{const m=Math.max(0,(Date.now()-t)/60000);return m<1?'เมื่อครู่นี้':m<60?Math.round(m)+' นาทีก่อน':m<1440?Math.round(m/60)+' ชั่วโมงก่อน':Math.round(m/1440)+' วันก่อน'};
function where(){
  $('where').textContent={ok:'เมืองนี้เก็บไว้ในบัญชีของคุณด้วย เปิดลิงก์นี้บนโทรศัพท์หรือคอมเครื่องอื่นแล้วเล่นต่อได้เลย',try:'กำลังต่อกับบัญชีของคุณ',slow:'ยังต่อกับบัญชีไม่ได้ ตอนนี้เก็บเมืองไว้ในเครื่องนี้ก่อน',full:'ที่เก็บในบัญชีเต็ม เมืองเก็บอยู่ในเครื่องนี้เท่านั้น',off:'เมืองนี้เก็บอยู่ในเครื่องนี้เท่านั้น'}[cloudIs];
  let old=null;try{old=localStorage.getItem(BACKUP)}catch{}$('undo').hidden=!old;$('undo').textContent='เปิดเมืองก่อนหน้า';
}
const cardOf=(t,lv,pop,cash,isles,when,a)=>`<div class="town"><b>${t}</b><span>ระดับ ${+lv||1} ${rank((+lv||1)-1)}</span><span>ชาวบ้าน ${money(+pop||0)} คน</span><span>เงิน ${money(+cash||0)}</span><span>เกาะใหม่ ${+isles||0} เกาะ</span><span>บันทึก${when}</span>${btn(a,'เล่นเมืองนี้',true,'big')}</div>`;
Object.assign(VIEW,{
  wait(){return['เมืองสวนผัก',`<p>${cloudIs=='slow'?'ยังต่อกับบัญชีไม่ได้ รอต่อ หรือเริ่มเล่นเมืองใหม่ไปก่อนก็ได้':'กำลังเปิดเมืองจากบัญชีของคุณ'}</p>${btn('begin','เริ่มเมืองใหม่เลย',true,'alt')}`]},
  two(){if(!asking)return['',''];const d=asking.d;
    return['มีเมืองอยู่สองที่',`<p>เลือกเมืองที่จะเล่นต่อ อีกเมืองจะเก็บสำรองไว้ในเครื่องนี้ เปิดได้จากเมนู</p><div class="towns">${cardOf('ในเครื่องนี้',S.tier+1,S.pop,S.money,S.isles.length,ago(S.last),'choose:1')}${cardOf('ในบัญชีของคุณ',d.lv,d.pop,d.money,d.isles,ago(+d.at||0),'choose:0')}</div>`]}
});
Object.assign(DO,{begin,choose});
$('undo').onclick=()=>{
  if($('undo').textContent!='แตะอีกครั้งเพื่อสลับเมือง'){$('undo').textContent='แตะอีกครั้งเพื่อสลับเมือง';return}
  let t=null;try{t=unpack(JSON.parse(localStorage.getItem(BACKUP)))}catch{}if(!t)return toast('เปิดเมืองก่อนหน้าไม่ได้');
  const snd=S.snd,rev=S.rev;stash(JSON.stringify(pack()));S=t;extras();S.snd=snd;S.rev=rev;S.unsent=1;S.news=NEWS;delete S.trying;moveIn();save();$('help').close();home();toast('สลับไปเมืองก่อนหน้าแล้ว',3500);
};
setInterval(beat,1000);

