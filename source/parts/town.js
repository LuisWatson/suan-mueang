/* ---------- looks that change with the town's level ----------
   Every fifth level brings new roads, lamps and bridges. Five are drawn by hand; after that shapes and colours are
   combined by rule, so there is always a next one. */
const hsl=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const LOOK=[
  {n:'ทางดิน',road:'dirt',a:'#d9bd8f',b:'#ead3aa',c:'#c9a977',curb:'#c9a977',lamp:0,pole:'#5b4a66',head:'#fff0c4',deck:['#c98f5f','#a8714b','#7c5140'],rail:'#7c5140'},
  {n:'แผ่นหิน',road:'slab',a:'#a79fa6',b:'#cfc8c6',c:'#bdb5b8',curb:'#8f8790',lamp:1,pole:'#6b6474',head:'#ffe9b0',deck:['#cfc8c4','#b3aaac','#8d858c'],rail:'#9c949b'},
  {n:'อิฐแดง',road:'brick',a:'#9c4f3b',b:'#c9785a',c:'#dc9a78',curb:'#fff0d8',lamp:2,pole:'#3f5a52',head:'#fff0c4',deck:['#cf8465','#a8563f','#7d3f30'],rail:'#fff0d8'},
  {n:'หินอ่อน',road:'check',a:'#d8ccbe',b:'#fffaf0',c:'#e6bd5a',curb:'#e6c779',lamp:3,pole:'#c9a13e',head:'#fff6d8',deck:['#fffaf0','#e9dfd0','#cbbda9'],rail:'#e3b23f'},
  {n:'โมเสกสีน้ำทะเล',road:'mosaic',a:'#438f90',b:'#84cec4',c:'#f6e6b6',curb:'#f3e2b0',lamp:4,pole:'#2f6a74',head:'#c8fff0',deck:['#84cec4','#4f9fa0','#35777c'],rail:'#f3e2b0'}];
const later=new Map;
function styled(n){
  if(n<5)return LOOK[n];let o=later.get(n);if(o)return o;const h=(n*67+20)%360,p=['slab','brick','check','mosaic'][n%4],s=.34+n%3*.09;
  o={n:{slab:'แผ่นหินสี',brick:'อิฐสี',check:'หินขัดสี',mosaic:'โมเสกสี'}[p]+' แบบที่ '+(n-3),road:p,a:hsl(h,s,.5),b:hsl(h,s+.08,.74),c:hsl((h+(n%2?150:40))%360,.6,.82),curb:hsl((h+180)%360,.4,.86),lamp:n%5,pole:hsl(h,.3,.34),head:hsl((h+40)%360,.9,.88),deck:[hsl(h,s,.76),hsl(h,s,.6),hsl(h,s,.42)],rail:hsl((h+180)%360,.45,.8)};
  later.set(n,o);return o;
}
const styleNo=()=>Math.floor((S.tier+1)/5);
SP.lamp=()=>{
  const q=styled(styleNo()),p=q.pole,on=lit?'#ffe28c':q.head,bulb=(a,z,r)=>{if(lit){g.fillStyle='rgb(255,226,140)';g.beginPath();g.arc(X(a,.5),Y(a,.5,z),r,0,7);g.fill()}else dot(a,.5,z,r,on)};
  dot(.5,.5,0,7,'rgba(50,40,70,.18)',.5);
  if(q.lamp==1){box(.41,.41,.59,.59,0,5,tint(p,.3),p,tint(p,-.2));line(p,3,[.5,.5,5],[.5,.5,25]);box(.38,.38,.62,.62,25,36,p,on,tint(on,-.06));for(const[a,b]of[[.38,.62],[.62,.62],[.62,.38]])line(p,1.4,[a,b,25],[a,b,36]);gable(.38,.38,.62,.62,37,7,p,tint(p,-.2),p)}
  else if(q.lamp==2){line(p,5,[.5,.5,0],[.5,.5,3]);line(p,2.8,[.5,.5,0],[.5,.5,36]);line(p,2.2,[.26,.5,31],[.74,.5,31]);for(const a of[.24,.76]){bulb(a,27,5);dot(a,.5,31.5,4,p,.45)}dot(.5,.5,38,2.8,p)}
  else if(q.lamp==3){box(.38,.38,.62,.62,0,4,tint(p,.3),p,tint(p,-.2));line(p,3.4,[.5,.5,4],[.5,.5,30]);for(const z of[10,19])dot(.5,.5,z,3.4,tint(p,.2),.6);bulb(.5,37,7.4);dot(.5,.5,44,4,p,.5);line(p,1.8,[.5,.5,44],[.5,.5,50])}
  else if(q.lamp==4){line(p,5,[.5,.5,0],[.5,.5,3]);line(p,2.6,[.5,.5,0],[.5,.5,30]);const x=X(.5,.5),y=Y(.5,.5,30),f=(c,...v)=>{g.fillStyle=lit?c:C(c);g.beginPath();for(const[a,b]of v)g.lineTo(x+a,y-b);g.fill()};f(on,[0,0],[-7,9],[0,21]);f(lit?'#fff3c0':tint(q.head,-.14),[0,0],[7,9],[0,21]);f(lit?'#fffbe0':tint(q.head,.3),[0,4],[-3,9],[0,17],[3,9])}
  else{line(p,2.6,[.5,.5,0],[.5,.5,30]);line(p,5,[.5,.5,0],[.5,.5,3]);bulb(.5,33,5.5);dot(.5,.5,38,5,p,.45)}
  glow(.5,.5,30,60);
};
/* a bridge of n tiles along x, painted by the style of the town */
function bridgeArt(n,q){
  const[a,b,c]=q.deck,wood=q.road=='dirt';
  for(let x=.55;x<n;x+=n>4?1.9:1.7)box(x-(wood?0:.1),.16,x+(wood?.16:.22),.84,-22,0,b,b,c);
  box(-.12,.1,n+.12,.9,-2,3,a,b,c);
  if(wood)for(let i=0;i<=n*4;i++)line(b,1,[i*.25,.12,3],[i*.25,.88,3]);
  else for(let i=0;i<n*2;i++)for(let j=0;j<2;j++)poly((i+j)%2?tint(a,.12):tint(a,-.08),[i*.5+.03,.16+j*.35,3],[i*.5+.47,.16+j*.35,3],[i*.5+.47,.48+j*.35,3],[i*.5+.03,.48+j*.35,3]);
  for(const y of[.12,.88]){for(let i=0;i<=n;i++)line(q.rail,wood?2.4:3.2,[i,y,2],[i,y,12]);line(wood?'#94603f':q.rail,2,[0,y,11],[n,y,11]);if(!wood)for(let i=0;i<=n;i+=n)dot(i,y,14,2.8,q.rail)}
  if(!wood)for(const i of[0,n])glow(i,.5,14,40);
}

/* ---------- the town hall ----------
   One floor for every level. Each tenth level it takes a new shape. */
let HALL=2; /* level to draw */
const hallH=lv=>Math.min(250,Math.round(44+34*Math.log2(1+lv/3)));
const HALLS=[
  {n:'อาคารไม้',w:['#fbeed3','#f6e2bd','#dcc19b'],t:'#a8714b',r:['#c4553f','#983c30']},
  {n:'อาคารอิฐ',w:['#d98a68','#c9705a','#9c4b3b'],t:'#fff3d9',r:['#4f8f8d','#386a6c']},
  {n:'หอหินอ่อน',w:['#fffaf0','#f3ebe0','#d3c7ba'],t:'#e3b23f',r:['#f0c34e','#c9932c']},
  {n:'หอหยก',w:['#b5e2d3','#8accba','#57998a'],t:'#f3e2b0',r:['#e8bb4c','#b98a22']},
  {n:'ปราสาทหินชมพู',w:['#f9d6c4','#ecb5a0','#c48676'],t:'#fff6e3',r:['#a85a78','#7d3f5c']},
  {n:'หอแก้ว',w:['#cfe2f6','#9dbfe4','#6388ba'],t:'#ffffff',r:['#e4f6ff','#9cc7e8']}];
const halls=new Map;
function hallLook(f){
  if(f<6)return{...HALLS[f],s:f};let o=halls.get(f);if(o)return o;const h=(f*79+30)%360,s=f%6,l=f%3*.05;
  o={n:HALLS[s].n+' รุ่นที่ '+(1+Math.floor(f/6)),s,w:[hsl(h,.42,.86-l),hsl(h,.42,.76-l),hsl(h,.36,.56-l)],t:hsl((h+45)%360,.7,.82),r:[hsl((h+165)%360,.5,.56),hsl((h+165)%360,.5,.4)]};
  halls.set(f,o);return o;
}
function hallRows(a,b,z0,z1,n,frame){ /* windows for n floors between two heights, on both walls */
  const h=(z1-z0)/n,cols=b-a>.6?3:2,step=(b-a)/cols;
  if(h<3.4){const k=Math.max(1,Math.ceil(2.6/h));for(let i=0;i<n;i+=k){const z=z0+h*(i+.25),t=Math.max(1.1,h*k*.5);for(const p of[[[a+.05,b,z],[b-.05,b,z],[b-.05,b,z+t],[a+.05,b,z+t]],[[b,a+.05,z],[b,b-.05,z],[b,b-.05,z+t],[b,a+.05,z+t]]])poly(pane(),...p)}for(let i=1;i<cols*2;i++){const u=a+step/2*i;line(frame,1.2,[u,b,z0+1],[u,b,z1]);line(frame,1.2,[b,u,z0+1],[b,u,z1])}return}
  for(let i=0;i<n;i++)for(let j=0;j<cols;j++){
    const u=a+step*(j+.27),v=a+step*(j+.73),lo=z0+h*(i+.24),hi=z0+h*(i+.8);if(h>=8.4){if(i||j!=1||BK||cols<3)winL(b,u,v,lo,hi);winR(b,u,v,lo,hi)}
    else{if(i>1||j!=1||BK||cols<3)poly(pane(),[u,b,lo],[v,b,lo],[v,b,hi],[u,b,hi]);poly(pane(),[b,u,lo],[b,v,lo],[b,v,hi],[b,u,hi])}
  }
}
function bullet(x,y,z,r,h,c,n=5){ /* a rounded Khmer-style tower */
  const px=X(x,y),py=Y(x,y,z),e=g.createLinearGradient(px-r,0,px+r,0);e.addColorStop(0,C(tint(c,.24)));e.addColorStop(.4,C(c));e.addColorStop(1,C(tint(c,-.3)));g.fillStyle=e;
  g.beginPath();g.ellipse(px,py,r,r*.5,0,Math.PI,0,true);g.bezierCurveTo(px+r*1.05,py-h*.55,px+r*.5,py-h*.85,px,py-h);g.bezierCurveTo(px-r*.5,py-h*.85,px-r*1.05,py-h*.55,px-r,py);g.fill();
  g.strokeStyle=C(tint(c,-.24));g.lineWidth=1;for(let i=1;i<n;i++){const f=i/n,w=r*Math.sqrt(1-f*f*.9)*.97;g.beginPath();g.ellipse(px,py-h*f*.86,w,w*.42,0,.15,2.99);g.stroke()}
}
SP.hall=()=>{
  const lv=HALL,q=hallLook(Math.floor(lv/10)),f=Math.floor(lv/10),[top,wl,wr]=q.w,H0=hallH(lv),n=lv+1,parts=1+Math.min(2,f),cap=[27,26,30,42,40,34][q.s],z1=H0-cap,trim=(a,b,z,h)=>box(a,a,b,b,z,z+h,q.t,tint(q.t,-.06),tint(q.t,-.24));
  shade(34);
  box(.01,.01,.99,.99,0,3,'#efe4d4','#d8cab6','#b9aa96');box(.06,.06,.94,.94,3,6,'#fffaf0','#e6dccf','#c5b8a9');
  let z=6,left=n,a=.13,b=.87;
  for(let i=0;i<parts;i++){
    const share=i==parts-1?left:Math.max(1,Math.round(n/parts*(1.15-i*.15))),h=(z1-6)*share/n;a=.13+i*.075;b=1-a;
    box(a,a,b,b,z,z+h,top,wl,wr);hallRows(a,b,z+(i?1:0),z+h-1,share,q.t);z+=h;trim(a-.025,b+.025,z,2.4);z+=2.4;left-=share;
    if(i<parts-1)for(const[u,v]of[[a+.03,b-.03],[b-.03,b-.03],[b-.03,a+.03]])dot(u,v,z+3,3,i%2?q.r[0]:'#5aa657');
  }
  if(!BK){ /* front steps, door and canopy */
    for(let i=0;i<3;i++)box(.36-i*.02,.87+i*.045,.64+i*.02,.93+i*.045,0,6-i*2,'#fffaf0','#e6dccf','#c5b8a9');
    poly('#6b3f30',[.42,.872,6],[.58,.872,6],[.58,.872,20],[.42,.872,20]);poly(lit?'rgb(255,214,120)':'#8a5a45',[.44,.874,6],[.495,.874,6],[.495,.874,18],[.44,.874,18]);poly(lit?'rgb(255,214,120)':'#8a5a45',[.505,.874,6],[.56,.874,6],[.56,.874,18],[.505,.874,18]);
    for(const u of[.37,.63])line('#fffaf0',2.6,[u,.98,5],[u,.98,22]);box(.33,.86,.67,1.01,22,25,q.t,q.r[0],q.r[1]);
  }
  const s=q.s,[r,rd]=q.r;
  if(s==0){gable(a-.05,a-.02,b+.05,b+.02,z,17,r,rd,wr,wl);gable(a+.1,a+.12,b-.1,b-.12,z+9,15,r,rd,wr,wl);for(const u of[a+.05,b-.05])line('#f3cb62',2.2,[u,.5,z+23],[u,.5,z+31]);dot(.5,.5,z+26,2.4,'#f3cb62')}
  if(s==1){const c=.02,p=[.5,.5,z+22],A=[a-c,b+c,z],E=[b+c,b+c,z],F=[b+c,a-c,z],[l,k]=M<0?[rd,r]:[r,rd];face3(l,.25,-.1,2.4,A,E,p);face3(k,.1,-.16,2.4,E,F,p);dot(.5,b-.09,z+7,5,'#fffaf0');dot(.5,b-.085,z+7,3.8,lit?'rgb(255,226,140)':'#fff3d9');line('#4b2c45',1,[.5,b-.08,z+7],[.5,b-.08,z+10]);line('#f3cb62',2,[.5,.5,z+21],[.5,.5,z+29]);dot(.5,.5,z+29,2,'#f3cb62')}
  if(s==2){cyl(.5,.5,14,z,z+6,'#f3ebe0','#cfc3b6','#fffaf0');puff(X(.5,.5),Y(.5,.5,z+12),14,r,.96);cyl(.5,.5,4.4,z+22,z+27,'#fffaf0','#d3c7ba','#fffaf0');dot(.5,.5,z+29,4.2,r);line(r,1.8,[.5,.5,z+31],[.5,.5,z+39])}
  if(s==3){for(const[w,u,h]of[[15,0,4],[12,4,4],[9,8,4]])cyl(.5,.5,w,z+u,z+u+h,r,rd,tint(r,.24));bullet(.5,.5,z+12,8,15,r,4);line(r,2.8,[.5,.5,z+25],[.5,.5,z+34]);line(tint(r,.3),1.4,[.5,.5,z+34],[.5,.5,z+45])}
  if(s==4){const w=(b-a)*.27;bullet(a+w,a+w,z,7,22,r);bullet(a+w,b-w,z,7,22,r);bullet(b-w,a+w,z,7,22,r);bullet(.5,.5,z,11,38,r,8);bullet(b-w,b-w,z,7,22,r);line('#f3cb62',2,[.5,.5,z+37],[.5,.5,z+45])}
  if(s==5){const gem=(u,v,w,h)=>{const x=X(u,v),y=Y(u,v,z),t=(c,...p)=>{g.fillStyle=lit?c:C(c);g.beginPath();for(const[i,j]of p)g.lineTo(x+i,y-j);g.fill()};t(lit?'#bfe6ff':r,[-w,h*.24],[0,-w*.5],[0,h]);t(lit?'#8cc4f0':rd,[w,h*.24],[0,-w*.5],[0,h]);t('#ffffff',[-w*.4,h*.3],[-w*.12,h*.2],[0,h*.94])};gem(a+.1,.5,6,18);gem(.5,a+.1,6,18);gem(.5,.5,11,40);gem(.5,b-.1,6,18);gem(b-.1,.5,6,18)}
  line('#e9dfd0',1.7,[.95,.95,3],[.95,.95,40]);dot(.95,.95,41,1.8,'#f3cb62');
  glow(.5,1,14,48);if(f)glow(.5,.5,H0-cap*.4,34+Math.min(20,f*4));
};
function hallFlag(){const w=sway(1,2),x=X(.95,.95),y=Y(.95,.95,40),q=hallLook(Math.floor(HALL/10)).r[0];g.fillStyle=C(q);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y+w,x+16,y+2);g.lineTo(x+16,y+11);g.quadraticCurveTo(x+8,y+9+w,x,y+10);g.fill()}

/* how many distinct directions each thing has */
const TURNS={hall:4,stall:2,trader:4,cook:4,chief:4,farmer:4,lumber:4,wright:4,fisher:4,herder:4,coop:4,cow:2,fishing:2,statue:2,barn:4,kitchen:4,roaster:4,bakery:4,row:4,temple:4,apt:4,clock:4,house:4,big:4,shop:4,cafe:4,mill:4,school:4,bench:4,well:2};
function thing(k,s,r=0){M=r&1?-1:1;BK=r>1;SP[k](k=='tree'?+(s>.6):s,s);M=1;BK=false;FORM=STARS=0;AGE=1;WARES=null}
/* flat tiles */
function sq(c,m=0){poly(c,[m,m],[1-m,m],[1-m,1-m],[m,1-m])}
const slab=(c,a,b,u,v)=>poly(c,[a,b],[u,b],[u,v],[a,v]);
function pave(x,y,q){
  if(q.road=='dirt'){sq(q.a);for(let i=0;i<5;i++)dot(.15+hash(x,y,i)*.7,.15+hash(y,x,i+9)*.7,0,3+hash(x,i,y)*2,i%2?q.b:q.c,.5);return}
  sq(q.a,-.01);
  if(q.road=='slab')for(let i=0;i<2;i++)for(let j=0;j<2;j++){const h=hash(x*2+i,y*2+j,3);slab(tint(h<.5?q.b:q.c,(h-.5)*.2),i*.5+.03,j*.5+.03,i*.5+.47,j*.5+.47)}
  if(q.road=='brick')for(let r=0;r<5;r++)for(let i=-1;i<3;i++){const u=Math.max(0,i*.4+(r%2)*.2+.02),v=Math.min(1,i*.4+(r%2)*.2+.38);if(v>u)slab(hash(x*3+i,y*5+r,4)<.62?q.b:q.c,u,r*.2+.02,v,r*.2+.18)}
  if(q.road=='check'){for(let i=0;i<2;i++)for(let j=0;j<2;j++)if((i+j)%2)slab(q.b,i*.5,j*.5,i*.5+.5,j*.5+.5);poly(q.c,[.5,.36],[.64,.5],[.5,.64],[.36,.5])}
  if(q.road=='mosaic'){poly(q.b,[.5,.04],[.96,.5],[.5,.96],[.04,.5]);poly(q.c,[.5,.26],[.74,.5],[.5,.74],[.26,.5]);poly(q.a,[.5,.4],[.6,.5],[.5,.6],[.4,.5])}
}
function ground(k,x,y,c){
  if(k=='soil'){
    if(c=='lotus'){sq('#8a6a4a',.03);slab('#4d9caa',.08,.08,.92,.92);slab('#6fbcc2',.08,.08,.84,.84);return}
    sq('#8a5a3c',.03);for(let i=0;i<4;i++)poly('#a8714b',[.08,.09+i*.22],[.92,.09+i*.22],[.92,.23+i*.22],[.08,.23+i*.22])
  }
  if(k=='road')pave(x,y,styled(styleNo()));
  if(k=='pond'){dot(.5,.5,0,28,'#c9bba9',.5);dot(.5,.5,0,25,'#5fb0b5',.5);dot(.46,.46,0,19,'#7cc9c8',.5);for(const[a,b,f]of[[.35,.6,1],[.62,.42,0],[.6,.68,1]]){dot(a,b,0,5,'#4f9a55',.55);if(f){dot(a,b,3,2.8,'#f7b3c2');dot(a,b,4,1.3,'#fff0c4')}}}
}

/* ---------- villagers ---------- */
let folk=[];
const walk=(x,y)=>{if(bridge(x,y))return 8;const t=at(x,y);if(!mine(x,y))return gate(x,y)&&!t?8:0;return !t?1:t.k=='road'?8:0};
function spawn(){ /* they step out of homes in sight; where there are none, they come along the road */
  const s=[];for(const i of D.homes)if(seen(KX(i),KY(i)))for(const[a,b]of DIR){const x=KX(i)+a,y=KY(i)+b;if(walk(x,y))s.push([x,y])}
  if(s.length<8||Math.random()<.2)for(const i of D.spots.road||[])if(seen(KX(i),KY(i)))s.push([KX(i),KY(i)]);
  if(!s.length)return;
  const[x,y]=s[Math.random()*s.length|0],r=Math.random();
  folk.push({x,y,tx:x,ty:y,px:x,py:y,f:1,lane:(Math.random()-.5)*.4,sp:.35+Math.random()*.25,c:['#e2654a','#4d7f96','#f0b443','#7a67a8','#b7688a','#4f8a4b'][r*6|0],hat:Math.random()<.45,hair:['#3b2a35','#6b4433','#8d8a92'][r*17%3|0],wait:0});
}
function stepFolk(dt){
  if(cam.z<FAR){folk=[];return}
  const want=Math.min(lean?28:44,Math.ceil(S.pop*(lit?.3:.8))),far=Math.max(W,H*1.6)/cam.z*.75+300;
  if(folk.length<want&&Math.random()<dt*(folk.length<want/2?5:2))spawn();
  if(folk.length>want&&Math.random()<dt)folk.shift();
  folk=folk.filter(v=>walk(v.tx,v.ty)&&Math.abs((v.x-v.y)*32-cam.x)<far&&Math.abs((v.x+v.y)*16-cam.y)<far);
  for(const v of folk){
    if(v.wait>0){v.wait-=dt;continue}
    v.f+=dt*v.sp;
    if(v.f>=1){
      const o=DIR.map(([a,b])=>[v.tx+a,v.ty+b]).map(p=>[p,walk(...p)*(p[0]==v.px&&p[1]==v.py?.08:1)]),sum=o.reduce((a,b)=>a+b[1],0);
      v.px=v.tx;v.py=v.ty;v.f=0;
      if(!sum){v.wait=2;continue}
      let r=Math.random()*sum;for(const[p,w]of o)if((r-=w)<=0&&w){[v.tx,v.ty]=p;break}
      if(Math.random()<.12)v.wait=1+Math.random()*3;
    }
    v.x=v.px+(v.tx-v.px)*v.f;v.y=v.py+(v.ty-v.py)*v.f;
  }
}
function cloth(c,y,h){const e=g.createLinearGradient(0,y,0,y+h);e.addColorStop(0,C(tint(c,.2)));e.addColorStop(1,C(tint(c,-.2)));return e}
function villager(v){
  g.fillStyle=cloth(v.c,Y(0,0,11),10);g.beginPath();g.roundRect(X(0,0)-3.4,Y(0,0,11),6.8,10,3);g.fill();
  dot(0,0,14,3.7,'#f3c9a2');
  if(v.hat){dot(0,0,16,6,'#e8c876',.42);dot(0,0,18,3,'#d8b25c',.7)}
  else{g.fillStyle=C(v.hair);g.beginPath();g.arc(X(0,0),Y(0,0,15),3.8,3.14,6.28);g.fill()}
}
function person(v){
  const o=v.lane*.7+.5,x=(v.x-v.y)*32,y=(v.x+v.y+o*2)*16,b=still||v.wait>0?0:Math.abs(Math.sin(T*7*v.sp*2+v.lane*20))*1.6;
  blur(x,y,8,4.4,'44,38,82',.5);
  stick(picture('v'+v.c+(v.hat?'h':v.hair),20,26,4,1e9,()=>villager(v)),x,y-b);
  if(v.bag){g.fillStyle=C('#e6c79a');g.beginPath();g.roundRect(x+2.4,y-b-8,5.4,6,1.4);g.fill();g.fillStyle=C(v.bag);g.beginPath();g.arc(x+3.8,y-b-8.4,1.8,0,7);g.arc(x+6.4,y-b-8.4,1.8,0,7);g.fill()}
}

function evoDraw(t,s,a,u){ /* flickers between what it was and what it becomes; four homes in one do it together */
  const m=u?1:.5,w=u?1.9:1,now=lookOf(t),was=WAS.get(t)??now,top=Math.max(170,tallOf(t)+70),cx=X(m,m),cy=Y(m,m),q=Math.min(1,a/2.2),turnOn=Math.floor(a*a*3.2)%2;
  const e=g.createLinearGradient(0,cy-top,0,cy+10);e.addColorStop(0,'rgba(255,240,180,0)');e.addColorStop(1,`rgba(255,240,180,${.25+q*.5})`);g.fillStyle=e;g.fillRect(cx-(30+q*8)*w,cy-top,(60+q*16)*w,top+8);
  dot(m,m,0,(30+q*16)*w,`rgba(255,240,180,${.3+.3*q})`,.5);
  for(let i=0;i<14*w;i++){const f=(a*.9+i/14)%1,b=i*2.4+a*2;dot(m+Math.cos(b)*.6*w*(1-f*.5),m+Math.sin(b)*.6*w*(1-f*.5),f*80*w,2.6*(1-f)+.6,'rgb(255,236,150)')}
  g.save();g.translate(cx,cy);const z=1+Math.sin(a*13)*.05*q+q*.06;g.scale(z,z);g.translate(-cx,-cy);
  const l=turnOn?now:was;FLASH=a>.3;STARS=l>1?starsOf(t):0;if(u)bigThing(t.k,l,s,t.r);else{FORM=l;thing(t.k,s,t.r)}FLASH=false;g.restore();
  glows.push([cx,cy-24*w,(60+q*60)*w]);
}
/* worker: kind of job, stage 0 to 2, swing while working, and the load on the back */
const GARB={farmer:['#5a9a4c','#e8c876'],lumber:['#c4544a','#7c5140'],wright:['#e0a43c','#f6ecd8'],fisher:['#3f7fa0','#f0d27a'],herder:['#d9748a','#fff6e3'],trader:['#8a6ab8','#e8c876'],cook:['#3f9a90','#fffaf0'],chief:['#4f62a8','#ecdfc2']};
function worker(px,py,z,job,stage,dir,bob,swing,carry,sh=true){
  const[shirt,hat]=GARB[job],R=(c,a,b,w,h,o)=>{g.fillStyle=w*h>24?cloth(c,b,h):C(c);g.beginPath();g.roundRect(a,b,w,h,o);g.fill()},O=(c,a,b,w,h=w)=>{if(w>=2.2&&!FLASH)return puff(a,b,w,c,h/w);g.fillStyle=C(c);g.beginPath();g.ellipse(a,b,w,h,0,0,7);g.fill()};
  g.save();g.translate(px,py);if(sh)blur(0,0,10*z,5*z,'44,38,82',.5);
  g.scale(dir*z,z);g.translate(0,-bob);
  R('#4b3b52',-3.4,-4.5,2.8,4.8,1);R('#4b3b52',.6,-4.5,2.8,4.8,1);
  if(carry&&job!='trader'){if(carry=='wood'){for(const[a,b]of[[-8,-13],[-8,-9.5]]){R('#8b5e45',a-2,b,10,3.4,1.6);O('#e0b985',a-2,b+1.7,1.5)}}else{R('#a8714b',-10,-13,6.5,8,2);for(const[a,b]of[[-8.6,-13.4],[-5.6,-13.6],[-7,-15]])O((CROPS[carry]||GOODS[carry]||FISH[carry]).c,a,b,2.3)}}
  R(stage?shirt:'#c9b79c',-4,-13,8,10,3);
  if(stage)R('#fff6e3',-1.2,-11,4.6,6.4,1.4);else R(shirt,-4,-13,8,3.4,2);
  if(stage>1){R('#f3c23f',-4,-6.4,8,2,1);R('#f3c23f',-5,-13,10,2,1)}
  O('#f3c9a2',0,-16.4,4);O('#4b2c45',1.7,-16.4,.6);
  if(job=='cook'&&stage){R(stage>1?'#f3c23f':hat,-3.9,-20.6,7.8,2.6,1);O(hat,-2.3,-22.6,3,2.7);O(hat,2.3,-22.6,3,2.7);O(hat,0,-23.4,3.4,3)}
  else if(stage){O(hat,0,-18.6,7,2.2);O(hat,0,-20,3.8,2.8);R(stage>1?'#f3c23f':shirt,-3.8,-20,7.6,1.5,.6)}else{g.fillStyle=C('#3b2a35');g.beginPath();g.arc(0,-17,4.2,3.1,6.1);g.fill()}
  const steel=stage>1?'#f3c23f':'#c3ccd2';
  if(job=='trader'){ /* a shoulder pole with a basket at each end */
    R('#8b5e45',-13,-13.6,26,1.5,.7);for(const a of[-12.4,12.4]){R('#e9d9b4',a-.4,-12.6,.8,6,0);R('#c98f5f',a-3.6,-7.4,7.2,4.8,1.6);if(carry)for(const b of[-1.8,1.6,0])O((CROPS[carry]||GOODS[carry]||FISH[carry]).c,a+b,b?-7.8:-9.2,2.3)}
    O('#f3c9a2',3.4,-12.2,1.5);g.restore();return;
  }
  g.translate(3.6,-9);g.rotate(swing);
  if(job=='fisher'){R('#7c5140',0,-16,1.3,18,.6);g.strokeStyle='#fff6e3';g.lineWidth=.6;g.beginPath();g.moveTo(.6,-16);g.lineTo(9,-2);g.stroke()}
  else if(job=='herder'){R('#c3ccd2',-1,0,5,5,1);R(steel,-1,-.8,5,1.4,.6)}
  else if(job=='cook'){R('#a8714b',-.6,-9,1.3,11,.6);O(steel,.4,-10.4,3.1,2.5)}
  else if(job=='chief'){R('#8b5e45',-.7,-13,1.6,19,.7);O(stage>1?'#f3c23f':'#c98f5f',.1,-13.6,2.3)}
  else{R('#8b5e45',-.7,-10,1.5,12,.7);if(job=='farmer')R(steel,-.5,-11,6,1.8,.6);if(job=='lumber'){g.fillStyle=C(steel);g.beginPath();g.moveTo(.6,-11);g.lineTo(5.4,-12.4);g.lineTo(5.4,-6);g.lineTo(.6,-7.6);g.fill()}if(job=='wright')R(steel,-2.6,-12,6.4,3.4,.8)}
  O('#f3c9a2',0,0,1.5);g.restore();
}
function workerAt(c){
  const o=.5+c.lane*.6,x=(c.x-c.y)*32,y=(c.x+c.y+o*2)*16,w=c.st=='work'&&!c.path.length&&c.wait<=0,st=stageOf(c.w),z=[.88,1.02,1.18][st],j=c.home.k,dir=c.dir||1,load=Object.keys(c.w.c)[0];
  if(w&&!still)worker(x,y,z,j,st,dir,0,j=='fisher'?.5+Math.sin(T*2)*.12:j=='herder'?Math.sin(T*7)*.3:j=='chief'?.12+Math.sin(T*3)*.1:j=='cook'?.6+Math.sin(T*6)*.35:.5+Math.sin(T*9)*.8,load);
  else{
    const bob=c.path.length&&c.wait<=0&&!still?Math.abs(Math.sin(T*9+c.lane*9))*1.7:0;blur(x,y,10*z,5*z,'44,38,82',.5);
    stick(picture(['w',j,st,dir,load||''].join(),48,34,6,1e9,()=>worker(0,0,z,j,st,dir,0,.15,load,false)),x,y-bob);
  }
  if(st>1){const a=T*1.5;g.fillStyle='#ffe08a';for(let i=0;i<2;i++){g.beginPath();g.arc(x+Math.cos(a+i*3.14)*8*z,y-12*z+Math.sin(a+i*3.14)*4*z,1.2*z,0,7);g.fill()}}
}

