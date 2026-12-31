/* ---------- sound: everything is synthesised, nothing to download ---------- */
let ac,bus,mus,rainG,nextNote=0,step=0,lastFx={};
function wake(){
  if(!ac){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    ac=new A;bus=ac.createGain();bus.connect(ac.destination);mus=ac.createGain();mus.connect(ac.destination);
    const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const src=ac.createBufferSource(),f=ac.createBiquadFilter();src.buffer=n;src.loop=true;f.type='lowpass';f.frequency.value=1400;rainG=ac.createGain();rainG.gain.value=0;src.connect(f).connect(rainG).connect(bus);src.start();
    volume();setInterval(play,250);
  }
  if(ac.state!='running'&&!document.hidden)ac.resume()?.catch?.(()=>{});
}
function volume(){still=!(S.snd.a??1);$('motion').textContent='ภาพเคลื่อนไหว'+(still?': ปิดอยู่':': เปิดอยู่');$('motion').setAttribute('aria-pressed',!still);if(ac){bus.gain.value=S.snd.s?.8:0;mus.gain.value=S.snd.m?.5:0}for(const[i,k]of[['music','m'],['noise','s']]){$(i).setAttribute('aria-pressed',!!S.snd[k]);$(i).textContent=(k=='m'?'เพลง':'เสียง')+(S.snd[k]?': เปิดอยู่':': ปิดอยู่')}}
function tone(f,t,len,v,type='sine',to=bus,slide=0){const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.008);e.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(e).connect(to);o.start(t);o.stop(t+len+.05)}
const hz=n=>220*2**(n/12);
function play(){ /* a slow kalimba in a five-note scale; quieter and sparser at night */
  if(!ac||ac.state!='running')return;
  const t=ac.currentTime,beat=lit?.52:.4;rainG.gain.setTargetAtTime(wet*.16,t,.6);
  if(nextNote<t)nextNote=t+.1;
  while(nextNote<t+.6){
    const root=[0,-3,-7,-5][(step>>3)%4],scale=[0,2,4,7,9,12,14,16];
    if(S.snd.m){
      if(step%8==0){tone(hz(root-12),nextNote,2.6,.13,'triangle',mus);tone(hz(root),nextNote,2.2,.05,'sine',mus)}
      if(Math.random()<(lit?.34:.55)){const n=scale[(Math.random()*8)|0]+3;tone(hz(n+root%2),nextNote,1.3,.1,'sine',mus);tone(hz(n+root%2)*3,nextNote,.18,.02,'sine',mus)}
    }
    nextNote+=beat;step++;
  }
  if(lit){if(Math.random()<.16)for(let i=0;i<4;i++)tone(4300,t+i*.055,.035,.012)}
  else if(wet<.3&&Math.random()<.05){const b=2100+Math.random()*1300;for(let i=0;i<2+Math.random()*3;i++)tone(b*(1+Math.random()*.2),t+i*.13,.09,.022,'sine',bus,b*1.35)}
}
function fx(k){
  if(!ac||ac.state!='running'||!S.snd.s)return;const t=ac.currentTime;if(t-(lastFx[k]||0)<.045)return;lastFx[k]=t;
  if(k=='pluck'){const f=hz([12,14,16,19,21][Math.random()*5|0]);tone(f,t,.22,.16,'triangle');tone(f*2,t+.05,.2,.07)}
  if(k=='rise')for(let i=0;i<16;i++)tone(hz(4+i*1.5),t+i*.14,.2,.07,'triangle');
  if(k=='sow')tone(190,t,.09,.16,'sine',bus,110);
  if(k=='thud'){tone(150,t,.16,.3,'sine',bus,60);tone(hz(12),t+.09,.2,.1,'triangle')}
  if(k=='dig')tone(240,t,.14,.14,'triangle',bus,90);
  if(k=='coin'){tone(hz(24),t,.12,.09,'triangle');tone(hz(31),t+.08,.3,.09,'triangle')}
  if(k=='splash'){tone(700,t,.18,.14,'sine',bus,180);tone(950,t+.07,.14,.08,'sine',bus,260)}
  if(k=='bite'){tone(hz(24),t,.1,.14,'triangle');tone(hz(24),t+.14,.1,.14,'triangle')}
  if(k=='tada')[12,16,19,24,28].forEach((n,i)=>tone(hz(n),t+i*.1,.6,.12,'triangle'));
}
/* phones only allow sound once a finger is lifted */
for(const k of['pointerdown','pointerup','click','keydown'])addEventListener(k,wake,true);
document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume())?.catch?.(()=>{})});
$('motion').onclick=()=>{S.snd.a=+still;volume();save()};
$('music').onclick=()=>{S.snd.m=+!S.snd.m;volume();save()};$('noise').onclick=()=>{S.snd.s=+!S.snd.s;volume();save()};
