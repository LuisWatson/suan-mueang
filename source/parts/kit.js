/* ---------- light and drawing kit ---------- */
const cv=$('game'),main=cv.getContext('2d',{alpha:false});let g=main,OX=0,OY=0;
let L=[1,1,1],lit=false,cache=new Map();
const KEYS=[[0,1,.9,.82],[.08,1,1,1],[.52,1,1,1],[.64,1,.8,.68],[.73,.45,.48,.78],[.92,.45,.48,.78],[1,1,.9,.82]];
let wet=0;
function setLight(p){
  let i=1;while(KEYS[i][0]<p)i++;
  const a=KEYS[i-1],b=KEYS[i],f=(p-a[0])/(b[0]-a[0]),q=j=>Math.round((a[j]+(b[j]-a[j])*f)*(1-wet*[0,.2,.15,.08][j])*50)/50,n=[q(1),q(2),q(3)];
  if(n.join()!=L.join()){L=n;cache.clear()}
  lit=p>.62&&p<.97;
}
let FLASH=false,FORM=0,AGE=1;
function C(h){
  if(FLASH)return'#fffbe8';
  let c=cache.get(h);if(c)return c;
  const v=parseInt(h.slice(1),16);
  c=`rgb(${(v>>16)*L[0]|0},${(v>>8&255)*L[1]|0},${(v&255)*L[2]|0})`;cache.set(h,c);return c;
}
/* facing: M=-1 mirrors a sprite, BK shows its back; together they give four directions */
let M=1,BK=false;
const X=(x,y)=>(OX-OY+M*(x-y))*32, Y=(x,y,z=0)=>(OX+x+OY+y)*16-z;
/* soft shading: hex moved towards warm light (k>0) or cool shadow (k<0) */
const tints=new Map();
function tint(h,k){
  const key=h+k;let c=tints.get(key);if(c)return c;
  const v=parseInt(h.slice(1),16),to=[70,48,104];
  c='#'+[v>>16,v>>8&255,v&255].map((q,i)=>Math.round(k>0?Math.min(255,q*(1+k*.75)+(255-q)*k*[.34,.28,.12][i]):q-(to[i]-q)*k).toString(16).padStart(2,'0')).join('');tints.set(key,c);return c;
}
/* pre-drawn balls and blurs, so softness costs one drawImage */
const stamps=new Map();
function stamp(key,paint){
  let c=stamps.get(key);if(c)return c;
  if(stamps.size>400)stamps.clear();
  c=document.createElement('canvas');c.width=c.height=96;paint(c.getContext('2d'));stamps.set(key,c);return c;
}
function puff(x,y,r,h,sy=1){
  const mid=C(h),im=stamp(mid+h,q=>{const e=q.createRadialGradient(36,28,2,46,44,54);e.addColorStop(0,C(tint(h,.34)));e.addColorStop(.42,mid);e.addColorStop(1,C(tint(h,-.17)));q.fillStyle=e;q.beginPath();q.arc(48,48,47,0,7);q.fill()});
  g.drawImage(im,x-r,y-r*sy,r*2,r*2*sy);
}
function blur(x,y,rx,ry,rgb,a){
  const im=stamp('b'+rgb,q=>{const e=q.createRadialGradient(48,48,0,48,48,48);for(let i=0;i<=8;i++)e.addColorStop(i/8,`rgba(${rgb},${Math.pow(Math.cos(i/8*Math.PI/2),2)})`);q.fillStyle=e;q.fillRect(0,0,96,96)}),o=g.globalAlpha;
  g.globalAlpha=o*a;g.drawImage(im,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o;
}
/* a face that fades from light at the top to shade at the foot, with rounded corners */
function face3(c,k1,k2,w,...p){
  let a=1e9,b=-1e9;const q=p.map(v=>{const y=Y(v[0],v[1],v[2]||0);a=Math.min(a,y);b=Math.max(b,y);return[X(v[0],v[1]),y]});
  if(b-a<5)g.fillStyle=C(c);else{const e=g.createLinearGradient(0,a,0,b);e.addColorStop(0,C(tint(c,k1)));e.addColorStop(1,C(tint(c,k2)));g.fillStyle=e}
  g.beginPath();for(const v of q)g.lineTo(...v);g.closePath();g.fill();
  if(w&&g.globalAlpha==1){g.strokeStyle=g.fillStyle;g.lineWidth=w;g.lineJoin='round';g.stroke()}
}
function poly(c,...p){g.fillStyle=c[0]=='#'?C(c):c;g.beginPath();for(const q of p)g.lineTo(X(q[0],q[1]),Y(q[0],q[1],q[2]||0));g.closePath();g.fill()}
function box(x0,y0,x1,y1,a,b,top,l,r){
  if(M<0)[l,r]=[r,l];
  face3(l,.14,-.1,1.2,[x0,y1,a],[x1,y1,a],[x1,y1,b],[x0,y1,b]);
  face3(r,.04,-.2,1.2,[x1,y0,a],[x1,y1,a],[x1,y1,b],[x1,y0,b]);
  face3(top,.06,.06,1.2,[x0,y0,b],[x1,y0,b],[x1,y1,b],[x0,y1,b]);
}
function gable(x0,y0,x1,y1,z,h,roof,dark,wall,sunny=wall){
  if(M<0)wall=sunny;
  const m=(y0+y1)/2,o=.07;
  face3(wall,.05,-.22,0,[x1,y0,z],[x1,y1,z],[x1,m,z+h]);
  face3(dark,0,-.1,3.4,[x0-o,y1+o,z-5],[x1+o,y1+o,z-5],[x1+o,m,z+h],[x0-o,m,z+h]);
  face3(roof,.3,-.12,3.4,[x0-o,y1+o,z-4],[x1+o,y1+o,z-4],[x1+o,m,z+h+2],[x0-o,m,z+h+2]);
  poly(dark,[x1+o,y1+o,z-4],[x1+o,y1+o,z-7],[x1+o,m,z+h-2],[x1+o,m,z+h+2]);
  poly(dark,[x1+o,y0-o,z-4],[x1+o,y0-o,z-7],[x1+o,m,z+h-2],[x1+o,m,z+h+2]);
  poly(dark,[x0-o,y1+o,z-4],[x1+o,y1+o,z-4],[x1+o,y1+o,z-6],[x0-o,y1+o,z-6]);
}
let glows=[];
const pane=()=>lit?'rgb(255,214,120)':'#8fc3cf';
function winL(y,a,b,z0,z1){poly('#fff3d9',[a-.03,y,z0-1.5],[b+.03,y,z0-1.5],[b+.03,y,z1+1.5],[a-.03,y,z1+1.5]);poly(pane(),[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1])}
function winR(x,a,b,z0,z1){poly('#f0dcb8',[x,a-.03,z0-1.5],[x,b+.03,z0-1.5],[x,b+.03,z1+1.5],[x,a-.03,z1+1.5]);poly(pane(),[x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1])}
function glow(x,y,z,r){if(lit)glows.push([X(x,y),Y(x,y,z),r])}
function dot(x,y,z,r,c,sy=1){
  if(c[0]=='#'&&r>=2.6&&sy>.6&&!FLASH)return puff(X(x,y),Y(x,y,z),r,c,sy);
  g.fillStyle=c[0]=='#'?C(c):c;g.beginPath();g.ellipse(X(x,y),Y(x,y,z),r,r*sy,0,0,7);g.fill()}
function line(c,w,...p){g.strokeStyle=C(c);g.lineWidth=w;g.lineCap='round';g.beginPath();for(const q of p)g.lineTo(X(q[0],q[1]),Y(q[0],q[1],q[2]||0));g.stroke()}
const shade=(r=20,x=.54,y=.52)=>blur(X(x,y),Y(x,y),r*1.45,r*.78,'44,38,82',.5);
let T=0;
const sway=(s,a=1.5)=>still?0:Math.sin(T*1.6+s*6)*a;

let WORK=false;
const smoke=(x,y,z)=>{if(!WORK||still)return;for(let i=0;i<4;i++){const f=(T*.35+i/4)%1;g.globalAlpha=(1-f)*.6;dot(x+f*.12,y-f*.12,z+f*30,3+f*6,'#fff6e3')}g.globalAlpha=1};
function cyl(x,y,rad,a,b,c,dark,top){
  const cx=X(x,y);g.fillStyle=C(c);g.beginPath();g.ellipse(cx,Y(x,y,a),rad,rad*.5,0,0,3.142);g.lineTo(cx-rad,Y(x,y,b));g.lineTo(cx+rad,Y(x,y,b));g.fill();
  g.fillStyle=C(dark);g.beginPath();g.ellipse(cx,Y(x,y,a),rad,rad*.5,0,0,1.2);g.lineTo(cx+rad*.36,Y(x,y,b));g.lineTo(cx+rad,Y(x,y,b));g.fill();
  dot(x,y,b,rad,top,.5);
}
function fence(back){
  const e=back?[[[.06,.06],[.94,.06]],[[.06,.06],[.06,.94]]]:[[[.06,.94],[.94,.94]],[[.94,.06],[.94,.94]]];
  for(const[a,b]of e){for(let i=0;i<5;i++){const f=i/4,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;line('#d8b98c',2.2,[x,y,0],[x,y,9])}for(const z of[4,7.5])line('#e9d0a4',1.6,[...a,z],[...b,z])}
}
function silo(x,y,h,roof){cyl(x,y,9,0,h,'#e8dcc8','#c9b99f','#f6ecd8');g.fillStyle=C(roof);const cx=X(x,y),cy=Y(x,y,h);g.beginPath();g.moveTo(cx-10,cy);g.quadraticCurveTo(cx,cy+9,cx+10,cy);g.lineTo(cx,cy-13);g.fill()}
const ROOF={farmer:['#6f9a4c','#4f7636'],lumber:['#a0522f','#783a20'],wright:['#d08a3a','#a3672a'],fisher:['#3f7fa0','#2d6080'],herder:['#b8566a','#8f3f50'],trader:['#8a6ab8','#654a90'],cook:['#3f9a90','#2c6f68'],chief:['#4f62a8','#38477f']};
function hut(){ /* first form: bamboo and straw */
  shade(23);
  for(const[a,b]of[[.26,.74],[.72,.74],[.72,.3]])line('#8b6a42',2.4,[a,b,0],[a,b,6]);
  box(.26,.28,.72,.74,5,19,'#d8b878','#d2ae6a','#a9874a');
  for(let i=1;i<5;i++)line('#b8954f',.9,[.26+i*.092,.74,5],[.26+i*.092,.74,19]);
  if(!BK)poly('#5b4030',[.42,.74,5],[.56,.74,5],[.56,.74,16],[.42,.74,16]);
  if(lit)winR(.72,.42,.56,10,16);
  gable(.2,.22,.78,.8,20,21,'#e0bd62','#b08c3c','#a9874a','#d2ae6a');
  for(let i=0;i<6;i++)line('#c9a349',1.1,[.2+i*.115,.86,17],[.2+i*.115,.53,41]);
  glow(.5,.9,12,28);
}
function timber(roof,dark){ /* second form: raised timber house with a porch */
  shade(29);
  for(const[a,b]of[[.14,.9],[.5,.9],[.86,.9],[.86,.5],[.86,.16]])line('#6b4636',3,[a,b,0],[a,b,9]);
  box(.1,.12,.9,.94,8,11,'#b98054','#94603f','#7c5140');
  box(.16,.16,.84,.64,11,28,'#d99a63','#d99a63','#b07444');
  winL(.64,.22,.36,16,24);if(BK)winL(.64,.62,.76,16,24);else poly('#6b3f30',[.46,.64,11],[.6,.64,11],[.6,.64,25],[.46,.64,25]);winR(.84,.3,.48,16,24);
  gable(.12,.12,.88,.68,29,23,roof,dark,'#b07444','#d99a63');
  if(!BK){for(const a of[.2,.8])line('#94603f',2.4,[a,.88,11],[a,.88,24]);poly(dark,[.14,.66,29],[.86,.66,29],[.86,.94,22],[.14,.94,22]);poly(roof,[.14,.66,30],[.86,.66,30],[.86,.94,23],[.14,.94,23]);
    for(let i=0;i<4;i++)poly('#a8714b',[.44,.95+i*.03,8-i*2.4],[.6,.95+i*.03,8-i*2.4],[.6,.98+i*.03,8-i*2.4],[.44,.98+i*.03,8-i*2.4])}
  glow(.5,.9,16,42);
}
function grand(roof,dark){ /* third form: a great Thai house with tiered roofs and gilded finials */
  shade(32);
  box(.03,.05,.97,.97,0,4,'#efe4d4','#d8cab6','#b9aa96');
  for(const a of[.1,.36,.64,.9])line('#6b4636',3.4,[a,.92,4],[a,.92,13]);for(const b of[.12,.5])line('#6b4636',3.4,[.92,b,4],[.92,b,13]);
  box(.06,.08,.94,.94,12,15,'#c98f5f','#a8714b','#7c5140');
  box(.12,.12,.88,.66,15,35,'#b5533c','#b5533c','#8a3b2b');
  for(const a of[.12,.35,.61,.84])poly('#f3c23f',[a,.66,15],[a+.03,.66,15],[a+.03,.66,35],[a,.66,35]);
  winL(.66,.19,.31,21,31);winL(.66,.67,.79,21,31);if(BK)winL(.66,.43,.55,21,31);else poly('#5b2f25',[.42,.66,15],[.57,.66,15],[.57,.66,31],[.42,.66,31]);winR(.88,.28,.48,21,31);
  gable(.06,.08,.94,.72,36,19,roof,dark,'#f3c23f','#ffdc73');
  gable(.2,.18,.82,.62,47,22,roof,dark,'#8a3b2b','#b5533c');
  const gold='#f3c23f';for(const[a,z]of[[.13,69],[.89,69]])line(gold,2.4,[a,.4,z-1],[a,.4,z+9]);for(const[a,b]of[[1.01,.79],[-.01,.79]])line(gold,2.4,[a,b,31],[a+(a>.5?.06:-.06),b+.03,38]);
  if(!BK){for(let i=0;i<9;i++)line('#c98f5f',1.6,[.08+i*.105,.93,15],[.08+i*.105,.93,21]);line('#d9a26e',2,[.07,.93,21],[.93,.93,21]);
    for(const a of[.24,.74]){line('#5b4a66',1,[a,.8,34],[a,.8,29]);dot(a,.8,27,3.4,lit?'rgb(255,214,120)':'#e2654a',1.2)}}
  glow(.24,.8,26,34);glow(.74,.8,26,34);glow(.5,.95,14,46);
}
const face2=(c,...p)=>{g.fillStyle=C(c);g.beginPath();for(const v of p)g.lineTo(...v);g.closePath();g.fill()};
function tools1(job){ /* the trade, laid out in front; more of it with each form */
  if(BK)return;const n=Math.min(FORM,2)+1;
  if(job=='farmer')for(let i=0;i<n+1;i++){dot(.12+i*.11,1.02-i*.02,4,4.6,'#e8c25e',.9);dot(.12+i*.11,1.02-i*.02,5,2,'#c99b3e',.9)}
  if(job=='lumber')for(let k=0;k<Math.min(2,n);k++)for(let i=0;i<n+1-k;i++){const x=.1+i*.1+k*.05;line('#8b5e45',5.4,[x,.88,3+k*5],[x,1.04,3+k*5]);dot(x,1.05,3+k*5,2.7,'#e0b985')}
  if(job=='wright'){for(let i=0;i<n+1;i++)box(.08,.96,.4,1.05,i*2.4,i*2.4+2,'#ecc892','#d4a868','#a87c48');line('#c3ccd2',1.6,[.12,1,n*2.4+4],[.34,1,n*2.4+7])}
  if(job=='fisher'){line('#7c5140',1.6,[.06,1.02,0],[.06,1.02,22]);line('#7c5140',1.6,[.4,1.02,0],[.4,1.02,22]);line('#7c5140',1.4,[.06,1.02,21],[.4,1.02,21]);for(let i=0;i<n+1;i++){const x=.13+i*.075;line('#e9d9b4',.8,[x,1.02,21],[x,1.02,17]);dot(x,1.02,12.5,2.1,'#a9b8c9',2)}}
  if(job=='trader')for(let i=0;i<n+1;i++){const x=.08+i*.16,c=['#ec8436','#dc4b3c','#7cb655','#efb734'][i];box(x,.95,x+.13,1.06,0,5,'#e0b985','#c08a58','#94603f');puff(X(x+.065,1),Y(x+.065,1,6),4,c,.75)}
  if(job=='cook')for(let i=0;i<n;i++){const x=.13+i*.17;cyl(x,1,5.4,0,7,'#9aa5ae','#717d87','#5b4a55');dot(x,1,8,4,['#ec8436','#7cb655','#dc4b3c'][i],.5);line('#6b7680',1.2,[x-.09,1,6],[x-.12,1,6]);line('#6b7680',1.2,[x+.09,1,6],[x+.12,1,6])}
  if(job=='chief'){ /* the pole with the village loudspeakers */
    const h=24+n*7,px=X(.1,1);dot(.1,1,0,4.6,'#8d858c',.5);line('#7c5140',2.6,[.1,1,0],[.1,1,h]);dot(.1,1,h+1,2,'#f3c23f');
    for(let i=0;i<n+1;i++){const s=i%2?1:-1,y=Y(.1,1,h-4-(i>>1)*9);face2('#dfe6ea',[px+s*1.5,y-1.4],[px+s*9.5,y-5],[px+s*9.5,y+4.4],[px+s*1.5,y+1.4]);g.fillStyle=C('#8e9aa4');g.beginPath();g.ellipse(px+s*9.5,y-.3,1.7,4.7,0,0,7);g.fill()}
  }
  if(job=='herder')for(let i=0;i<n;i++){const x=.14+i*.13;cyl(x,1,4,0,8,'#dfe6ea','#aab6be','#f2f5f7');cyl(x,1,2.4,8,11,'#c3ccd2','#96a3ab','#dfe6ea')}
}
const jobHouse=j=>{const[a,b]=ROOF[j];FORM==0?hut():FORM==1?timber(a,b):FORM==2?grand(a,b):OTHER.job(a,b);
  if(FORM==0){const c=X(.78,.51),y=Y(.78,.51,31);g.fillStyle=C(a);g.beginPath();g.arc(c,y,4.4,0,7);g.fill();g.fillStyle=C('#fff6e3');g.beginPath();g.arc(c,y,2,0,7);g.fill()}
  tools1(j)};
function young(v,s){ /* stump, seedling, then a tree that fills out */
  const a=AGE;AGE=1;
  if(a<.4){dot(.5,.5,0,8,'rgba(50,40,70,.15)',.5);if(a<.14){cyl(.44,.44,4.5,0,5,'#8b5e45','#6b4636','#e0b985')}
    const h=5+a*26,w=sway(s,.8),x=X(.54,.54),y=Y(.54,.54);line('#6f9a4c',1.8,[.54,.54,0],[.54,.54,h]);g.fillStyle=C('#8ac067');for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*4+w,y-h+1,4.4,2.3,d*-.5,0,7);g.fill()}g.fillStyle=C('#66a552');g.beginPath();g.ellipse(x+w,y-h-3,2.2,4,0,0,7);g.fill();return}
  const x=X(.5,.5),y=Y(.5,.5);g.save();g.translate(x,y);g.scale(.2+a*.8,.2+a*.8);g.translate(-x,-y);SP.tree(v,s);g.restore();
}
/* ---------- sprites ---------- */
const SP={
  farmer(){jobHouse('farmer')},lumber(){jobHouse('lumber')},wright(){jobHouse('wright')},fisher(){jobHouse('fisher')},herder(){jobHouse('herder')},trader(){jobHouse('trader')},cook(){jobHouse('cook')},chief(){jobHouse('chief')},
  grove(s=0){dot(.5,.5,0,17,'#8a6a45',.5);dot(.5,.5,0,13,'#a07c50',.5);SP.tree(+(s>.5),s)},
  tree(v=0,s=0){
    if(AGE<1)return young(v,s);
    shade(17);
    const w=sway(s,1.2);
    line('#7c5140',5.6,[.5,.5,0],[.5,.5,15]);line('#a8714b',2,[.47,.5,1],[.47,.5,14]);
    const q=v?['#3d7a5b','#4c8e67','#65a878']:s>.12&&s<.3||s>.42&&s<.54?SEAS[season()].t:['#4c8a48','#66a552','#8ac067'];
    const cx=X(.5,.5),cy=Y(.5,.5);
    if(v)for(let i=0;i<4;i++){
      const y=cy-9-i*9,r=16-i*3.3,d=w*(i+1)/4,e=g.createLinearGradient(cx-r,0,cx+r,0);e.addColorStop(0,C(tint(q[Math.min(2,i)],.2)));e.addColorStop(.5,C(q[Math.min(2,i)]));e.addColorStop(1,C(tint(q[0],-.2)));
      g.fillStyle=g.strokeStyle=e;g.lineWidth=4.5;g.lineJoin='round';g.beginPath();g.moveTo(cx-r+2+d,y);g.quadraticCurveTo(cx+d,y+8,cx+r-2+d,y);g.quadraticCurveTo(cx+r*.35+d,y-8,cx+d*1.2,y-17+i);g.quadraticCurveTo(cx-r*.35+d,y-8,cx-r+2+d,y);g.fill();g.stroke();
    }else for(const[a,z,r,c]of[[0,17,11,0],[-9,21,9.5,0],[9,21,9.5,0],[-11,29,8.5,1],[11,28,8.5,1],[0,27,13,1],[6,37,8.5,1],[-5,37,9.5,2],[-9,31,4.5,2],[3,30,4,2]])puff(cx+a+w*z/28,cy-z,r,q[c]);
  },
  rock(){shade(11);dot(.5,.5,5,10,'#8f8f96',.7);dot(.45,.45,8,6,'#aeb0b4',.7)},
  house(s=0){
    if(FORM){const i=s*3|0,a=['#c4553f','#4f7f8d','#8a5a80'][i],b=['#983c30','#386271','#673f61'][i];return FORM==1?timber(a,b):grand(a,b)}
    shade(26);
    const wall=['#d99a63','#cf8e6b','#c99a55'][s*3|0],wr=['#b87849','#ad6d50','#a77a3d'][s*3|0],roof=['#c4553f','#4f7f8d','#8a5a80'][s*3|0],rd=['#983c30','#386271','#673f61'][s*3|0];
    for(const[a,b]of[[.22,.78],[.5,.78],[.78,.78],[.78,.5],[.78,.24]])line('#7c5140',3,[a,b,0],[a,b,9]);
    box(.18,.2,.82,.8,8,11,'#a8714b','#94603f','#7c5140');
    box(.22,.24,.78,.76,11,27,wall,wall,wr);
    if(BK)winL(.76,.55,.71,16,23);else poly('#7c4a3a',[.56,.76,11],[.7,.76,11],[.7,.76,23],[.56,.76,23]);
    winL(.76,.29,.45,16,23);winR(.78,.4,.6,16,23);
    gable(.18,.2,.82,.8,28,24,roof,rd,wr,wall);
    if(!BK)for(let i=0;i<4;i++)poly('#a8714b',[.55,.8+i*.045,8-i*2.4],[.71,.8+i*.045,8-i*2.4],[.71,.84+i*.045,8-i*2.4],[.55,.84+i*.045,8-i*2.4]);
    glow(.5,.9,14,34);
  },
  big(s=0){
    shade(28);
    box(.16,.16,.84,.84,0,4,'#c9bba9','#b8a996','#9c8d80');
    box(.2,.2,.8,.8,4,24,'#fbeed3','#f6e3c0','#dcc19b');
    box(.17,.17,.83,.83,24,27,'#a8714b','#94603f','#7c5140');
    box(.2,.2,.8,.8,27,44,'#f3cfb0','#efc49f','#cf9d7b');
    if(!BK)poly('#7c4a3a',[.42,.8,4],[.58,.8,4],[.58,.8,18],[.42,.8,18]);
    winL(.8,.26,.36,10,18);winL(.8,.64,.74,10,18);winR(.8,.3,.42,10,18);winR(.8,.58,.7,10,18);
    winL(.8,.28,.42,32,40);winL(.8,.58,.72,32,40);winR(.8,.42,.58,32,40);
    gable(.17,.17,.83,.83,45,22,'#4d7f96','#345f76','#cf9d7b','#efc49f');
    glow(.5,.95,16,40);
  },
  well(){
    shade(17);
    dot(.5,.5,3,14,'#8d8a92',.55);dot(.5,.5,9,14,'#b7b3b4',.55);dot(.5,.5,9,10,'#4b8fa3',.55);
    line('#7c5140',3,[.24,.5,6],[.24,.5,26]);line('#7c5140',3,[.76,.5,6],[.76,.5,26]);line('#94603f',2,[.24,.5,22],[.76,.5,22]);
    line('#e9d9b4',1.2,[.5,.5,22],[.5,.5,14]);
    gable(.2,.28,.8,.72,25,11,'#5f9fb5','#437d94','#94603f');
  },
  shop(){
    shade(27);
    box(.16,.2,.84,.7,0,24,'#f6e3c0','#f6e3c0','#dcc19b');
    if(BK){winL(.7,.26,.42,10,18);winL(.7,.58,.74,10,18)}
    box(.14,.18,.86,.72,24,28,'#6fae69','#4f8a4b','#3d7040');
    if(!BK){for(let i=0;i<6;i++){const a=.14+i*.12;poly(i%2?'#fff6e3':'#e2654a',[a,.72,24],[a+.12,.72,24],[a+.12,.92,16],[a,.92,16])}
    box(.18,.78,.82,.92,0,8,'#b98054','#a8714b','#7c5140');
    ['#ec8436','#dc4b3c','#7cb655','#efb734','#d9702b'].forEach((c,i)=>{dot(.24+i*.125,.85,10,3.2,c);dot(.29+i*.125,.85,12,2.6,c)})}
    glow(.5,.95,14,38);
  },
  fountain(){
    shade(22);
    dot(.5,.5,2,22,'#a39d9f',.52);dot(.5,.5,6,22,'#cfc7bf',.52);dot(.5,.5,6,18,'#6cc0cd',.52);
    line('#b7afa9',6,[.5,.5,5],[.5,.5,15]);dot(.5,.5,16,9,'#cfc7bf',.5);dot(.5,.5,17,7,'#8ad3da',.5);
    for(let i=0;i<8;i++){const f=still?.5:(T*.8+i/8)%1,a=i*.785,r=f*.28;dot(.5+Math.cos(a)*r,.5+Math.sin(a)*r,18+f*22-f*f*32,1.7,'#e6fafa')}
  },
  cafe(){
    shade(27);
    box(.18,.18,.8,.7,0,28,'#e9b8bd','#f2cbcb','#d39da9');
    winL(.7,.24,.46,7,20);if(BK)winL(.7,.54,.7,9,20);else poly('#8a4a63',[.56,.7,0],[.7,.7,0],[.7,.7,18],[.56,.7,18]);winR(.8,.3,.58,9,20);
    box(.15,.15,.83,.73,28,32,'#c67c98','#b7688a','#93506e');
    if(!BK){for(let i=0;i<5;i++){const a=.18+i*.124;poly(i%2?'#fff6e3':'#b7688a',[a,.7,26],[a+.124,.7,26],[a+.124,.84,20],[a,.84,20])}
    line('#7c5140',2,[.36,.88,0],[.36,.88,20]);dot(.36,.88,7,7,'#fff6e3',.5);
    g.fillStyle=C('#f6bd4b');g.beginPath();g.moveTo(X(.36,.88)-13,Y(.36,.88,18));g.quadraticCurveTo(X(.36,.88),Y(.36,.88,34),X(.36,.88)+13,Y(.36,.88,18));g.fill()}
    glow(.5,.95,14,38);
  },
  mill(){
    shade(22);
    const p=(a,z)=>[[.5-a,.5+a,z],[.5+a,.5+a,z],[.5+a,.5-a,z]],b=p(.27,0),t=p(.17,48);
    const blades=y=>{
      const hx=X(.5,y),hy=Y(.5,y,50),r=still?.4:T*.7;
      for(let i=0;i<4;i++){g.save();g.translate(hx,hy);g.transform(1,.35*M,0,1,0,0);g.rotate(r+i*1.571);g.fillStyle=C('#fff6e3');g.fillRect(1,6,8,25);g.fillStyle=C('#7c5140');g.fillRect(-1,0,2.4,32);g.fillRect(1,14,8,1);g.fillRect(1,22,8,1);g.restore()}
      dot(.5,y,50,3.5,'#7c5140');
    };
    if(BK)blades(.28);
    const c=M<0?['#dcc19b','#fbeed3']:['#fbeed3','#dcc19b'];
    poly(c[0],b[0],b[1],t[1],t[0]);poly(c[1],b[1],b[2],t[2],t[1]);
    if(!BK)poly('#7c4a3a',[.44,.77,0],[.58,.77,0],[.57,.745,13],[.45,.745,13]);
    winL(.72,.46,.55,24,31);
    gable(.31,.31,.69,.69,49,16,'#e0a43c','#b47c29','#dcc19b','#fbeed3');
    if(!BK)blades(.72);
    glow(.5,.85,22,30);
  },
  school(){
    shade(29);
    const hall=()=>{
      box(.1,.16,.86,.76,0,26,'#fbeed3','#f8e8c8','#dcc19b');
      for(const a of BK?[.16,.32,.48,.64]:[.16,.28,.68])winL(.76,a,a+.08,10,19);
      winR(.86,.26,.4,10,19);winR(.86,.52,.66,10,19);
      gable(.1,.16,.86,.76,27,18,'#7a67a8','#59488a','#dcc19b','#f8e8c8');
    };
    const tower=y=>{
      box(.42,y,.62,y+.24,0,32,'#fff6e3','#fff6e3','#e4cca6');
      if(!BK){poly('#8a4a63',[.47,y+.24,0],[.57,y+.24,0],[.57,y+.24,14],[.47,y+.24,14]);dot(.52,y+.24,25,4,'#f6bd4b')}
      gable(.42,y,.62,y+.24,33,12,'#7a67a8','#59488a','#e4cca6','#fff6e3');
    };
    const flag=y=>{
      line('#e9dfd0',1.6,[.92,y,0],[.92,y,40]);
      const w=sway(1,2),fx=X(.92,y),fy=Y(.92,y,40);g.fillStyle=C('#e2654a');g.beginPath();g.moveTo(fx,fy);g.quadraticCurveTo(fx+8,fy+w,fx+15,fy+2);g.lineTo(fx+15,fy+11);g.quadraticCurveTo(fx+8,fy+9+w,fx,fy+10);g.fill();
    };
    if(BK){flag(.05);tower(.08);hall()}else{hall();tower(.6);flag(.9)}
    glow(.5,.95,14,42);
  },
  barn(){
    const f=FORM,rf=[['#8b6a52','#6b4c3c'],['#4d7f96','#345f76'],['#d9a336','#a87a22']][f];
    shade(29);
    if(f)silo(.16,.2,46,rf[0]);if(f>1)silo(.4,.1,58,rf[0]);
    box(.14,.18,.84,.82,0,23,'#c4684a','#c4684a','#9c4a38');
    for(let i=1;i<6;i++)line('#ad563d',1,[.14+i*.117,.82,0],[.14+i*.117,.82,22]);
    if(!BK){poly('#fff3d9',[.32,.82,0],[.66,.82,0],[.66,.82,18],[.32,.82,18]);poly('#8d4132',[.345,.82,0],[.635,.82,0],[.635,.82,16.5],[.345,.82,16.5]);line('#fff3d9',1.8,[.345,.82,0],[.49,.82,16],[.49,.82,0],[.635,.82,16])}
    winR(.84,.42,.58,9,18);
    gable(.14,.18,.84,.82,24,25+f*3,...rf,'#9c4a38','#c4684a');
    if(!BK){dot(.24,.93,4,5,'#e8c25e');dot(.76,.93,4,5,'#e8c25e');dot(.76,.93,5,2.4,'#c99b3e')}
    glow(.5,.95,14,34);
  },
  kitchen(){
    shade(28);
    box(.16,.2,.82,.76,0,22,'#fbeed3','#f8e8c8','#dcc19b');
    winL(.76,.24,.42,8,17);if(BK)winL(.76,.56,.74,8,17);else poly('#4f8a4b',[.56,.76,0],[.72,.76,0],[.72,.76,17],[.56,.76,17]);winR(.82,.38,.58,8,17);
    gable(.16,.2,.82,.76,23,19,'#6f9a4c','#507636','#dcc19b','#f8e8c8');
    box(.28,.32,.4,.44,28,48,'#8a5140','#b86a50','#94503c');smoke(.34,.38,50);
    if(!BK){box(.2,.84,.44,.94,0,7,'#c98f5f','#a8714b','#7c5140');dot(.27,.89,9,3,'#dc4b3c');dot(.36,.89,9,3,'#ec8436')}
    glow(.5,.95,14,36);
  },
  roaster(){
    shade(29);
    const silo=()=>{cyl(.26,.4,11,0,38,'#e8dcc8','#c9b99f','#f6ecd8');g.fillStyle=C('#e0a43c');const cx=X(.26,.4),cy=Y(.26,.4,38);g.beginPath();g.moveTo(cx-12,cy);g.quadraticCurveTo(cx,cy+11,cx+12,cy);g.lineTo(cx,cy-14);g.fill()};
    silo();
    box(.42,.2,.86,.8,0,22,'#f3cf7a','#f0c668','#cf9d45');
    winL(.8,.72,.82,9,17);if(BK)winL(.8,.48,.6,9,17);else poly('#7c4a3a',[.48,.8,0],[.64,.8,0],[.64,.8,16],[.48,.8,16]);winR(.86,.36,.62,8,17);
    gable(.42,.2,.86,.8,23,18,'#b8653c','#8f4a2c','#cf9d45','#f0c668');
    box(.68,.28,.77,.37,28,46,'#6d6470','#8d8490','#6d6470');smoke(.72,.32,48);
    glow(.6,.95,14,36);
  },
  bakery(){
    shade(29);
    box(.16,.18,.84,.74,0,24,'#fbe3dc','#fbe3dc','#dfb5ad');
    winL(.74,.22,.48,7,18);if(BK)winL(.74,.58,.76,7,18);else poly('#8a4a63',[.58,.74,0],[.73,.74,0],[.73,.74,18],[.58,.74,18]);winR(.84,.32,.6,8,18);
    gable(.16,.18,.84,.74,25,19,'#d9748a','#b05268','#dfb5ad','#fbe3dc');
    box(.62,.26,.72,.36,32,48,'#a05a48','#c07860','#a05a48');smoke(.67,.31,50);
    if(!BK){for(let i=0;i<6;i++){const a=.2+i*.05;poly(i%2?'#fff6e3':'#d9748a',[a,.74,21],[a+.05,.74,21],[a+.05,.86,16],[a,.86,16])}dot(.5,.8,31,7,'#fff6e3');dot(.5,.8,31,5,'#e8a860');dot(.5,.8,31,2,'#fff6e3')}
    glow(.5,.95,14,38);
  },
  row(){
    shade(30);
    box(.12,.18,.5,.82,0,58,'#a9d0c6','#8fc0b6','#5f948b');
    box(.5,.18,.88,.82,0,64,'#fbe0ae','#f6d193','#cfa364');
    for(const[a,h]of[[.12,58],[.5,64]]){
      poly('#fff6e3',[a,.82,h-4],[a+.38,.82,h-4],[a+.38,.82,h],[a,.82,h]);
      for(const z of[24,41]){winL(.82,a+.06,a+.15,z,z+10);winL(.82,a+.23,a+.32,z,z+10)}
      if(BK){winL(.82,a+.06,a+.15,6,15);winL(.82,a+.23,a+.32,6,15)}
      else{poly(lit?'rgb(255,214,120)':'#8a6a5a',[a+.05,.82,0],[a+.33,.82,0],[a+.33,.82,14],[a+.05,.82,14]);poly(a<.3?'#e2654a':'#4d7f96',[a+.01,.82,20],[a+.37,.82,20],[a+.37,.95,15],[a+.01,.95,15])}
    }
    for(const z of[8,25,42]){winR(.88,.3,.42,z,z+10);winR(.88,.58,.7,z,z+10)}
    box(.6,.35,.72,.47,64,71,'#c9d3d6','#aebac0','#8d9aa2');
    glow(.5,1,14,44);
  },
  temple(){
    shade(31);
    box(.06,.12,.94,.88,0,4,'#f3ece2','#dcd2c6','#bdb2a6');
    box(.16,.22,.84,.78,4,24,'#fffaf0','#fffaf0','#e2d6c4');
    for(const a of[.2,.36,.6,.76])poly('#e3b23f',[a,.78,4],[a+.04,.78,4],[a+.04,.78,24],[a,.78,24]);
    if(!BK)poly('#a83228',[.43,.78,4],[.57,.78,4],[.57,.78,20],[.43,.78,20]);
    winR(.84,.42,.58,10,20);
    gable(.1,.16,.9,.84,25,20,'#e08a2c','#3f8a5a','#e3b23f','#f3cb62');
    gable(.24,.26,.8,.74,36,22,'#cf5a2c','#3f8a5a','#e3b23f','#f3cb62');
    for(const a of[.24,.8])line('#f3cb62',2.4,[a,.5,59],[a,.5,68]);
    cyl(.52,.5,4,58,63,'#f3cb62','#d9a63a','#f3cb62');line('#f3cb62',3,[.52,.5,63],[.52,.5,72]);line('#f3cb62',1.4,[.52,.5,72],[.52,.5,80]);
    glow(.5,.9,20,50);
  },
  apt(){
    shade(30);
    box(.16,.18,.84,.82,0,84,'#c9d8ea','#b7cae2','#8299bd');
    for(let i=0;i<5;i++){const z=18+i*13;for(const a of[.24,.45,.66])winL(.82,a,a+.1,z,z+8);winR(.84,.28,.4,z,z+8);winR(.84,.58,.7,z,z+8);if(!BK)box(.2,.82,.8,.88,z-4,z-2,'#fff6e3','#ecdcc0','#cdbb9d')}
    if(!BK){poly('#5a4a6a',[.42,.82,0],[.58,.82,0],[.58,.82,12],[.42,.82,12]);box(.38,.82,.62,.92,12,14,'#e2654a','#c9543c','#a84430')}
    box(.13,.15,.87,.85,84,87,'#e6eef6','#9fb4d2','#7189ae');
    dot(.34,.4,88,6,'#5aa657');dot(.44,.34,90,5,'#76b85c');box(.6,.3,.74,.44,87,94,'#c9d3d6','#aebac0','#8d9aa2');
    glow(.5,1,16,50);
  },
  clock(){
    shade(24);
    box(.2,.2,.8,.8,0,6,'#e2d6c4','#cfc0ab','#ab9c8a');
    box(.32,.32,.68,.68,6,66,'#c46a50','#c46a50','#984838');
    for(const z of[24,44])box(.3,.3,.7,.7,z,z+2,'#fff3d9','#fff3d9','#d9c39c');
    if(!BK)poly('#5b3a35',[.44,.68,6],[.56,.68,6],[.56,.68,20],[.44,.68,20]);
    winL(.68,.46,.54,29,39);winR(.68,.46,.54,29,39);
    box(.28,.28,.72,.72,66,84,'#fff3d9','#fff3d9','#d9c39c');
    const h=(6+S.clock/DAY%1*24)/12*6.283-1.571;
    for(const[x,y]of[[.5,.72],[.72,.5]]){dot(x,y,75,7.5,'#8a5140');dot(x,y,75,6.3,lit?'rgb(255,226,140)':'#fffaf0');const cx=X(x,y),cy=Y(x,y,75);g.strokeStyle=C('#4b2c45');g.lineCap='round';for(const[a,l,w]of[[h,3.2,1.6],[h*12,5,1]]){g.lineWidth=w;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.stroke()}}
    poly('#4d7f96',[.25,.75,84],[.75,.75,84],[.5,.5,106]);poly('#345f76',[.75,.75,84],[.75,.25,84],[.5,.5,106]);line('#f3cb62',2,[.5,.5,105],[.5,.5,114]);
    glow(.5,.72,75,34);glow(.5,.95,10,40);
  },
  coop(){
    shade(27);sq('#d9bd8f',.08);
    fence(true);
    box(.18,.18,.6,.5,5,20,'#d98a4a','#d98a4a','#ad6630');line('#7c5140',2.4,[.2,.5,0],[.2,.5,5]);line('#7c5140',2.4,[.58,.5,0],[.58,.5,5]);
    if(!BK){dot(.38,.5,12,4.4,'#5b3a35',1.1);poly('#a8714b',[.32,.5,6],[.44,.5,6],[.5,.72,0],[.38,.72,0])}
    gable(.18,.18,.6,.5,21,13,'#b84f3a','#8a3829','#ad6630','#d98a4a');
    for(let i=0;i<3;i++){const q=still?0:Math.sin(T*.5+i*2.1),x=.42+i*.17+q*.06,y=.74-i*.17+q*.05,pk=still?0:Math.max(0,Math.sin(T*3+i*2))*2.5,d=q>0?1:-1;
      dot(x,y,0,5,'rgba(50,40,70,.18)',.5);dot(x,y,5,4.8,i==1?'#c98f5f':'#fffaf0',.85);
      const hx=X(x,y)+d*4.4,hy=Y(x,y,10)+pk;g.fillStyle=C(i==1?'#c98f5f':'#fffaf0');g.beginPath();g.arc(hx,hy,2.7,0,7);g.fill();g.fillStyle=C('#dc4b3c');g.fillRect(hx-1.2,hy-4.4,2.6,2);g.fillStyle=C('#f0b443');g.beginPath();g.moveTo(hx+d*2.4,hy-1);g.lineTo(hx+d*5.2,hy+.4);g.lineTo(hx+d*2.4,hy+1.4);g.fill()}
    fence();glow(.5,.5,14,28);
  },
  cow(){
    shade(29);sq('#a8c46c',.06);
    fence(true);
    for(const[a,b]of[[.14,.14],[.56,.14],[.56,.44],[.14,.44]])line('#7c5140',2.6,[a,b,0],[a,b,18]);
    poly('#a8714b',[.14,.14,0],[.56,.14,0],[.56,.14,17],[.14,.14,17]);
    gable(.12,.12,.58,.46,18,11,'#8b6a52','#6b4c3c','#a8714b');
    const q=still?0:Math.sin(T*.35)*.07,x=.56+q,y=.66-q*.4,px=X(x,y),py=Y(x,y,0),bob=still?0:Math.sin(T*1.4)*1.5;
    dot(x,y,0,13,'rgba(50,40,70,.18)',.45);
    const R=(c,a,b,w,h,o)=>{g.fillStyle=C(c);g.beginPath();g.roundRect(px+a,py+b,w,h,o);g.fill()};
    for(const a of[-9,-5,4,8])R('#e9ded2',a,-7,3,8,1);
    R('#fffaf0',-12,-19,25,14,6);R('#5b4a55',-7,-19,8,7,3);R('#5b4a55',4,-14,7,7,3);R('#f3b6b0',-3,-6,6,3,1.5);
    R('#fffaf0',-20,-21+bob,11,10,4);R('#f3b6b0',-21,-15+bob,8,5,2.4);R('#5b4a55',-13,-21+bob,4,5,2);R('#4b2c45',-17,-18+bob,1.6,1.8,.8);R('#d8c3a0',-18,-24+bob,2,4,1);R('#d8c3a0',-13,-24+bob,2,4,1);
    fence();
  },
  fishing(){
    dot(.5,.5,0,30,'#c9bba9',.52);dot(.5,.5,0,27.5,'#3f8a9c',.52);dot(.48,.48,0,23,'#5fb0bf',.52);
    for(let i=0;i<2;i++){const a=still?i*3:T*.5*(i?-1:1)+i*2;dot(.5+Math.cos(a)*.2,.5+Math.sin(a)*.2,0,4,'rgba(30,60,90,.35)',.5)}
    for(const[a,b]of[[.4,.94],[.58,.94],[.4,.56],[.58,.56]])line('#7c5140',2.6,[a,b,-2],[a,b,6]);
    box(.36,.5,.62,1,4,6.5,'#c98f5f','#a8714b','#94603f');
    line('#7c5140',1.6,[.5,.62,6],[.5,.34,26]);line('#fff6e3',.8,[.5,.34,26],[.46,.28,1]);dot(.46,.28,1,2,'#e2654a');
    dot(.76,.36,0,4,'#4f9a55',.55);dot(.76,.36,2,2.4,'#f7b3c2');
  },
  statue(){
    shade(24);
    box(.2,.2,.8,.8,0,5,'#f3ece2','#dcd2c6','#bdb2a6');box(.27,.27,.73,.73,5,12,'#fffaf0','#ece2d4','#cfc3b2');
    const x=X(.5,.5),y=Y(.5,.5,12),R=(c,a,b,w,h,o)=>{g.fillStyle=C(c);g.beginPath();g.roundRect(x+a*M,y+b,w*M,h,o);g.fill()};
    g.save();g.translate(x,y);g.scale(M,1);g.translate(-x,-y);const m=M;M=1;
    for(const a of[-11,-4,5,10])R(a==-4||a==5?'#b98a22':'#d9a92e',a,-10,5,11,2);
    R('#e3b23f',-13,-24,28,17,8);R('#f3cb62',-11,-23,20,6,3);R('#c4544a',-6,-25,13,12,2);R('#f7e2a0',-4,-23,9,2,1);
    R('#e3b23f',-22,-29,15,15,6);R('#b98a22',-13,-28,7,12,4);R('#e3b23f',-24,-22,5,18,2.5);R('#e3b23f',-27,-7,6,4,2);R('#fffaf0',-21,-15,7,2.4,1.2);R('#4b2c45',-18,-24,2,2,1);
    M=m;g.restore();glow(.5,.5,24,46);
  },
  flower(s=0){
    const cs=['#f08aa5','#fbd35f','#fff6e3','#c08ad0'];
    dot(.5,.5,1,19,'#6da353',.5);
    for(let i=0;i<13;i++){const a=.2+hash(i,s*9,1)*.6,b=.2+((i*5)%13)/13*.6;line('#4f8a4b',1.2,[a,b,0],[a,b,6]);dot(a,b,8+sway(i,.5),3,cs[i%4]);dot(a,b,8+sway(i,.5),1.1,'#e0963a')}
  },
  bench(){
    shade(15);
    line('#5b4a55',2,[.25,.5,0],[.25,.5,7]);line('#5b4a55',2,[.75,.5,0],[.75,.5,7]);
    const seat=()=>box(.2,.4,.8,.6,7,9,'#c98f5f','#a8714b','#94603f'),rest=y=>box(.2,y,.8,y+.04,9,17,'#c98f5f','#b98054','#94603f');
    if(BK){seat();rest(.6)}else{rest(.36);seat()}
  },
  soil(t,f,s=0){
    if(!t||!f)return;
    const big=['pumpkin','melon','coco','drag','mango'].includes(t),ps=big?[[.5,.5]]:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]];
    ps.forEach(([x,y],i)=>{
      const w=sway(s+i*.2,1.4*f),k=.25+.75*f,px=X(x,y),py=Y(x,y,1);
      g.save();g.translate(px,py);g.scale(k,k);
      const leaf=(a,l,c,b=3)=>{g.fillStyle=C(c);g.save();g.rotate(a+w*.03);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-b,-l*.6,0,-l);g.quadraticCurveTo(b,-l*.6,0,0);g.fill();g.restore()};
      const ball=(x,y,r,c,q=1)=>{g.fillStyle=C(c);g.beginPath();g.ellipse(x,y,r,r*q,0,0,7);g.fill()};
      if(t=='bung')for(const[a,l,c]of[[-.9,13,'#3f8a4c'],[.9,13,'#3f8a4c'],[-.45,18,'#5aa657'],[.45,18,'#5aa657'],[0,21,'#83c46a']])leaf(a,l,c,4);
      if(t=='carrot'){for(const[a,l,c]of[[-.7,13,'#4f9a4a'],[.7,13,'#4f9a4a'],[-.25,17,'#78b858'],[.3,16,'#66aa50']])leaf(a,l,c,2.4);if(f>.75){ball(0,0,5,'#d9702b',.7);ball(0,-1,4.4,'#f39545',.7)}}
      if(t=='tomato'){g.fillStyle=C('#a8714b');g.fillRect(-1,-24,2,24);ball(0,-9,10,'#3f8a4c',.9);ball(-2,-15,8,'#5aa657',.9);if(f>.6)for(const[a,b]of[[-6,-8],[5,-6],[0,-14],[5,-16]]){ball(a,b,3.4,f<1?'#e9a04a':'#dc4b3c');ball(a-1,b-1,1,'#ffd9c4')}}
      if(t=='corn'){g.fillStyle=C('#5a9c4a');g.fillRect(-1.3+w*.2,-30,2.6,30);for(const[a,b,c]of[[-1,-6,'#4f9a4a'],[1,-10,'#6cb255'],[-.8,-16,'#6cb255'],[.8,-20,'#86c465']]){g.save();g.translate(0,b);leaf(a,15,c,2.6);g.restore()}if(f>.65){ball(3,-16,3,'#efb734',1.9);ball(-3.5,-21,2.6,'#f8d25e',1.9)}leaf(.1,38,'#dcc27a',1.6)}
      if(t=='aspar')for(const[a,l]of[[-7,17],[-3,23],[1,20],[5,25],[8,15]]){g.fillStyle=C('#6fae55');g.beginPath();g.roundRect(a-1.5,-l,3.2,l,1.6);g.fill();ball(a,-l,2.4,'#8a6aa0',1.7);ball(a,-l*.55,2,'#94cc74',.8)}
      if(t=='pine'){for(const[a,l,c]of[[-1.1,16,'#4f9a5c'],[1.1,16,'#4f9a5c'],[-.7,19,'#66b06c'],[.7,19,'#66b06c']])leaf(a,l,c,2.6);if(f>.55){ball(0,-12,6.5,f<1?'#a9b34a':'#e8a233',1.35);g.strokeStyle=C(f<1?'#8a963a':'#bd7a1e');g.lineWidth=1;for(let i=-2;i<3;i++){g.beginPath();g.moveTo(-5,-12+i*4);g.lineTo(5,-9+i*4);g.moveTo(5,-12+i*4);g.lineTo(-5,-9+i*4);g.stroke()}g.save();g.translate(0,-19);for(const a of[-.6,0,.6])leaf(a,11,'#5aa657',2);g.restore()}else leaf(0,20,'#7dc07c',2.6)}
      if(t=='shroom')for(const[a,b,q]of[[-6,0,.8],[5,1,.9],[0,-3,1.25]]){g.fillStyle=C('#f6ead2');g.fillRect(a-2*q,b-9*q,4*q,9*q);g.fillStyle=C('#b0704a');g.beginPath();g.ellipse(a,b-9*q,7.5*q,7*q,0,3.142,0);g.fill();ball(a-2*q,b-12*q,1.4*q,'#f6dfc0');ball(a+3*q,b-11*q,1.1*q,'#f6dfc0')}
      if(t=='cabb'){for(const[a,b,c]of[[-6,-2,'#5d9f68'],[6,-2,'#5d9f68'],[0,1,'#74b47a']])ball(a,b,7,c,.7);if(f>.5){ball(0,-6,8,'#a8d8a0',.9);ball(-2,-8,5,'#cdebc0',.9);g.strokeStyle=C('#86bf84');g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-1,-7,3,-12);g.stroke()}}
      if(t=='chili'){ball(0,-8,9,'#3f8a4c',.9);ball(-2,-13,7,'#5aa657',.9);if(f>.6)for(const[a,b]of[[-7,-7],[-2,-3],[4,-9],[7,-4],[1,-13]]){g.save();g.translate(a,b);g.rotate(3.14+a*.04);leaf(0,8,f<1?'#8fb24a':'#d13a35',2.4);g.restore()}}
      if(t=='berry'){for(const[a,b]of[[-7,-3],[6,-3],[0,-7],[-3,0],[4,1]])ball(a,b,5.5,b<-4?'#6cb255':'#4a9650',.75);if(f>.6)for(const[a,b]of[[-7,0],[1,1],[7,0],[-2,-6]]){g.save();g.translate(a,b);g.scale(1,-1);leaf(0,8,f<1?'#f0c9b0':'#e2455c',4.2);g.restore();ball(a,b-1,1.6,'#4a9650',.6)}}
      if(t=='rice'){const c=f<.7?['#5a9c4a','#7dbb5c']:['#c99b3e','#e8c25e'];for(const[a,l]of[[-.5,18],[-.25,23],[0,25],[.25,22],[.5,18]]){leaf(a,l,c[a?0:1],1.8);if(f>.6){const q=a+w*.03;ball(Math.sin(q)*l,-Math.cos(q)*l+2,2,c[1],1.8)}}}
      if(t=='melon'){for(const[a,b]of[[-16,0],[15,-1],[-8,6],[10,6],[0,-9]]){ball(a,b,7,'#5aa657',.6)}if(f>.5){ball(0,-6,14,f<1?'#8fc06a':'#4f9a55',.8);g.strokeStyle=C(f<1?'#74a855':'#27643a');g.lineWidth=2.4;for(const q of[-1,-.4,.4,1]){g.beginPath();g.moveTo(0,-17);g.quadraticCurveTo(q*15,-6,0,5);g.stroke()}ball(-5,-11,2.4,'#a8d890',.6)}}
      if(t=='pumpkin'){for(const[a,b]of[[-16,-1],[15,-2],[-7,6],[9,6],[0,-9]]){ball(a,b,8,'#4f9a4a',.6);ball(a-1,b-2,5,'#76b85c',.6)}if(f>.55){const c=f<1?['#b9a24a','#cdb65c','#dcc873']:['#c95e22','#e27c33','#f39a4b'];ball(-7,-7,7,c[0],1.1);ball(7,-7,7,c[0],1.1);ball(-3.5,-7,7,c[1],1.15);ball(3.5,-7,7,c[1],1.15);ball(0,-7,5,c[2],1.6);g.fillStyle=C('#4f8a4b');g.fillRect(-1.5,-19,3,6)}}
      if(t=='shoot')for(const[a,h,b]of[[-7,13,0],[6,15,1],[-.5,23,3]]){g.fillStyle=C('#8a6238');g.beginPath();g.moveTo(a-5.4,b);g.quadraticCurveTo(a-4.6,b-h*.6,a,b-h);g.quadraticCurveTo(a+4.6,b-h*.6,a+5.4,b);g.fill();for(let i=0;i<3;i++){g.fillStyle=C(i%2?'#c99b62':'#dcb67c');g.beginPath();g.moveTo(a-4.6+i*1.2,b-h*i*.24);g.quadraticCurveTo(a-2,b-h*(.34+i*.24),a+(i%2?1.6:-1),b-h*(.5+i*.2));g.quadraticCurveTo(a+3.4-i*.8,b-h*(.2+i*.22),a+4.4-i*1.2,b-h*i*.24);g.fill()}g.save();g.translate(a,b-h+2);leaf(-.4,6,'#8fc060',1.6);leaf(.4,6,'#6fa64c',1.6);g.restore()}
      if(t=='sun'){g.fillStyle=C('#5a9c4a');g.fillRect(-1.3+w*.2,-29,2.6,29);for(const[a,b,c]of[[-1.1,-7,'#4f9a4a'],[1.1,-11,'#6cb255'],[-1,-17,'#6cb255']]){g.save();g.translate(0,b);leaf(a,12,c,4);g.restore()}if(f>.6){for(let i=0;i<10;i++){const a=i*.628;ball(Math.cos(a)*7.4+w*.4,-32+Math.sin(a)*7,3.6,f<1?'#c9c65a':i%2?'#f6bd2e':'#fbd35f')}ball(w*.4,-32,5.4,'#7c4a2c');ball(-1.4+w*.4,-33.4,2,'#a86c42')}else{g.save();g.translate(0,-29);leaf(0,9,'#8ac067',4);g.restore()}}
      if(t=='tea'){ball(0,-6,11,'#3f7f45',.8);ball(-3,-11,8,'#4f9a4a',.8);ball(4,-10,7,'#5aa652',.8);if(f>.55)for(const[a,b]of[[-9,-10],[-4,-16],[2,-17],[8,-12],[-1,-11]]){g.save();g.translate(a,b);leaf(-.6,7,f<1?'#86bb5e':'#b5e07a',2);leaf(.6,7,f<1?'#86bb5e':'#9bd069',2);g.restore()}}
      if(t=='lotus'){ball(-6,1,8,'#3f8a5a',.5);ball(7,-1,8.6,'#5aa66a',.5);ball(6,-2,5,'#7cc083',.45);if(f>.5){g.fillStyle=C('#6aa65a');g.fillRect(-1,-9,2,9);g.save();g.translate(0,-7);const c=f<1?['#b9d08a','#cfe0a0']:['#e06f98','#f7b3cb'];for(const[a,l,q]of[[-1.2,12,0],[1.2,12,0],[-.65,14,0],[.65,14,0],[-.3,15,1],[.3,15,1],[0,15,1]])leaf(a,l,c[q],3.6);g.restore();if(f>=1)ball(0,-10,2,'#fbd35f')}}
      if(t=='coco'){g.strokeStyle=C('#94714b');g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-3,-14,w*.6,-26);g.stroke();g.strokeStyle=C('#bb9468');g.lineWidth=1.8;g.beginPath();g.moveTo(-1.2,-1);g.quadraticCurveTo(-4,-14,-1+w*.6,-25);g.stroke();crown(w*.6,-26,21);if(f>.6)for(const[a,b]of[[-4,-23],[4,-22],[0,-19]])ball(a+w*.5,b,3.8,f<1?'#8fb25a':'#8b6238')}
      if(t=='blue'){ball(0,-8,10.5,'#3f7f4c',.95);ball(-3,-13,7.4,'#569b56',.9);ball(5,-11,5.6,'#6db067',.9);if(f>.55)for(const[a,b]of[[-7,-6],[-2,-3],[4,-5],[8,-9],[-4,-14],[2,-11],[5,-16]]){ball(a,b,2.7,f<1?'#b7c7b0':'#4a5fb8');ball(a-.8,b-.9,.9,f<1?'#dfe8d8':'#a3b3ee')}}
      if(t=='yam'){for(const[a,b]of[[-9,-2],[8,-3],[-4,3],[5,4],[0,-7]]){ball(a,b,6,'#4d8f55',.65);ball(a-1,b-1.6,3.4,'#79b56c',.6)}if(f>.6)for(const[a,b,r]of[[-5,-3,-.5],[5,0,.5],[0,3,.1]]){g.save();g.translate(a,b);g.rotate(r);ball(0,0,6.4,f<1?'#b08aa8':'#7a4a9a',.62);ball(-1.6,-1.2,2.6,f<1?'#cbaec4':'#a67cc6',.5);g.restore()}}
      if(t=='coffee'){g.fillStyle=C('#7c5140');g.fillRect(-1.2,-26,2.4,26);for(const[a,b,l,c]of[[-1.2,-5,12,'#2f7044'],[1.2,-7,12,'#2f7044'],[-1.1,-13,12,'#3f8a50'],[1.1,-15,12,'#3f8a50'],[-.8,-21,11,'#56a262'],[.8,-22,11,'#56a262'],[0,-25,10,'#74b876']]){g.save();g.translate(0,b);leaf(a,l,c,3.6);g.restore()}if(f>.6)for(const[a,b]of[[-4,-6],[4,-8],[-4,-14],[4,-16],[0,-10],[0,-20]])ball(a,b,2.4,f<1?'#d9a24a':'#c43f35')}
      if(t=='drag'){g.fillStyle=C('#9c8468');g.fillRect(-2,-24,4,24);g.lineCap='round';for(const[c,l]of[['#3f7d4c',5.4],['#6aad66',2]]){g.strokeStyle=C(c);g.lineWidth=l;for(const[a,b,d]of[[-19,-6,-31],[19,-7,-32],[-12,2,-36],[12,2,-35],[-22,-15,-25],[22,-16,-26]]){g.beginPath();g.moveTo(0,-23);g.quadraticCurveTo(a*.6,d,a+w,b);g.stroke()}}if(f>.6)for(const[a,b]of[[-19,-5],[19,-6],[-11,3],[12,3]]){ball(a+w,b,4.6,f<1?'#a9c060':'#e0487f',1.15);if(f>=1){g.save();g.translate(a+w,b-3);for(const q of[-.7,0,.7])leaf(q,6,'#9ccb5c',1.5);g.restore();ball(a-1.4+w,b-1.4,1.4,'#f7a3c0')}}}
      if(t=='mango'){g.fillStyle=C('#8b5e45');g.fillRect(-2.4,-16,4.8,16);for(const[a,b,r,c]of[[-11,-20,9.5,'#3f7f45'],[11,-20,9.5,'#3f7f45'],[0,-18,10,'#478a49'],[-6,-30,10,'#57984c'],[7,-29,10,'#57984c'],[0,-37,8.6,'#79b45e'],[-9,-33,4.6,'#93c873']])ball(a+w*b*-.03,b,r,c);if(f>.6)for(const[a,b]of[[-13,-14],[-3,-12],[9,-13],[15,-20],[2,-24],[-9,-25]]){ball(a,b,3.3,f<1?'#a8c25c':'#f0a93a',1.35);ball(a-.9,b-1.6,1,f<1?'#cfe08c':'#fbd98a')}}
      g.restore();
    });
  }
};
