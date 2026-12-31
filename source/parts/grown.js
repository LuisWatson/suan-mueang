/* ---------- later forms of the buildings ----------
   FORM is the look to draw: 0 and 1 are the first two forms, 2 and 3 the last one, on either line.
   STARS are those of the building being drawn; tall homes gain a floor with them now and then. */
let STARS=0;
const more=(most=4,l=STARS)=>Math.min(most,Math.floor(Math.log2(1+l)));
const GOLD='#f3c23f',STONE=['#efe4d4','#d8cab6','#b9aa96'],PLANK=['#c98f5f','#a8714b','#7c5140'],CREAM=['#fbeed3','#f8e8c8','#dcc19b'],PEARL=['#fffaf0','#f8efdf','#d8cab4'],BRICK=['#d98a68','#c9705a','#9c4b3b'];
const plinth=(z=4,m=.03)=>box(m,m,1-m,1-m,0,z,...STONE);
function hip(x0,y0,x1,y1,z,h,c,d,o=.06){ /* a roof with four slopes */
  const p=[(x0+x1)/2,(y0+y1)/2,z+h],[l,k]=M<0?[d,c]:[c,d];
  face3(k,.2,.1,1,[x0-o,y0-o,z],[x1+o,y0-o,z],p);face3(l,.2,.1,1,[x0-o,y0-o,z],[x0-o,y1+o,z],p);
  face3(l,.26,-.1,2.4,[x0-o,y1+o,z],[x1+o,y1+o,z],p);face3(k,.1,-.16,2.4,[x1+o,y1+o,z],[x1+o,y0-o,z],p);
}
function vault(x0,y0,x1,y1,z,h,c,end){ /* a rounded roof along x */
  const m=(y0+y1)/2,w=(y1-y0)/2+.03,p=(x,i)=>[x,m+w*Math.cos(i/10*Math.PI),z+h*Math.sin(i/10*Math.PI)];
  for(let i=8;i>=0;i--)poly(tint(c,.3*Math.sin((i+.5)/10*Math.PI)-.2),p(x0-.03,i),p(x1+.03,i),p(x1+.03,i+1.08),p(x0-.03,i+1.08));
  poly(end,...Array.from({length:11},(_,i)=>p(x1+.03,i)));
}
function wins(x0,y0,x1,y1,z,h,n,nl,nr,gap=-1){ /* n floors of windows on both walls; gap leaves one out below, for a door */
  for(let i=0;i<n;i++){const a=z+h*(i+.28),b=z+h*(i+.8);
    for(let j=0;j<nl;j++)if(i||j!=gap||BK){const s=(x1-x0)/nl,u=x0+s*(j+.24);winL(y1,u,u+s*.52,a,b)}
    for(let j=0;j<nr;j++){const s=(y1-y0)/nr,u=y0+s*(j+.24);winR(x1,u,u+s*.52,a,b)}}
}
/* a wall of glass with n panes */
function glassL(y,a,b,z0,z1,n,c='#fffaf0'){poly(c,[a-.02,y,z0-1.5],[b+.02,y,z0-1.5],[b+.02,y,z1+1.5],[a-.02,y,z1+1.5]);poly(pane(),[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1]);for(let i=1;i<n;i++){const u=a+(b-a)*i/n;line(c,1.3,[u,y,z0],[u,y,z1])}}
function glassR(x,a,b,z0,z1,n,c='#e6dccb'){poly(c,[x,a-.02,z0-1.5],[x,b+.02,z0-1.5],[x,b+.02,z1+1.5],[x,a-.02,z1+1.5]);poly(pane(),[x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1]);for(let i=1;i<n;i++){const u=a+(b-a)*i/n;line(c,1.3,[x,u,z0],[x,u,z1])}}
const door=(y,a,b,z,h,c='#7c4a3a')=>{if(!BK){poly('#fff3d9',[a-.02,y,z],[b+.02,y,z],[b+.02,y,z+h+1.6],[a-.02,y,z+h+1.6]);poly(c,[a,y,z],[b,y,z],[b,y,z+h],[a,y,z+h])}};
const awn=(y,a,b,z,n,p,q='#fff6e3',d=.14)=>{for(let i=0;i<n;i++){const s=(b-a)/n,u=a+i*s;poly(i%2?q:p,[u,y,z],[u+s,y,z],[u+s,y+d,z-7],[u,y+d,z-7])}};
const awnR=(x,a,b,z,n,p,q='#f0e2c8',d=.14)=>{for(let i=0;i<n;i++){const s=(b-a)/n,u=a+i*s;poly(tint(i%2?q:p,-.12),[x,u,z],[x,u+s,z],[x+d,u+s,z-7],[x+d,u,z-7])}};
const spike=(x,y,z,h=9,c=GOLD)=>{line(c,2.2,[x,y,z],[x,y,z+h]);dot(x,y,z+h+1,2,c)};
const bush=(x,y,z,r,c='#66a552')=>puff(X(x,y),Y(x,y,z+r*.7),r,c,.85);
const planter=(x,y,z=0,c='#f08aa5')=>{box(x-.06,y-.06,x+.06,y+.06,z,z+4,...PLANK);bush(x,y,z+3,4.4);dot(x-.02,y+.02,z+9.5,1.7,c);dot(x+.05,y-.02,z+8.5,1.5,'#fff6e3')};
const sapling=(x,y,z,h,r,c=['#4c8a48','#66a552','#8ac067'])=>{line('#7c5140',2.4,[x,y,z],[x,y,z+h]);const px=X(x,y),py=Y(x,y,z+h);puff(px-r*.5,py-r*.3,r*.8,c[0]);puff(px+r*.5,py-r*.4,r*.8,c[1]);puff(px,py-r*1.1,r*.9,c[2])};
const sheen=(px,r,c)=>{const e=g.createLinearGradient(px-r,0,px+r,0);e.addColorStop(0,C(tint(c,.2)));e.addColorStop(.42,C(c));e.addColorStop(1,C(tint(c,-.28)));return e};
function cone(x,y,r,z,h,c){const px=X(x,y),py=Y(x,y,z);g.fillStyle=sheen(px,r,c);g.beginPath();g.ellipse(px,py,r,r*.5,0,0,3.142);g.lineTo(px,py-h);g.closePath();g.fill()}
function drum(x,y,r,a,b,c,top=tint(c,.25)){const px=X(x,y);g.fillStyle=sheen(px,r,c);g.beginPath();g.ellipse(px,Y(x,y,a),r,r*.5,0,0,3.142);g.lineTo(px-r,Y(x,y,b));g.lineTo(px+r,Y(x,y,b));g.closePath();g.fill();dot(x,y,b,r,top,.5)}
const hoop=(x,y,r,z,c,w=1.6)=>{g.strokeStyle=C(c);g.lineWidth=w;g.beginPath();g.ellipse(X(x,y),Y(x,y,z),r,r*.5,0,.05,3.09);g.stroke()};
const bulbs=(p,q,n,dip=4)=>{for(let i=0;i<=n;i++){const f=i/n;dot(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f-Math.sin(f*Math.PI)*dip,1.8,lit?'rgb(255,226,140)':['#fff0c4','#f08aa5','#8ad3da'][i%3])}};
const redLamp=(x,y,z,c='#e2654a')=>{line('#5b4a66',1,[x,y,z+7],[x,y,z+3]);dot(x,y,z,3.2,lit?'rgb(255,214,120)':c,1.2);glow(x,y,z,24)};
const brolly=(x,y,z,c)=>{line('#7c5140',1.8,[x,y,z],[x,y,z+17]);dot(x,y,z+6,5.4,'#fff6e3',.5);const px=X(x,y);g.fillStyle=C(c);g.beginPath();g.moveTo(px-11,Y(x,y,z+15));g.quadraticCurveTo(px,Y(x,y,z+29),px+11,Y(x,y,z+15));g.quadraticCurveTo(px,Y(x,y,z+11),px-11,Y(x,y,z+15));g.fill()};
const VEG=['#ec8436','#dc4b3c','#7cb655','#efb734','#d9702b','#8a5aa8'];
const veg=(y,z,a,b,n)=>{for(let i=0;i<n;i++){const x=a+(b-a)*i/(n-1);dot(x,y,z+2,3.2,VEG[i%6]);dot(x+.04,y-.02,z+4,2.7,VEG[i%6])}};
const flagAt=(x,y,z,h,c='#e2654a')=>{line('#e9dfd0',1.6,[x,y,z],[x,y,z+h]);const w=sway(1,2),px=X(x,y),py=Y(x,y,z+h);g.fillStyle=C(c);g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+7,py+w,px+13,py+2);g.lineTo(px+13,py+10);g.quadraticCurveTo(px+7,py+8+w,px,py+9);g.fill()};
function dial(x,y,z,r){ /* the town's clock tells its own time */
  const h=(6+S.clock/DAY%1*24)/12*6.283-1.571,cx=X(x,y),cy=Y(x,y,z);dot(x,y,z,r+1.3,'#8a5140');dot(x,y,z,r,lit?'rgb(255,226,140)':'#fffaf0');
  g.strokeStyle=C('#4b2c45');g.lineCap='round';for(const[a,l,w]of[[h,r*.5,1.6],[h*12,r*.78,1]]){g.lineWidth=w;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.stroke()}
}
const jets=(z,n,rad,h)=>{for(let i=0;i<n;i++){const f=still?(i*.37)%1:(T*.8+i/n)%1,a=i*2.4,r=f*rad;dot(.5+Math.cos(a)*r,.5+Math.sin(a)*r,z+f*h*2.2-f*f*h*3.2,1.7,'#e6fafa')}};
function taper(a0,a1,z0,z1,c,d){const[l,r]=M<0?[d,c]:[c,d];face3(l,.1,-.14,1,[.5-a0,.5+a0,z0],[.5+a0,.5+a0,z0],[.5+a1,.5+a1,z1],[.5-a1,.5+a1,z1]);face3(r,.04,-.2,1,[.5+a0,.5+a0,z0],[.5+a0,.5-a0,z0],[.5+a1,.5-a1,z1],[.5+a1,.5+a1,z1])}
function sails(y,z,len,n,c,rib='#7c5140',w=8,tip=0){
  const r=still?.4:T*.7;
  for(let i=0;i<n;i++){g.save();g.translate(X(.5,y),Y(.5,y,z));g.transform(1,.35*M,0,1,0,0);g.rotate(r+i*6.283/n);
    if(w){g.fillStyle=C(c);g.fillRect(1,len*.2,w,len*.78);if(tip){g.fillStyle=C(tip);g.fillRect(1,len*.74,w,len*.24)}g.fillStyle=C(rib);g.fillRect(-1,0,2.4,len);for(const q of[.42,.58,.74])g.fillRect(1,len*q,w,1)}
    else{g.fillStyle=C(c);g.beginPath();g.moveTo(-2,2);g.quadraticCurveTo(5,len*.3,.6,len);g.lineTo(-.8,len);g.quadraticCurveTo(-3.4,len*.4,-2,2);g.fill()}
    g.restore()}
  dot(.5,y,z,3.8,rib);
}
function hen(x,y,i,c){
  const q=still?0:Math.sin(T*.5+i*2.1),a=x+q*.05,b=y+q*.04,pk=still?0:Math.max(0,Math.sin(T*3+i*2))*2.5,d=q>0?1:-1,hx=X(a,b)+d*4.4,hy=Y(a,b,10)+pk;
  dot(a,b,0,5,'rgba(50,40,70,.18)',.5);dot(a,b,5,4.8,c,.85);g.fillStyle=C(c);g.beginPath();g.arc(hx,hy,2.7,0,7);g.fill();g.fillStyle=C('#dc4b3c');g.fillRect(hx-1.2,hy-4.4,2.6,2);g.fillStyle=C('#f0b443');g.beginPath();g.moveTo(hx+d*2.4,hy-1);g.lineTo(hx+d*5.2,hy+.4);g.lineTo(hx+d*2.4,hy+1.4);g.fill();
}
function calf(x,y,i,spots='#5b4a55'){ /* a cow at pasture */
  const q=still?0:Math.sin(T*.35+i*2)*.05,px=X(x+q,y-q*.4),py=Y(x+q,y-q*.4,0),bob=still?0:Math.sin(T*1.4+i)*1.5,R=(c,a,b,w,h,o)=>{g.fillStyle=C(c);g.beginPath();g.roundRect(px+(i%2?-a-w:a),py+b,w,h,o);g.fill()};
  dot(x+q,y-q*.4,0,13,'rgba(50,40,70,.18)',.45);for(const a of[-9,-5,4,8])R('#e9ded2',a,-7,3,8,1);
  R('#fffaf0',-12,-19,25,14,6);R(spots,-7,-19,8,7,3);R(spots,4,-14,7,7,3);R('#f3b6b0',-3,-6,6,3,1.5);
  R('#fffaf0',-20,-21+bob,11,10,4);R('#f3b6b0',-21,-15+bob,8,5,2.4);R(spots,-13,-21+bob,4,5,2);R('#4b2c45',-17,-18+bob,1.6,1.8,.8);R('#d8c3a0',-18,-24+bob,2,4,1);R('#d8c3a0',-13,-24+bob,2,4,1);
}
const water=(r,x=.5,y=.5)=>{dot(x,y,0,r+2.5,'#c9bba9',.52);dot(x,y,0,r,'#3f8a9c',.52);dot(x-.02,y-.02,0,r*.84,'#5fb0bf',.52)};
const ripples=(n,r=.2)=>{for(let i=0;i<n;i++){const a=still?i*2.1:T*.5*(i%2?-1:1)+i*2;dot(.5+Math.cos(a)*r,.5+Math.sin(a)*r,0,4,'rgba(30,60,90,.35)',.5)}};
const sack=(x,y,c='#d9b98a')=>{dot(x,y,4,4.8,c,1);dot(x,y,8.6,2.2,tint(c,-.2),.7)};
const crate=(x,y,c,w=.15)=>{box(x,y,x+w,y+w*.8,0,6,'#e0b985','#c08a58','#94603f');puff(X(x+w/2,y+w*.4),Y(x+w/2,y+w*.4,7),4.4,c,.75)};
const stackAt=(x,y,z0,z1,w=.1,c=BRICK)=>{box(x,y,x+w,y+w,z0,z1,'#6b4438',c[1],c[2]);smoke(x+w/2,y+w/2,z1+2)};
const inFront=f=>{if(!BK)f()};

const LATER={
  well:[()=>{shade(21);
    dot(.5,.5,2,20,'#8d8a92',.55);drum(.5,.5,19,2,11,'#a9a5a8','#c4c0c0');dot(.5,.5,11,14,'#4b8fa3',.5);dot(.47,.48,11,8,'#6fb6c4',.5);
    for(const a of[.14,.86])line('#7c5140',3.6,[a,.5,6],[a,.5,34]);line('#94603f',2.6,[.14,.5,28],[.86,.5,28]);line('#e9d9b4',1.2,[.5,.5,28],[.5,.5,20]);box(.44,.44,.56,.56,13,19,...PLANK);
    gable(.08,.2,.92,.8,33,13,'#3f8ca6','#2f6a80','#94603f');drum(.2,.96,4.6,0,9,'#b8653c','#4b8fa3');drum(.42,1,3.6,0,7,'#c9785a','#4b8fa3');glow(.5,.9,14,28)},
  ()=>{shade(25);box(.12,.12,.88,.88,0,3,...STONE);
    const leg=(a,b)=>line('#8b5e45',3.6,[a,b,3],[.5+(a-.5)*.62,.5+(b-.5)*.62,45]),tie=(a,b,c,d)=>line('#a8714b',1.7,[a,b,12],[c,d,36]);
    leg(.22,.22);leg(.78,.22);leg(.22,.78);tie(.76,.26,.7,.7);tie(.74,.76,.7,.3);tie(.24,.76,.68,.7);tie(.76,.74,.32,.7);leg(.78,.78);line('#8e9aa4',3,[.5,.5,3],[.5,.5,44]);
    drum(.5,.5,21,44,67,'#5f9fb5');for(const z of[50,61])hoop(.5,.5,21,z,'#3a6f86',2);cone(.5,.5,25,66,15,'#c4553f');spike(.5,.5,80,5);
    inFront(()=>{box(.32,.9,.72,1.04,0,6,...PLANK);poly('#7cc9d4',[.35,.92,6.4],[.69,.92,6.4],[.69,1.02,6.4],[.35,1.02,6.4]);line('#8e9aa4',2.4,[.52,.86,3],[.52,.86,13]);line('#8e9aa4',2.4,[.52,.86,13],[.52,.96,12])});glow(.5,.95,14,32)},
  ()=>{shade(26);dot(.5,.62,0,28,'#a9a2a4',.5);dot(.5,.62,1,25,'#4b9cb0',.5);dot(.46,.6,1,18,'#7cc9d4',.5);
    box(.06,.06,.94,.3,0,40,'#cfc7bf','#c3bab2','#938a92');for(const a of[.12,.41,.7]){poly('#5f6f86',[a,.3,0],[a+.18,.3,0],[a+.18,.3,20],[a+.09,.3,27],[a,.3,20])}
    poly('#7cc9d4',[.06,.1,40.6],[.94,.1,40.6],[.94,.26,40.6],[.06,.26,40.6]);for(const z of[12,30])line('#b0a7a2',1.1,[.06,.3,z],[.94,.3,z]);
    poly('#a8e2ea',[.44,.3,41],[.56,.3,41],[.58,.42,16],[.42,.42,16]);
    const r=still?.3:T*.9;g.save();g.translate(X(.5,.56),Y(.5,.56,23));g.transform(1,.5*M,0,1,0,0);
    g.fillStyle=C('#94603f');for(let i=0;i<10;i++){g.save();g.rotate(r+i*.628);g.fillRect(-4,-23,8,5);g.fillRect(-.9,-20,1.8,20);g.restore()}
    for(const[q,w,c]of[[20,3.4,'#a8714b'],[13,2.2,'#7c5140']]){g.strokeStyle=C(c);g.lineWidth=w;g.beginPath();g.arc(0,0,q,0,7);g.stroke()}g.restore();dot(.5,.6,23,3.6,'#5b3a30');
    for(let i=0;i<5;i++){const f=still?i/5:(T*1.3+i/5)%1;g.globalAlpha=1-f;dot(.3+i*.1,.78+f*.12,3+f*4,2.2,'#ffffff')}g.globalAlpha=1;glow(.5,.95,14,30)}],
  shop:[()=>{shade(29);
    box(.14,.18,.86,.7,0,24,...CREAM);if(BK){winL(.7,.24,.4,9,18);winL(.7,.58,.74,9,18)}winR(.86,.32,.54,8,18);box(.11,.15,.89,.73,24,27,'#6fae69','#4f8a4b','#3d7040');
    box(.18,.2,.82,.66,27,45,'#fff6e3','#fff1d8','#dcc19b');wins(.18,.2,.82,.66,27,18,1,3,2);gable(.15,.17,.85,.69,46,15,'#4f9a55','#3a7540','#dcc19b','#fff1d8');
    inFront(()=>{awn(.7,.12,.88,26,7,'#e2654a');box(.16,.8,.84,.94,0,8,...PLANK);veg(.87,8,.22,.76,6)});glow(.5,.95,14,42)},
  ()=>{shade(33);plinth();
    box(.08,.1,.92,.76,4,30,...PEARL);if(BK)wins(.08,.1,.92,.76,4,26,1,5,0);else glassL(.76,.13,.87,7,25,6);winR(.92,.18,.36,10,24);winR(.92,.48,.66,10,24);
    box(.05,.07,.95,.79,30,34,'#6fae69','#4f9a55','#3a7540');box(.12,.14,.88,.72,34,54,...PEARL);wins(.12,.14,.88,.72,34,20,1,4,3);box(.09,.11,.91,.75,54,57,'#8ac980','#4f9a55','#3a7540');
    const px=X(.5,.42),py=Y(.5,.42,66);for(const a of[-10,10])puff(px+a,py+3,9,'#5d9f68',.8);puff(px,py,12,'#8fcf8a',.95);puff(px-2,py-3,7,'#c5ecb8',.9);line('#86bf84',1.2,[.5,.44,60],[.52,.42,72]);
    inFront(()=>{awn(.76,.08,.92,30,9,'#4f9a55');crate(.08,.92,VEG[0]);crate(.27,.92,VEG[1]);crate(.62,.92,VEG[3]);crate(.81,.92,VEG[2])});glow(.5,.95,16,54)},
  ()=>{shade(33);sq('#dcc08e',.02);
    for(const a of[.1,.9])line('#8b5e45',3.4,[a,.14,0],[a,.14,30]);box(.12,.12,.88,.24,0,15,...PLANK);veg(.2,15,.18,.8,6);box(.12,.42,.88,.56,0,9,'#e0b985','#b98054','#94603f');veg(.5,9,.18,.8,7);
    for(const a of[.08,.92])line('#8b5e45',3.6,[a,.86,0],[a,.86,28]);gable(.05,.1,.95,.84,30,18,'#86c062','#568a3e','#b98054','#e0b985');
    for(let i=0;i<11;i++){const u=.12+hash(i,3)*.76,x=.06+i*.085;dot(x,.47+u*.42,48-u*21,2.4,['#f08aa5','#fbd35f','#fff6e3','#c08ad0'][i%4])}
    inFront(()=>{crate(.06,.92,VEG[4]);crate(.25,.94,VEG[2]);planter(.6,.98);planter(.86,.98,0,'#fbd35f')});glow(.5,.95,14,48);glow(.5,.5,16,40)}],
  big:[()=>{shade(30);box(.13,.13,.87,.87,0,4,...STONE);
    box(.18,.18,.82,.82,4,23,'#fbeed3','#f6e3c0','#dcc19b');wins(.18,.18,.82,.82,4,19,1,3,2,1);door(.82,.42,.58,4,14);
    box(.15,.15,.85,.85,23,26,...PLANK);box(.18,.18,.82,.82,26,43,'#f3cfb0','#efc49f','#cf9d7b');wins(.18,.18,.82,.82,26,17,1,3,2);box(.15,.15,.85,.85,43,46,...PLANK);box(.2,.2,.8,.8,46,61,'#fbeed3','#f6e3c0','#dcc19b');wins(.2,.2,.8,.8,46,15,1,3,2);
    inFront(()=>{box(.32,.82,.68,.93,24,26,...PLANK);for(let i=0;i<5;i++)line('#fff6e3',1.3,[.33+i*.085,.93,26],[.33+i*.085,.93,32]);line('#fff6e3',1.6,[.32,.93,32],[.68,.93,32])});
    box(.3,.3,.4,.4,70,91,'#6b4438','#b86a50','#94503c');gable(.17,.17,.83,.83,62,20,'#4d7f96','#345f76','#dcc19b','#f6e3c0');glow(.5,.95,16,44)},
  ()=>{const n=more(),z=46+n*17;shade(34);plinth();
    box(.1,.1,.9,.78,4,26,...PEARL);wins(.1,.1,.9,.78,4,22,1,5,3,2);box(.07,.07,.93,.81,26,29,...STONE);
    for(let i=0;i<=n;i++){const a=29+i*17;box(.12,.12,.88,.76,a,a+17,...PEARL);wins(.12,.12,.88,.76,a,17,1,5,3);if(i<n)box(.1,.1,.9,.78,a+15.6,a+17,...STONE)}
    const tower=(a,b)=>{drum(a,b,7,4,z+5,'#f3e8d6');for(let i=0;i<=n+1;i++)dot(a,b+.1,14+i*17,2.4,pane(),1.7);cone(a,b,9.4,z+4,18,'#4d7f96');spike(a,b,z+21,4)};
    tower(.88,.13);hip(.12,.12,.88,.76,z,25,'#4d7f96','#345f76');spike(.5,.44,z+24,7);tower(.12,.76);
    inFront(()=>{door(.78,.42,.58,4,17,'#8a4a3a');box(.34,.78,.66,.94,23,27,...STONE);for(const a of[.36,.64])line('#fffaf0',3,[a,.92,4],[a,.92,23]);planter(.2,.94,4);planter(.8,.94,4)});tower(.88,.76);glow(.5,.95,16,54)},
  ()=>{const n=more();shade(32);box(.04,.04,.96,.96,0,3,'#a9cf86','#8ab868','#6c964f');
    box(.16,.14,.88,.8,3,22,...PEARL);if(BK)wins(.16,.14,.88,.8,3,19,1,4,0);else glassL(.8,.22,.62,6,18,5);door(.8,.68,.8,3,15);glassR(.88,.24,.62,7,18,4);box(.12,.1,.92,.84,22,25,'#e0b98a','#c98f5f','#a8714b');
    let z=25;for(let i=0;i<=n;i++){const a=i%2?.14:.24,b=i%2?.78:.9;box(a,.12,b,.66,z,z+15,...PEARL);glassL(.66,a+.06,b-.06,z+3,z+12,5);glassR(b,.2,.58,z+3,z+12,4);box(a-.04,.08,b+.04,.76,z+15,z+18,'#e0b98a','#c98f5f','#a8714b');for(let j=0;j<4;j++)bush(a+.02+j*.19,.75,z+16,4,j%2?'#7cb655':'#5aa657');z+=18}
    sapling(.36,.34,z,9,7);sapling(.7,.3,z,6,5.6,['#d9779a','#ea9cb8','#f8c6d6']);bush(.56,.56,z,4.6,'#8ac067');inFront(()=>{for(let i=0;i<4;i++)bush(.16+i*.15,.8,24,4.2,i%2?'#7cb655':'#5aa657');planter(.12,.92,3);planter(.88,.92,3,'#fbd35f')});glow(.5,.95,16,46)}],
  fountain:[()=>{shade(25);drum(.5,.5,26,0,6,'#cfc7bf','#e2dbd3');dot(.5,.5,6,22.5,'#6cc0cd',.5);drum(.5,.5,6,6,16,'#cfc7bf');drum(.5,.5,15,15,18,'#d9d1c9','#e6dfd7');dot(.5,.5,18,12.5,'#8ad3da',.5);drum(.5,.5,4,18,27,'#cfc7bf');drum(.5,.5,8,26,28.5,'#d9d1c9','#8ad3da');jets(29,11,.34,10);
    for(let i=0;i<8;i++){const a=i*.785,f=still?.4:(T*1.1+i*.13)%1;dot(.5+Math.cos(a)*.24*(1+f*.3),.5+Math.sin(a)*.24*(1+f*.3),17-f*f*11,1.5,'#e6fafa')}},
  ()=>{shade(31);plinth(3);for(const[a,b]of[[.12,.12],[.88,.12],[.12,.88]])planter(a,b,3,'#fbd35f');
    drum(.5,.5,26,3,10,'#d9cdbf','#efe6da');dot(.5,.5,10,22.5,'#5fb6c6',.5);drum(.5,.5,7,10,19,'#d9cdbf');drum(.5,.5,17,18,21.5,'#e6dccf','#f3ebe0');dot(.5,.5,21.5,14.5,'#7ccbd6',.5);drum(.5,.5,4.6,21,31,'#d9cdbf');drum(.5,.5,10,30,33,'#e6dccf','#8ad3da');
    drum(.5,.5,2.6,33,39,GOLD);for(let i=-2;i<3;i++){const x=X(.5,.5),y=Y(.5,.5,39);g.fillStyle=C(i%2?'#ffdc73':GOLD);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+i*4-2,y-7,x+i*3.4,y-12+Math.abs(i)*2);g.quadraticCurveTo(x+i*4+2,y-5,x,y);g.fill()}
    jets(46,12,.42,9);for(let i=0;i<16;i++){const a=i*.393,f=still?.4:(T*1.1+i*.13)%1,o=i%2;dot(.5+Math.cos(a)*(o?.27:.16)*(1+f*.3),.5+Math.sin(a)*(o?.27:.16)*(1+f*.3),(o?20:31)-f*f*(o?9:9),1.5,'#e6fafa')}planter(.88,.88,3);glow(.5,.5,26,48)},
  ()=>{shade(30);drum(.5,.5,30,0,5,'#8f86a8','#b9b0cc');dot(.5,.5,5,26.5,'#4c9fc0',.5);dot(.47,.47,5,18,'#79c6da',.5);
    const col=i=>lit?hsl((i*40+T*20)%360,.8,.76):'#dff6f8',beam=(x,y,h,i,w=2.6)=>{g.globalAlpha=.85;line(col(i),w,[x,y,5],[x,y,5+h]);g.globalAlpha=1;dot(x,y,6+h,w*.9,'#ffffff');if(lit)glow(x,y,5+h*.6,12)},high=i=>still?14+i%3*6:12+13*Math.abs(Math.sin(T*1.7+i*.8));
    const l=Array.from({length:10},(_,i)=>[.5+Math.cos(i*.628)*.3,.5+Math.sin(i*.628)*.3,i]).sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
    for(const[x,y,i]of l.slice(0,5))beam(x,y,high(i),i);beam(.5,.5,still?34:28+9*Math.sin(T*1.1),3,4.4);for(const[x,y,i]of l.slice(5))beam(x,y,high(i),i);
    for(let i=0;i<9;i++){const a=.2+i*.17;dot(.5+Math.cos(a)*.64,.5+Math.sin(a)*.64,5,1.7,lit?'rgb(255,226,140)':'#fff0c4')}}],
  cafe:[()=>{shade(29);
    box(.16,.16,.84,.72,0,26,'#e9b8bd','#f2cbcb','#d39da9');winL(.72,.22,.46,8,19);if(BK)winL(.72,.54,.72,9,19);else door(.72,.56,.7,0,18,'#8a4a63');winR(.84,.28,.58,9,19);box(.12,.12,.88,.76,26,30,'#d58fae','#b7688a','#93506e');
    box(.16,.16,.56,.6,30,47,'#fff1ee','#fbe3e3','#d9b0b8');wins(.16,.16,.56,.6,30,17,1,2,2);gable(.13,.13,.59,.63,48,13,'#b7688a','#93506e','#d9b0b8','#fbe3e3');
    brolly(.74,.34,30,'#f6bd4b');brolly(.74,.62,30,'#8ad3da');for(let i=0;i<5;i++)line('#fff6e3',1.2,[.87,.16+i*.145,30],[.87,.16+i*.145,36]);line('#fff6e3',1.5,[.87,.14,36],[.87,.75,36]);line('#fff6e3',1.5,[.6,.75,36],[.87,.75,36]);
    inFront(()=>{awn(.72,.16,.84,27,6,'#b7688a');brolly(.3,.92,0,'#e2654a')});glow(.5,.95,14,42)},
  ()=>{shade(33);plinth();box(.1,.12,.9,.76,4,27,'#f6d9a8','#f3cf98','#cf9d5f');for(const a of[.1,.3,.66,.86])if(!BK)poly('#b5484a',[a,.76,4],[a+.04,.76,4],[a+.04,.76,27],[a,.76,27]);
    if(BK)wins(.1,.12,.9,.76,4,23,1,4,0);else{glassL(.76,.16,.28,9,22,2);glassL(.76,.72,.84,9,22,2);door(.76,.38,.62,4,18,'#8a3a3a')}winR(.9,.22,.38,10,22);winR(.9,.5,.66,10,22);
    gable(.04,.06,.96,.82,28,13,'#c0514e','#86323a','#cf9d5f','#f3cf98');box(.2,.2,.8,.64,39,54,'#f6d9a8','#f3cf98','#cf9d5f');wins(.2,.2,.8,.64,39,15,1,4,2);gable(.14,.14,.86,.7,55,16,'#c0514e','#86323a','#cf9d5f','#f3cf98');
    for(const a of[.09,.91])line(GOLD,2.4,[a,.42,70],[a+(a>.5?.03:-.03),.42,78]);inFront(()=>{for(const a of[.14,.34,.66,.86])redLamp(a,.88,18);planter(.24,.95,4);planter(.76,.95,4)});glow(.5,.95,16,52)},
  ()=>{shade(32);sq('#9fca74',.02);box(.14,.14,.8,.64,0,5,...PEARL);
    for(const[x,y,r,c]of[[.28,.3,8,'#4c8a48'],[.52,.26,9,'#66a552'],[.7,.36,7,'#7cb655'],[.36,.48,7,'#8ac067'],[.6,.5,6,'#5aa657']])bush(x,y,9,r,c);dot(.46,.44,18,3,'#f08aa5');dot(.62,.42,17,3,'#fbd35f');
    g.globalAlpha=.62;poly(lit?'rgb(255,232,170)':'#cfeee6',[.14,.64,5],[.8,.64,5],[.8,.64,27],[.14,.64,27]);poly(lit?'rgb(255,214,140)':'#a9d8d0',[.8,.14,5],[.8,.64,5],[.8,.64,27],[.8,.14,27]);g.globalAlpha=1;
    for(let i=0;i<6;i++)line('#fffaf0',1.5,[.14+i*.132,.64,5],[.14+i*.132,.64,27]);for(let i=0;i<5;i++)line('#e6efe6',1.5,[.8,.14+i*.125,5],[.8,.14+i*.125,27]);line('#fffaf0',1.6,[.14,.64,16],[.8,.64,16]);
    vault(.14,.14,.8,.64,27,15,'#bfe6dd','#d9f3ec');for(let i=0;i<5;i++){const x=.14+i*.165;g.strokeStyle=C('#fffaf0');g.lineWidth=1.3;g.beginPath();for(let j=0;j<=6;j++){const a=j/10*Math.PI;g.lineTo(X(x,.39+.28*Math.cos(a)),Y(x,.39+.28*Math.cos(a),27+15*Math.sin(a)))}g.stroke()}
    brolly(.9,.8,0,'#e2654a');inFront(()=>{brolly(.24,.9,0,'#f6bd4b');brolly(.56,.92,0,'#8ad3da')});planter(.92,.5);glow(.45,.4,18,52);glow(.5,.95,12,36)}],
  mill:[()=>{shade(25);dot(.5,.5,0,25,'#b9aa96',.5);if(BK)sails(.26,60,35,4,'#fff6e3');
    taper(.3,.18,0,56,'#d9cfc4','#a79c98');for(const[a,b,z]of[[.34,.78,10],[.6,.76,22],[.42,.73,34],[.56,.7,46]])poly('#c3b8ae',[a,b,z],[a+.1,b,z],[a+.1,b,z+4],[a,b,z+4]);door(.79,.43,.57,0,14);winL(.73,.46,.55,30,38);
    box(.25,.25,.75,.75,24,26,...PLANK);for(let i=0;i<5;i++){line('#fff6e3',1.2,[.25+i*.125,.75,26],[.25+i*.125,.75,31]);line('#e6dccb',1.2,[.75,.25+i*.125,26],[.75,.25+i*.125,31])}line('#fff6e3',1.5,[.25,.75,31],[.75,.75,31],[.75,.25,31]);
    hip(.31,.31,.69,.69,57,18,'#c4553f','#983c30');if(!BK)sails(.75,60,35,4,'#fff6e3');glow(.5,.85,22,34)},
  ()=>{shade(34);plinth();if(BK)sails(.22,80,43,4,'#fff6e3','#7c5140',10,'#e2654a');
    box(.08,.1,.92,.86,4,22,...CREAM);wins(.08,.1,.92,.86,4,18,1,5,3,2);door(.86,.42,.58,4,14);box(.05,.07,.95,.89,22,25,...PLANK);
    taper(.27,.17,25,76,'#fff3d9','#d9c39c');winL(.75,.45,.55,34,43);winL(.7,.46,.54,54,62);box(.27,.27,.73,.73,46,48,...PLANK);hip(.31,.31,.69,.69,77,20,'#e0a43c','#b47c29');
    silo(.14,.9,16,'#e0a43c');inFront(()=>{sack(.84,.96);sack(.72,1);sails(.76,80,43,4,'#fff6e3','#7c5140',10,'#e2654a')});glow(.5,.9,18,46)},
  ()=>{shade(27);sq('#a9cf86',.03);if(BK)sails(.42,92,36,3,'#ffffff','#b9c7cf',0);
    drum(.5,.5,9,0,5,'#cfd6da');const px=X(.5,.5);g.fillStyle=sheen(px,4,'#f3f7f8');g.beginPath();g.moveTo(px-4.4,Y(.5,.5,4));g.lineTo(px+4.4,Y(.5,.5,4));g.lineTo(px+2,Y(.5,.5,92));g.lineTo(px-2,Y(.5,.5,92));g.fill();
    box(.46,.4,.56,.62,89,95,'#ffffff','#e6eef1','#c3d0d6');if(!BK)sails(.63,92,36,3,'#ffffff','#b9c7cf',0);
    for(const[a,b]of[[.12,.72],[.56,.8]]){line('#8e9aa4',2,[a+.16,b+.1,0],[a+.16,b+.1,8]);poly('#dfe8ec',[a-.02,b+.22,3],[a+.34,b+.22,3],[a+.34,b-.02,14],[a-.02,b-.02,14]);poly('#3f6fa6',[a,b+.2,4],[a+.32,b+.2,4],[a+.32,b,13.4],[a,b,13.4]);for(let i=1;i<4;i++)line('#8fb4dc',1,[a+i*.08,b+.2,4],[a+i*.08,b,13.4]);line('#8fb4dc',1,[a,b+.1,8.7],[a+.32,b+.1,8.7])}
    box(.74,.2,.94,.42,0,12,'#e6eef1','#dfe8ec','#b9c7cf');winR(.94,.26,.36,4,9);glow(.5,.5,92,22);glow(.84,.42,8,26)}],
  school:[()=>{shade(31);
    const hall=()=>{box(.08,.16,.88,.76,0,36,...CREAM);wins(.08,.16,.88,.76,0,18,2,5,3,2);box(.06,.14,.9,.78,17,19,...PLANK);gable(.08,.16,.88,.76,37,17,'#7a67a8','#59488a','#dcc19b','#f8e8c8')},
      tower=y=>{box(.38,y,.62,y+.26,0,48,'#fff6e3','#fff6e3','#e4cca6');if(!BK){door(y+.26,.45,.56,0,15,'#8a4a63');dial(.5,y+.26,37,5.4)}hip(.38,y,.62,y+.26,48,19,'#7a67a8','#59488a');spike(.5,y+.13,66,5)};
    if(BK){flagAt(.94,.05,0,42);tower(.06);hall()}else{hall();tower(.6);flagAt(.93,.92,0,42)}glow(.5,.95,14,46)},
  ()=>{shade(34);plinth(6);
    const main=()=>{box(.06,.14,.94,.72,6,36,...PEARL);wins(.06,.14,.94,.72,6,15,2,7,3,3);box(.03,.11,.97,.75,36,40,...STONE);drum(.5,.43,17,40,49,'#f3ebe0');for(let i=0;i<5;i++)dot(.36+i*.07,.6-i*.005,45,1.7,pane(),1.6);bullet(.5,.43,49,16,20,'#7a67a8',5);drum(.5,.43,4,67,72,'#fffaf0');spike(.5,.43,72,6)};
    const porch=y=>{box(.28,y,.72,y+.2,6,8,...STONE);for(const a of[.31,.44,.56,.69])line('#fffaf0',3.4,[a,y+.17,8],[a,y+.17,30]);box(.27,y,.73,y+.2,30,33,...STONE);poly('#fffaf0',[.27,y+.2,33],[.73,y+.2,33],[.5,y+.2,44]);poly('#7a67a8',[.35,y+.2,34.6],[.65,y+.2,34.6],[.5,y+.2,41.6])};
    main();inFront(()=>{door(.72,.44,.56,6,18,'#59488a');porch(.72);for(let i=0;i<2;i++)box(.3-i*.02,.92+i*.04,.7+i*.02,.97+i*.04,0,6-i*3,...STONE);planter(.14,.9,6);planter(.86,.9,6)});glow(.5,.95,16,54)},
  ()=>{shade(32);box(.06,.12,.94,.8,0,26,...BRICK);wins(.06,.12,.94,.8,0,26,1,4,3,BK?-1:1);
    inFront(()=>{poly('#fff3d9',[.28,.8,0],[.52,.8,0],[.52,.8,20],[.28,.8,20]);for(let i=0;i<5;i++)poly(i%2?'#6a8f9f':'#5b7c8c',[.3,.8,i*3.7],[.5,.8,i*3.7],[.5,.8,i*3.7+3.7],[.3,.8,i*3.7+3.7])});
    for(let i=0;i<3;i++){const a=.05+i*.297,b=a+.297;face3('#7a67a8',.2,-.08,1.4,[a,.83,26],[b,.83,39],[b,.09,39],[a,.09,26]);poly(M<0?'#a35443':'#c9705a',[a,.83,26],[b,.83,26],[b,.83,39]);poly('#e6dccb',[b,.09,26],[b,.83,26],[b,.83,39],[b,.09,39]);poly(pane(),[b,.13,28],[b,.79,28],[b,.79,37],[b,.13,37]);for(let j=1;j<4;j++)line('#e6dccb',1.3,[b,.13+j*.165,28],[b,.13+j*.165,37])}
    stackAt(.12,.2,30,58,.09);inFront(()=>{const x=X(.74,.8),y=Y(.74,.8,19);g.save();g.translate(x,y);g.transform(1,.5*M,0,1,0,0);g.fillStyle=C(GOLD);for(let i=0;i<8;i++){g.save();g.rotate(i*.785);g.fillRect(-1.7,-8,3.4,16);g.restore()}g.beginPath();g.arc(0,0,6,0,7);g.fill();g.fillStyle=C('#9c4b3b');g.beginPath();g.arc(0,0,2.6,0,7);g.fill();g.restore();
      for(let i=0;i<3;i++)box(.06,.94,.34,1.03,i*2.4,i*2.4+2,'#ecc892','#d4a868','#a87c48')});glow(.5,.95,14,48)}],
  kitchen:[()=>{shade(31);box(.08,.16,.92,.76,0,23,...CREAM);wins(.08,.16,.92,.76,0,23,1,4,2,2);door(.76,.53,.69,0,16,'#4f8a4b');gable(.08,.16,.92,.76,24,20,'#6f9a4c','#507636','#dcc19b','#f8e8c8');
    stackAt(.2,.32,36,57,.11);stackAt(.62,.32,36,52,.11);inFront(()=>{awn(.76,.1,.48,23,5,'#e2654a');box(.12,.86,.46,.97,0,7,...PLANK);dot(.19,.91,9,3.4,'#dc4b3c');dot(.29,.91,9,3.4,'#ec8436');dot(.39,.91,9,3.4,'#7cb655');drum(.84,.95,4.4,0,8,'#8e9aa4')});glow(.5,.95,14,40)},
  ()=>{shade(33);plinth();box(.08,.12,.92,.78,4,28,...PEARL);wins(.08,.12,.92,.78,4,24,1,5,3,2);door(.78,.42,.58,4,17,'#4f8a4b');box(.05,.09,.95,.81,28,31,'#a6d07c','#6f9a4c','#507636');box(.14,.16,.86,.72,31,48,...PEARL);wins(.14,.16,.86,.72,31,17,1,4,3);
    gable(.11,.13,.89,.75,49,17,'#d08a52','#a5663a','#d8cab4','#f8efdf');stackAt(.24,.32,58,80,.12);stackAt(.62,.32,58,76,.12);
    inFront(()=>{box(.08,.88,.4,.98,4,10,...PLANK);for(let i=0;i<3;i++)drum(.14+i*.1,.93,3.4,10,16,['#dc4b3c','#ec8436','#7cb655'][i],'#c98f5f');box(.62,.88,.92,.98,4,10,...PLANK);for(let i=0;i<3;i++)drum(.68+i*.1,.93,3.4,10,16,['#efb734','#8a5aa8','#dc4b3c'][i],'#c98f5f')});glow(.5,.95,16,50)},
  ()=>{shade(32);sq('#9fca74',.02);
    box(.08,.1,.4,.42,0,6,...STONE);bullet(.24,.26,6,13,17,'#c9785a',3);dot(.3,.38,11,4.6,WORK||lit?'rgb(255,190,90)':'#5b3a35',.9);line('#8a5140',4,[.2,.2,20],[.2,.2,30]);smoke(.2,.2,32);
    for(const[a,b]of[[.48,.14],[.94,.14],[.48,.66]])line('#8b5e45',3,[a,b,0],[a,b,27]);box(.52,.22,.9,.36,0,10,...PLANK);drum(.6,.29,4.6,10,16,'#8e9aa4');drum(.76,.29,4.6,10,15,'#c98f5f','#dc4b3c');line('#8b5e45',3,[.94,.66,0],[.94,.66,27]);
    box(.44,.1,.98,.7,27,29.5,'#c98f5f','#a8714b','#7c5140');for(const[x,y,r,c]of[[.52,.2,6,'#5aa657'],[.7,.18,7,'#7cb655'],[.9,.22,6,'#66a552'],[.56,.44,6.4,'#8ac067'],[.76,.42,7,'#5aa657'],[.92,.5,6,'#7cb655'],[.54,.64,5.4,'#66a552'],[.74,.66,6,'#8ac067'],[.92,.68,5,'#5aa657']])bush(x,y,29,r,c);for(const[x,y]of[[.6,.62],[.8,.6],[.7,.34],[.9,.42]])dot(x,y,37,2.1,'#f08aa5');
    for(const[a,b]of[[.06,.8],[.38,.8],[.7,.8]]){box(a,b,a+.26,b+.18,0,4,'#8a5a3c','#a8714b','#7c5140');for(let i=0;i<3;i++)bush(a+.05+i*.08,b+.09,4,3.6,[['#7cb655','#5aa657','#8ac067'],['#8a5aa8','#a67cc6','#8a5aa8'],['#5aa657','#b5e07a','#66a552']][a*3|0][i])}glow(.3,.4,12,34);glow(.7,.5,16,34)}],
  roaster:[()=>{shade(32);silo(.16,.2,46,'#e0a43c');silo(.4,.14,54,'#e0a43c');box(.28,.32,.9,.84,0,25,'#f3cf7a','#f0c668','#cf9d45');wins(.28,.32,.9,.84,0,25,1,3,2,1);door(.84,.52,.67,0,16);gable(.28,.32,.9,.84,26,19,'#b8653c','#8f4a2c','#cf9d45','#f0c668');
    stackAt(.62,.44,36,58,.1,['#8d8490','#8d8490','#6d6470']);inFront(()=>{sack(.12,.92);sack(.24,.98);sack(.17,1.02,'#c99b62')});glow(.6,.95,14,40)},
  ()=>{shade(34);plinth();silo(.16,.18,62,'#d9862f');silo(.42,.13,70,'#d9862f');silo(.68,.13,62,'#d9862f');line('#8e9aa4',3,[.16,.18,66],[.42,.13,74]);line('#8e9aa4',3,[.42,.13,74],[.68,.13,66]);
    box(.08,.34,.94,.82,4,28,'#f3cf7a','#f0c668','#cf9d45');wins(.08,.34,.94,.82,4,24,1,5,2,2);door(.82,.43,.59,4,17);box(.05,.31,.97,.85,28,31,'#c9785a','#b8653c','#8f4a2c');box(.16,.4,.86,.76,31,46,'#f3cf7a','#f0c668','#cf9d45');wins(.16,.4,.86,.76,31,15,1,4,2);gable(.13,.37,.89,.79,47,15,'#b8653c','#8f4a2c','#cf9d45','#f0c668');
    stackAt(.7,.48,54,76,.1,['#8d8490','#8d8490','#6d6470']);inFront(()=>{for(let i=0;i<3;i++)sack(.12+i*.1,.94-i*.01);crate(.7,.9,'#f8dc80')});glow(.5,.95,16,50)},
  ()=>{shade(32);sq('#d9bd8f',.03);box(.36,.12,.94,.7,0,28,...BRICK);wins(.36,.12,.94,.7,0,28,1,3,3,1);door(.7,.59,.71,0,18,'#5b3a35');box(.33,.09,.97,.73,28,31,'#8a5a48','#6b4438','#513228');hip(.36,.12,.94,.7,31,17,'#6b4438','#4a2e28');spike(.65,.41,46,6);
    drum(.3,.8,3,0,8,'#6d6470');line('#6d6470',4,[.1,.84,0],[.1,.84,9]);line('#6d6470',4,[.42,.84,0],[.42,.84,9]);
    const x=X(.1,.84),y=Y(.1,.84,16),u=X(.42,.84),v=Y(.42,.84,16),e=g.createLinearGradient(0,Math.min(y,v)-11,0,Math.max(y,v)+11);e.addColorStop(0,C('#f0b98a'));e.addColorStop(.5,C('#c9784a'));e.addColorStop(1,C('#8a4a30'));g.strokeStyle=e;g.lineWidth=17;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();hoopAt(.2,.84,16);hoopAt(.32,.84,16);line('#6d6470',3.4,[.14,.7,22],[.14,.7,40]);smoke(.14,.7,42);
    inFront(()=>{sack(.62,.94);sack(.74,.92,'#c99b62');sack(.86,.88);line('#8b5e45',2,[.92,.84,0],[.92,.84,22]);box(.8,.83,.98,.87,16,25,'#fff6e3','#fff6e3','#e6dccb');dot(.89,.87,20.5,2.8,'#7c4a34',1.3)});glow(.6,.95,14,44);if(WORK)glow(.26,.84,14,30)}],
  bakery:[()=>{shade(30);box(.14,.16,.86,.74,0,25,'#fbe3dc','#fbe3dc','#dfb5ad');if(BK)wins(.14,.16,.86,.74,0,25,1,4,0);else{glassL(.74,.2,.48,7,19,3);door(.74,.6,.74,0,18,'#8a4a63')}winR(.86,.3,.6,8,19);box(.11,.13,.89,.77,25,28,'#f7b3c2','#e58aa0','#c06a82');
    box(.18,.2,.82,.7,28,45,'#fff6f0','#fff1ea','#dfc0b8');wins(.18,.2,.82,.7,28,17,1,3,2);gable(.15,.17,.85,.73,46,16,'#d9748a','#b05268','#dfc0b8','#fff1ea');stackAt(.62,.34,56,73,.1);
    inFront(()=>{awn(.74,.16,.52,26,6,'#d9748a');const x=X(.4,.78),y=Y(.4,.78,36);puff(x,y,7,'#fff6e3');puff(x,y,5.4,'#e8a860');puff(x,y,2,'#fff6e3')});glow(.5,.95,14,42)},
  ()=>{shade(34);plinth();box(.08,.12,.92,.78,4,28,'#fff6f0','#fff1ea','#dfc0b8');wins(.08,.12,.92,.78,4,24,1,5,3,2);door(.78,.42,.58,4,17,'#8a4a63');box(.05,.09,.95,.81,28,32,'#f7b3c2','#e58aa0','#c06a82');
    for(const[a,b,h]of[[.18,.24,74],[.8,.24,66]]){for(let i=0,z=32;z<h;i++,z+=7)drum(a,b,5.4,z,Math.min(h,z+7),i%2?'#fff6f0':'#e2657f');smoke(a,b,h+2)}
    /* the cake on the roof */
    drum(.48,.48,22,32,42,'#fbe0b8','#fff6f0');drum(.48,.48,22,40,44,'#f7b3c2','#ffd9e2');drum(.48,.48,14,44,54,'#fbe0b8','#fff6f0');drum(.48,.48,14,52,56,'#fff6f0','#fffaf5');for(let i=0;i<9;i++){const a=i*.698;dot(.48+Math.cos(a)*.44,.48+Math.sin(a)*.44,46,2.6,i%2?'#e2455c':'#fffaf5')}puff(X(.48,.48),Y(.48,.48,61),5.4,'#e2455c');line('#5aa657',1.6,[.48,.48,65],[.5,.47,70]);
    inFront(()=>{awn(.78,.1,.38,29,4,'#d9748a');awn(.78,.62,.9,29,4,'#d9748a')});glow(.5,.95,16,52)},
  ()=>{shade(30);dot(.5,.5,0,30,'#f3e2d0',.5);const px=X(.5,.5),y0=Y(.5,.5,0),y1=Y(.5,.5,30);
    for(let i=0;i<12;i++){const a=-1+i/6,b=a+1/6,f=v=>Math.sqrt(Math.max(0,1-v*v));g.fillStyle=C(tint(i%2?'#fff1dc':'#ef9aae',-.26*Math.max(0,(a+b)/2)+.05));g.beginPath();g.moveTo(px+a*21,y0+f(a)*10.5);g.lineTo(px+b*21,y0+f(b)*10.5);g.lineTo(px+b*27,y1+f(b)*13.5);g.lineTo(px+a*27,y1+f(a)*13.5);g.fill()}
    door(.83,.42,.58,0,17,'#8a4a63');if(BK)winL(.83,.42,.58,8,17);winR(.83,.36,.5,9,18);
    for(const[z,r,n]of[[31,27,11],[42,19,8],[51,11,5]])for(let i=0;i<n;i++){const a=i/n*6.283,u=Math.cos(a)*r*.72,v=Math.sin(a)*r*.36;puff(px+u,Y(.5,.5,z)+v,r*.36+2,Math.sin(a)>0?'#fff6f0':'#fbe3e3')}puff(px,Y(.5,.5,54),10,'#fff6f0');
    for(let i=0;i<13;i++){const a=hash(i,5)*6.283,r=hash(i,6)*22;g.fillStyle=C(['#e2654a','#8ad3da','#f6bd4b','#7cb655'][i%4]);g.beginPath();g.ellipse(px+Math.cos(a)*r,Y(.5,.5,44)+Math.abs(Math.sin(a))*r*.4+4-hash(i,8)*10,2,1.1,i,0,7);g.fill()}
    puff(px,Y(.5,.5,66),6.4,'#dc3b4f');line('#5aa657',1.8,[.5,.5,71],[.54,.47,77]);if(WORK)smoke(.4,.4,60);inFront(()=>{planter(.12,.92);planter(.9,.9,0,'#fbd35f')});glow(.5,.95,14,42)}],
  coop:[()=>{shade(29);sq('#d9bd8f',.05);fence(true);
    box(.12,.12,.66,.5,5,24,'#d98a4a','#d98a4a','#ad6630');for(const a of[.14,.64])line('#7c5140',2.4,[a,.5,0],[a,.5,5]);inFront(()=>{for(const[a,z]of[[.28,11],[.5,11],[.28,19],[.5,19]])dot(a,.5,z,3.4,'#5b3a35',1.05);poly('#a8714b',[.32,.5,6],[.46,.5,6],[.52,.74,0],[.38,.74,0])});
    gable(.1,.1,.68,.52,25,14,'#b84f3a','#8a3829','#ad6630','#d98a4a');hen(.8,.4,0,'#fffaf0');hen(.62,.66,1,'#c98f5f');hen(.36,.84,2,'#fffaf0');hen(.8,.8,3,'#e6c08a');fence();glow(.5,.5,14,32)},
  ()=>{shade(30);sq('#d9bd8f',.03);fence(true);for(const[a,b]of[[.2,.2],[.7,.2],[.2,.6],[.7,.6]])line('#7c5140',3,[a,b,0],[a,b,12]);
    for(let i=0;i<3;i++){const m=i*.05,z=12+i*14;box(.16+m,.16+m,.74-m,.64-m,z,z+12,'#e6a05c','#e09a55','#b06e35');for(let j=0;j<3-(i>1);j++){const x=.27+m+j*(.18-(i>1?-.04:i*.02));if(BK)winL(.64-m,x-.04,x+.05,z+4,z+9);else{dot(x,.64-m,z+6,3.6,'#5b3a35',1.05);if((i+j)%2)dot(x,.65-m,z+5,2.6,'#fffaf0')}}box(.12+m,.12+m,.78-m,.7-m,z+12,z+14,...PLANK)}
    gable(.24,.24,.66,.56,55,12,'#b84f3a','#8a3829','#b06e35','#e09a55');inFront(()=>{for(let i=0;i<6;i++)line('#a8714b',2,[.16+i*.02,.7+i*.045,12-i*2.2],[.3+i*.02,.7+i*.045,12-i*2.2])});
    hen(.86,.42,0,'#fffaf0');hen(.8,.82,1,'#e6c08a');hen(.42,.88,2,'#c98f5f');fence();glow(.5,.6,28,36)},
  ()=>{shade(30);sq('#a5d07a',.02);fence(true);box(.12,.12,.46,.42,0,15,'#d2604a','#c9553f','#983c30');door(.42,.22,.34,0,10,'#fff3d9');gable(.1,.1,.48,.44,16,12,'#8b6a52','#6b4c3c','#983c30','#c9553f');
    for(const[a,b,c]of[[.6,.16,'#fbd35f'],[.84,.24,'#f08aa5'],[.16,.6,'#fff6e3'],[.9,.6,'#fbd35f'],[.5,.52,'#f08aa5'],[.3,.94,'#fbd35f'],[.7,.94,'#fff6e3']]){dot(a,b,1,3.4,'#7cb655',.6);dot(a,b,3.4,1.9,c)}
    sapling(.76,.2,0,13,8);for(let i=0;i<3;i++)dot(.7+i*.05,.24,20-i*2,2,'#e2455c');
    hen(.6,.38,0,'#fffaf0');hen(.3,.6,1,'#e6c08a');hen(.62,.64,2,'#c98f5f');hen(.84,.5,3,'#fffaf0');hen(.4,.82,4,'#fffaf0');hen(.78,.84,5,'#8a6a5a');fence();glow(.3,.5,10,28)}],
  cow:[()=>{shade(31);sq('#a8c46c',.04);fence(true);silo(.2,.16,38,'#b84f3a');box(.3,.12,.86,.46,0,22,'#c9553f','#c9553f','#983c30');inFront(()=>{poly('#fff3d9',[.48,.46,0],[.7,.46,0],[.7,.46,17],[.48,.46,17]);poly('#7c3a30',[.5,.46,0],[.68,.46,0],[.68,.46,15],[.5,.46,15]);line('#fff3d9',1.4,[.5,.46,0],[.68,.46,15])});gable(.28,.1,.88,.48,23,14,'#8b6a52','#6b4c3c','#983c30','#c9553f');calf(.5,.74,0);dot(.86,.74,4,5.4,'#e8c25e',.9);dot(.86,.74,5,2.4,'#c99b3e');fence();glow(.6,.5,14,30)},
  ()=>{shade(33);sq('#b9c9a0',.02);drum(.16,.26,9,0,40,'#dfe8ec');bullet(.16,.26,40,9,8,'#c3d0d6',2);hoop(.16,.26,9,12,'#aebdc4');hoop(.16,.26,9,28,'#aebdc4');
    box(.32,.1,.94,.6,0,26,...PEARL);wins(.32,.1,.94,.6,0,26,1,4,3,1);door(.6,.49,.61,0,18,'#4d7f96');vault(.3,.08,.96,.62,26,19,'#8fc3dc','#f8efdf');dot(.99,.35,34,5.4,'#4d9fb5',1.05);dot(.99,.35,34,3.4,'#ffffff',1.05);line('#8e9aa4',2.4,[.16,.26,46],[.4,.2,46]);
    calf(.42,.84,0);inFront(()=>{for(let i=0;i<3;i++){drum(.74+i*.1,.8,3.6,0,8,'#dfe6ea');drum(.74+i*.1,.8,2,8,11,'#c3ccd2')}});glow(.6,.7,14,42)},
  ()=>{shade(30);sq('#9ccc70',.01);fence(true);dot(.24,.26,0,12,'#c9bba9',.5);dot(.24,.26,0,10,'#5fb0bf',.5);sapling(.8,.16,0,15,9);sapling(.62,.12,0,11,7);
    for(const[a,b,c]of[[.5,.3,'#fbd35f'],[.9,.44,'#f08aa5'],[.14,.56,'#fff6e3'],[.92,.8,'#fbd35f'],[.12,.88,'#f08aa5'],[.5,.94,'#fff6e3']]){dot(a,b,1,3.4,'#7cb655',.6);dot(a,b,3.4,1.9,c)}
    calf(.66,.46,1,'#a8714b');calf(.4,.74,0);calf(.84,.82,3);fence()}],
  fishing:[()=>{water(29);ripples(3);for(const[a,b]of[[.1,.12],[.44,.12],[.1,.44]])line('#7c5140',2.8,[a,b,-2],[a,b,9]);box(.06,.08,.48,.48,8,11,...PLANK);box(.12,.12,.42,.36,11,23,'#d8b878','#d2ae6a','#a9874a');inFront(()=>door(.36,.2,.3,11,9,'#5b4030'));gable(.08,.08,.46,.4,24,11,'#3f7fa0','#2d6080','#a9874a','#d2ae6a');
    for(const[a,b]of[[.5,1],[.66,1],[.5,.56],[.66,.56]])line('#7c5140',2.6,[a,b,-2],[a,b,6]);box(.46,.5,.7,1.04,4,6.5,'#c98f5f','#a8714b','#94603f');line('#7c5140',1.6,[.62,.6,6],[.7,.36,26]);line('#fff6e3',.8,[.7,.36,26],[.74,.32,1]);dot(.74,.32,1,2,'#e2654a');dot(.86,.56,0,4,'#4f9a55',.55);dot(.86,.56,2,2.4,'#f7b3c2');glow(.3,.4,16,28)},
  ()=>{water(30);ripples(4,.3);for(const[a,b]of[[.2,.2],[.8,.2],[.2,.8],[.8,.8],[.8,.5],[.5,.8]])line('#6b4636',3,[a,b,-3],[a,b,7]);box(.14,.14,.86,.86,6,9,...PLANK);
    for(const[a,b]of[[.22,.22],[.78,.22],[.22,.78]])line('#94603f',3,[a,b,9],[a,b,28]);box(.3,.3,.7,.42,9,14,'#e0b985','#b98054','#94603f');dot(.42,.36,16,3,'#a9b8c9');dot(.56,.36,16,3,'#e58a8a');line('#94603f',3,[.78,.78,9],[.78,.78,28]);
    for(let i=0;i<5;i++){line('#e9d0a4',1.2,[.14+i*.1,.86,9],[.14+i*.1,.86,15]);line('#d8b98c',1.2,[.86,.14+i*.16,9],[.86,.14+i*.16,15])}line('#e9d0a4',1.6,[.14,.86,15],[.56,.86,15]);line('#d8b98c',1.6,[.86,.14,15],[.86,.8,15]);
    hip(.18,.18,.82,.82,28,15,'#3f8ca6','#2f6a80',.08);hip(.34,.34,.66,.66,40,13,'#3f8ca6','#2f6a80');spike(.5,.5,52,5);inFront(()=>{line('#7c5140',1.6,[.66,.84,10],[.74,1.1,24]);line('#fff6e3',.8,[.74,1.1,24],[.76,1.12,0]);dot(.76,1.12,0,2,'#e2654a');redLamp(.3,.84,20);redLamp(.7,.84,20)});glow(.5,.8,14,34)},
  ()=>{water(30);const fish=(a,r,c,s)=>{const t=still?a:a+T*.45,x=.5+Math.cos(t)*r,y=.5+Math.sin(t)*r,p=X(x,y),q=Y(x,y),w=Math.atan2((Math.cos(t)-Math.sin(t))*.5,-(Math.sin(t)+Math.cos(t))*M);g.save();g.translate(p,q);g.rotate(w);g.scale(s,s*.7);g.fillStyle=C(c);g.beginPath();g.ellipse(0,0,6.4,2.8,0,0,7);g.fill();g.beginPath();g.moveTo(-5,0);g.lineTo(-10,-3.4);g.lineTo(-10,3.4);g.fill();g.fillStyle=C('#fffaf0');g.beginPath();g.ellipse(1.4,-.4,2.4,1.5,0,0,7);g.fill();g.restore()};
    for(let i=0;i<5;i++)fish(i*1.26,i%2?.3:.22,['#ee7a3c','#f6bd4b','#e2654a'][i%3],1);
    for(const[a,b,f]of[[.16,.6,1],[.3,.2,0],[.78,.28,1],[.86,.62,0]]){dot(a,b,0,5.4,'#4f9a55',.5);if(f){dot(a,b,3,3,'#f7b3c2');dot(a,b,4,1.4,'#fff0c4')}}
    /* a red bridge over the middle */
    const z=u=>3+17*Math.sin(u*Math.PI),p=(u,y,h=0)=>[.06+u*.88,y,z(u)+h];for(let i=0;i<10;i++)poly(i%2?'#d9705a':'#c9553f',p(i/10,.44),p((i+1)/10,.44),p((i+1)/10,.62),p(i/10,.62));
    for(const y of[.44,.62]){for(let i=0;i<=5;i++)line('#983c30',2,p(i/5,y),p(i/5,y,8));for(let i=0;i<10;i++)line('#e2654a',2.2,p(i/10,y,8),p((i+1)/10,y,8))}
    box(.88,.84,.98,.94,0,5,...STONE);box(.9,.86,.96,.92,5,10,'#fff6e3',lit?'#ffd98a':'#fff0c4','#e6d3a8');hip(.88,.84,.98,.94,10,6,'#9c948f','#7d7678',.02);glow(.93,.9,8,30)}],
  row:[()=>shopRow(4,[['#a9d0c6','#8fc0b6','#5f948b'],['#fbe0ae','#f6d193','#cfa364']],0),()=>shopRow(4+more(),[['#f7cfc0','#f0b8a4','#c08672'],['#cfe3d2','#b4d3ba','#7fa388']],1),()=>shopRow(3+more(),[['#c9d8ea','#b7cae2','#8299bd'],['#f6d9a8','#efc886','#c4985a']],2)],
  apt:[()=>{shade(31);box(.13,.15,.87,.85,0,4,...STONE);box(.16,.18,.84,.82,4,106,'#d9e6d6','#c6dbc6','#8fae97');for(let i=0;i<7;i++){const z=17+i*13;for(const a of[.24,.45,.66])winL(.82,a,a+.1,z,z+8);winR(.84,.28,.4,z,z+8);winR(.84,.58,.7,z,z+8);if(!BK&&i%2==0)box(.2,.82,.8,.89,z-4,z-2,'#fff6e3','#ecdcc0','#cdbb9d')}
    inFront(()=>{door(.82,.42,.58,4,11,'#5a4a6a');box(.36,.82,.64,.94,14,16.5,'#e2654a','#c9543c','#a84430')});box(.13,.15,.87,.85,106,109,'#eef4ea','#b9cfb9','#86a48c');box(.56,.26,.76,.46,109,119,...PEARL);bush(.3,.34,109,6);bush(.4,.62,109,5.4,'#8ac067');bush(.68,.66,109,5,'#5aa657');glow(.5,1,16,50)},
  ()=>{const H=118+more()*13;shade(33);box(.05,.07,.95,.93,0,18,'#e6eef6','#dbe6f0','#a9bccf');if(BK)wins(.05,.07,.95,.93,0,18,1,6,0);else glassL(.93,.1,.9,4,14,8);glassR(.95,.14,.86,4,14,6);box(.08,.1,.92,.9,18,20,...STONE);
    const n=Math.round((H-20)/9.8),[l,r]=lit?['rgb(110,128,176)','rgb(84,98,146)']:M<0?['#6f9dc4','#a9d2ea']:['#a9d2ea','#6f9dc4'];box(.18,.2,.82,.82,20,H,'#eaf6fc','#a9d2ea','#6f9dc4');
    for(let i=0;i<n;i++){const z=22+i*(H-22)/n;for(let j=0;j<5;j++){const u=.2+j*.122;poly(lit&&hash(i,j,7)<.55?'rgb(255,220,130)':l,[u,.82,z],[u+.1,.82,z],[u+.1,.82,z+7],[u,.82,z+7]);const v=.22+j*.118;poly(lit&&hash(i,j,9)<.5?'rgb(255,206,110)':r,[.82,v,z],[.82,v+.1,z],[.82,v+.1,z+7],[.82,v,z+7])}}
    poly('rgba(255,255,255,.33)',[.2,.82,24],[.32,.82,24],[.52,.82,H-3],[.4,.82,H-3]);box(.16,.18,.84,.84,H,H+3,'#ffffff','#dbe6f0','#a9bccf');box(.3,.32,.7,.7,H+3,H+13,'#eaf6fc','#c9e2f0','#8fb0cc');line('#c3d0d6',2.6,[.5,.5,H+13],[.5,.5,H+30]);dot(.5,.5,H+31,2.4,lit?'rgb(255,120,100)':'#e2654a');
    inFront(()=>{box(.36,.93,.64,1.02,12,14.5,'#4d7f96','#345f76','#2a4c60');sapling(.16,.98,0,7,4.6);sapling(.84,.98,0,7,4.6)});glow(.5,1,14,54);if(lit)glow(.5,.5,H+31,14)},
  ()=>{const n=more(),h=20+n*2.6;shade(33);box(.04,.06,.96,.94,0,3,'#a9cf86','#8ab868','#6c964f');const c=['#fffaf0','#f3ece0','#cbbfae'],t=(x0,x1,y0,y1,z)=>{box(x0,y0,x1,y1,z,z+h,...c);wins(x0,y0,x1,y1,z,h/2,2,Math.max(2,Math.round((x1-x0)*6)),Math.max(2,Math.round((y1-y0)*5)));box(x0-.02,y0-.02,x1+.02,y1+.02,z+h,z+h+2.5,'#a9cf86','#8ab868','#6c964f')};
    const green=(x0,x1,y,z)=>{for(let x=x0,i=0;x<=x1;x+=.13,i++)bush(x,y,z,4.4,i%2?'#7cb655':'#5aa657')},side=(y0,y1,x,z)=>{for(let y=y0,i=0;y<=y1;y+=.13,i++)bush(x,y,z,4.4,i%2?'#66a552':'#8ac067')};
    let z=3;t(.1,.9,.12,.88,z);z+=h+2.5;side(.2,.7,.84,z);t(.1,.76,.12,.74,z);green(.14,.86,.82,z);z+=h+2.5;side(.2,.6,.7,z);t(.1,.62,.12,.6,z);green(.14,.7,.68,z);z+=h+2.5;side(.2,.46,.56,z);t(.1,.48,.12,.46,z);green(.14,.56,.54,z);z+=h+2.5;sapling(.26,.26,z,10,7);bush(.4,.34,z,4.6,'#8ac067');inFront(()=>door(.88,.42,.58,3,11,'#5a7a4a'));glow(.5,1,16,50)}],
  temple:[()=>{shade(33);box(.02,.08,.98,.92,0,4,...STONE);box(.08,.14,.92,.86,4,8,'#fffaf0','#ece2d4','#cfc3b2');box(.16,.22,.84,.78,8,30,'#fffaf0','#fffaf0','#e2d6c4');for(const a of[.18,.34,.62,.78])poly('#e3b23f',[a,.78,8],[a+.04,.78,8],[a+.04,.78,30],[a,.78,30]);if(BK)winL(.78,.44,.56,14,25);else poly('#a83228',[.43,.78,8],[.57,.78,8],[.57,.78,25],[.43,.78,25]);winR(.84,.3,.42,14,25);winR(.84,.58,.7,14,25);
    gable(.08,.14,.92,.86,31,19,'#e08a2c','#3f8a5a','#e3b23f','#f3cb62');gable(.2,.22,.8,.78,42,20,'#cf5a2c','#3f8a5a','#e3b23f','#f3cb62');gable(.32,.3,.68,.7,53,20,'#e08a2c','#3f8a5a','#e3b23f','#f3cb62');for(const a of[.3,.7])line('#f3cb62',2.4,[a,.5,74],[a,.5,83]);drum(.5,.5,3.6,74,80,'#f3cb62');line('#f3cb62',3,[.5,.5,80],[.5,.5,88]);line('#f3cb62',1.4,[.5,.5,88],[.5,.5,95]);
    inFront(()=>{for(const a of[.14,.86])redLamp(a,.92,12,'#f6bd4b')});glow(.5,.9,20,54)},
  ()=>{shade(34);plinth(4,.01);drum(.24,.26,13,4,14,'#f3e2b0');drum(.24,.26,10,14,24,'#efd27a');bullet(.24,.26,24,9,28,'#f3cb62',7);line('#f3cb62',3.4,[.24,.26,50],[.24,.26,76]);line('#ffe08a',1.8,[.24,.26,76],[.24,.26,92]);
    box(.26,.26,.96,.86,4,8,'#fffaf0','#ece2d4','#cfc3b2');box(.34,.34,.9,.78,8,30,'#fffaf0','#fffaf0','#e2d6c4');for(const a of[.36,.5,.66,.82])poly('#e3b23f',[a,.78,8],[a+.035,.78,8],[a+.035,.78,30],[a,.78,30]);if(BK)winL(.78,.56,.66,14,25);else poly('#a83228',[.55,.78,8],[.65,.78,8],[.65,.78,25],[.55,.78,25]);winR(.9,.46,.62,14,25);
    gable(.24,.26,1,.86,31,19,'#cf5a2c','#3f8a5a','#e3b23f','#f3cb62');gable(.34,.32,.9,.8,42,20,'#e08a2c','#3f8a5a','#e3b23f','#f3cb62');gable(.44,.38,.8,.74,53,19,'#cf5a2c','#3f8a5a','#e3b23f','#f3cb62');for(const a of[.42,.82])line('#f3cb62',2.4,[a,.56,73],[a,.56,83]);for(const[a,b]of[[1.07,.93],[.17,.93]])line('#f3cb62',2.4,[a,b,26],[a+(a>.5?.05:-.05),b+.03,33]);
    inFront(()=>{for(const a of[.36,.84])redLamp(a,.92,13,'#f6bd4b')});glow(.24,.26,40,44);glow(.6,.9,20,52)},
  ()=>{shade(34);box(.02,.02,.98,.98,0,4,...STONE);box(.08,.08,.92,.92,4,9,'#fffaf0','#ece2d4','#cfc3b2');const mini=(a,b)=>{drum(a,b,4.4,9,14,'#f3e2b0');bullet(a,b,14,4,11,'#f3cb62',4);line('#f3cb62',1.8,[a,b,24],[a,b,34])};mini(.16,.16);mini(.84,.16);
    for(const[r,z]of[[26,9],[23,14],[20,19]])drum(.5,.5,r,z,z+5,'#efd27a','#f8e6a6');for(let i=0;i<9;i++)dot(.5+Math.cos(.1+i*.36)*.55,.5+Math.sin(.1+i*.36)*.55,14.5,1.6,'#e08a2c');
    /* the bell */
    const px=X(.5,.5),y=Y(.5,.5,24),e=sheen(px,19,'#f3cb62');g.fillStyle=e;g.beginPath();g.ellipse(px,y,19,9.5,0,0,3.142);g.bezierCurveTo(px-15,y-10,px-15,y-26,px-8,y-32);g.lineTo(px+8,y-32);g.bezierCurveTo(px+15,y-26,px+15,y-10,px+19,y);g.fill();hoop(.5,.5,17,29,'#d9a63a',2);hoop(.5,.5,14,40,'#ffe9a8',1.6);
    box(.4,.4,.6,.6,56,62,'#f8e6a6','#f3cb62','#d9a63a');for(let i=0;i<7;i++)drum(.5,.5,6.4-i*.8,62+i*4,65+i*4,i%2?'#efd27a':'#f3cb62');line('#f3cb62',2.6,[.5,.5,88],[.5,.5,104]);dot(.5,.5,105,2.4,'#fff0c4');
    mini(.16,.84);mini(.84,.84);inFront(()=>{for(let i=0;i<3;i++)dot(.4+i*.1,.95,5,1.8,lit?'rgb(255,190,90)':'#e08a2c')});glow(.5,.5,48,60);glow(.5,.9,14,40)}],
  clock:[()=>{shade(27);box(.14,.14,.86,.86,0,6,...STONE);for(const[a,b]of[[.2,.2],[.8,.2],[.2,.8]])box(a-.06,b-.06,a+.06,b+.06,6,30,...STONE);box(.28,.28,.72,.72,6,78,'#d9cfc4','#cfc4b8','#988e90');box(.74,.74,.86,.86,6,30,...STONE);for(const[a,b]of[[.2,.8],[.8,.8]])cone(a,b,5.4,30,9,'#4f8f8d');
    for(const z of[28,52])box(.26,.26,.74,.74,z,z+2.4,'#fffaf0','#f3ebe0','#c3b8ae');door(.72,.44,.56,6,15,'#5b3a35');winL(.72,.46,.54,34,46);winR(.72,.46,.54,34,46);winL(.72,.46,.54,58,70);winR(.72,.46,.54,58,70);
    box(.24,.24,.76,.76,78,98,'#fffaf0','#f8efdf','#d3c7ba');dial(.5,.76,88,7);dial(.76,.5,88,7);hip(.24,.24,.76,.76,98,24,'#4f8f8d','#386a6c');spike(.5,.5,121,7);glow(.5,.76,88,36);glow(.5,.95,10,40)},
  ()=>{shade(30);box(.08,.08,.92,.92,0,5,...STONE);box(.16,.16,.84,.84,5,30,'#fffaf0','#f8efdf','#d3c7ba');wins(.16,.16,.84,.84,5,25,1,3,3,1);door(.84,.42,.58,5,18,'#a83228');box(.13,.13,.87,.87,30,33,'#ffe08a',GOLD,'#c9932c');
    box(.3,.3,.7,.7,33,80,'#fffaf0','#f8efdf','#d3c7ba');for(const a of[.3,.66])poly(GOLD,[a,.7,33],[a+.04,.7,33],[a+.04,.7,80],[a,.7,80]);dial(.5,.7,66,7.4);dial(.7,.5,66,7.4);winL(.7,.46,.54,40,52);winR(.7,.46,.54,40,52);box(.26,.26,.74,.74,80,83,'#ffe08a',GOLD,'#c9932c');
    /* an open room for the bell */
    for(const[a,b]of[[.32,.32],[.68,.32],[.32,.68]])line('#fffaf0',3.4,[a,b,83],[a,b,102]);const px=X(.5,.5),py=Y(.5,.5,87);g.fillStyle=sheen(px,8,'#e8bb4c');g.beginPath();g.moveTo(px-8.4,py);g.quadraticCurveTo(px-6,py-3,px-5.4,py-9);g.quadraticCurveTo(px,py-17,px+5.4,py-9);g.quadraticCurveTo(px+6,py-3,px+8.4,py);g.fill();dot(.5,.5,86,1.8,'#8a5a20');line('#fffaf0',3.4,[.68,.68,83],[.68,.68,102]);
    box(.26,.26,.74,.74,102,105,'#ffe08a',GOLD,'#c9932c');hip(.27,.27,.73,.73,105,24,'#c4553f','#983c30');spike(.5,.5,128,9);for(const[a,b]of[[.27,.73],[.73,.73],[.73,.27]])spike(a,b,105,7);glow(.5,.7,66,36);glow(.5,.5,92,34);glow(.5,.95,14,46)},
  ()=>{shade(30);dot(.5,.5,0,30,'#d8cab6',.5);drum(.5,.5,25,0,14,'#f3ebe0','#a9cf86');for(let i=0;i<7;i++){const a=.1+i*.46;dot(.5+Math.cos(a)*.54,.5+Math.sin(a)*.54,7,2.6,pane(),1.7)}for(let i=0;i<8;i++){const a=i*.785;bush(.5+Math.cos(a)*.38,.5+Math.sin(a)*.38,14,4,i%2?'#7cb655':'#5aa657')}
    const px=X(.5,.5);g.fillStyle=sheen(px,11,'#f8f3ea');g.beginPath();g.moveTo(px-12,Y(.5,.5,14));g.quadraticCurveTo(px-6,Y(.5,.5,50),px-8,Y(.5,.5,94));g.lineTo(px+8,Y(.5,.5,94));g.quadraticCurveTo(px+6,Y(.5,.5,50),px+12,Y(.5,.5,14));g.quadraticCurveTo(px,Y(.5,.5,8),px-12,Y(.5,.5,14));g.fill();for(let i=0;i<6;i++)dot(.5,.5+.12,24+i*9,1.7,pane(),1.6);
    drum(.5,.5,25,92,97,'#4d7f96','#7fb0c4');drum(.5,.5,21,97,108,lit?'#ffd98a':'#a9dbe6');for(let i=0;i<8;i++){const a=.12+i*.415;line('#fffaf0',1.6,[.5+Math.cos(a)*.465,.5+Math.sin(a)*.465,97],[.5+Math.cos(a)*.465,.5+Math.sin(a)*.465,108])}cone(.5,.5,25,108,17,'#e2654a');
    line('#fffaf0',2.4,[.5,.5,124],[.5,.5,138]);dot(.5,.5,139,2.4,lit?'rgb(255,120,100)':GOLD);dial(.5,.62,82,5.6);if(!still||lit)for(let i=0;i<9;i++){const a=.08+i*.37;dot(.5+Math.cos(a)*.55,.5+Math.sin(a)*.55,93.5,1.6,lit?'rgb(255,226,140)':'#fff0c4')}glow(.5,.5,102,60);glow(.5,.95,10,42)}]
};
const hoopAt=(x,y,z)=>{g.strokeStyle=C('#6d4030');g.lineWidth=2;g.beginPath();g.ellipse(X(x,y),Y(x,y,z),3,8.6,-.46*M,-1.5,1.6);g.stroke()};
function shopRow(n,cols,style){ /* two shophouses side by side, n floors above the shops */
  shade(32);const H=17+n*16,on=['#e2654a','#4d7f96','#f6bd4b','#4f9a55'];box(.06,.14,.94,.86,0,3,...STONE);
  [[.1,H],[.5,H+6]].forEach(([a,h],i)=>{
    const c=cols[i];box(a,.18,a+.4,.82,3,h,...c);poly('#fff6e3',[a,.82,h-4],[a+.4,.82,h-4],[a+.4,.82,h],[a,.82,h]);
    for(let f=0;f<n;f++){const z=22+f*16;for(const u of[a+.06,a+.23]){winL(.82,u,u+.1,z,z+9);if(style==1){poly(['#4f9a8a','#c0514e'][i],[u-.045,.822,z],[u-.01,.822,z],[u-.01,.822,z+9],[u-.045,.822,z+9]);poly(['#4f9a8a','#c0514e'][i],[u+.11,.822,z],[u+.145,.822,z],[u+.145,.822,z+9],[u+.11,.822,z+9])}}if(style<2&&!BK&&f%2==0)box(a+.03,.82,a+.37,.87,z-4,z-2.4,'#fff6e3','#ecdcc0','#cdbb9d')}
    if(BK){winL(.82,a+.06,a+.16,7,15);winL(.82,a+.24,a+.34,7,15)}else{poly(lit?'rgb(255,214,120)':'#8a6a5a',[a+.04,.82,3],[a+.36,.82,3],[a+.36,.82,15],[a+.04,.82,15]);awn(.82,a+.01,a+.39,21,5,on[i+(style>1?2:0)])}
    if(style==1){poly('#fffaf0',[a+.04,.82,h],[a+.36,.82,h],[a+.32,.82,h+6],[a+.2,.82,h+12],[a+.08,.82,h+6]);dot(a+.2,.82,h+6,2.2,['#4f9a8a','#c0514e'][i])}
  });
  for(let f=0;f<=n;f++){const z=7+f*16;winR(.9,.28,.4,z,z+9);winR(.9,.58,.7,z,z+9)}
  if(style==0){box(.6,.35,.72,.47,H+6,H+13,'#c9d3d6','#aebac0','#8d9aa2');bush(.24,.4,H,5);bush(.36,.36,H,4.4,'#8ac067')}
  if(style==1){spike(.3,.82,H+12,4);spike(.7,.82,H+18,4)}
  if(style==2){ /* a roof terrace and a big sign */
    brolly(.24,.42,H,'#e2654a');brolly(.38,.62,H,'#8ad3da');bulbs([.12,.8,H+12],[.48,.8,H+12],7);for(const a of[.56,.84])line('#6b6474',2,[a,.6,H+6],[a,.6,H+14]);box(.52,.58,.88,.63,H+12,H+28,'#fff6e3','#e2654a','#b8472f');dot(.6,.63,H+20,3.4,GOLD);poly('#fff6e3',[.67,.632,H+21],[.84,.632,H+21],[.84,.632,H+24],[.67,.632,H+24]);poly('#fff6e3',[.67,.632,H+16],[.79,.632,H+16],[.79,.632,H+19],[.67,.632,H+19]);
    awnR(.9,.2,.8,20,6,'#4f9a55')}
  glow(.5,1,14,48);if(style==2)glow(.7,.63,H+20,34);
}
/* the other line of what already had three forms */
const OTHER={
  house(s){const i=s*3|0,r=[['#6fae5c','#4c8544'],['#7cb655','#558a3c'],['#8fbf62','#608f3f']][i];shade(29);sq('#a5d07a',.03);fence(true);sapling(.22,.2,0,14,8);
    box(.3,.2,.88,.7,0,22,...CREAM);wins(.3,.2,.88,.7,0,22,1,3,2,1);door(.7,.52,.66,0,16,['#c4553f','#4f7f8d','#8a5a80'][i]);box(.36,.28,.45,.37,32,50,'#6b4438','#b86a50','#94503c');gable(.27,.17,.91,.73,23,24,...r,'#dcc19b','#f8e8c8');
    for(let j=0;j<9;j++){const u=.12+hash(j,4)*.76;dot(.27+j*.075,.45+u*.34,47-u*25,2.3,['#f08aa5','#fbd35f','#fff6e3'][j%3])}
    inFront(()=>{for(const[a,b,c]of[[.1,.62,'#f08aa5'],[.16,.8,'#fbd35f'],[.34,.86,'#c08ad0'],[.76,.86,'#f08aa5'],[.9,.84,'#fbd35f']]){bush(a,b,0,4.6,'#7cb655');dot(a,b,7,2,c);dot(a+.05,b-.02,5.6,1.7,'#fff6e3')}});fence();glow(.6,.9,12,36)},
  barn(){shade(31);plinth(3,.04);box(.1,.16,.9,.84,3,27,'#e6f1f7','#d8e8f1','#a5bfd1');for(let i=1;i<7;i++)line('#bcd2df',1,[.1+i*.114,.84,3],[.1+i*.114,.84,27]);
    inFront(()=>{poly('#ffffff',[.3,.84,3],[.7,.84,3],[.7,.84,24],[.3,.84,24]);poly('#4d8fb5',[.33,.84,3],[.67,.84,3],[.67,.84,22],[.33,.84,22]);const x=X(.5,.84),y=Y(.5,.84,13);g.save();g.translate(x,y);g.transform(1,.5*M,0,1,0,0);g.strokeStyle=C('#ffffff');g.lineWidth=1.8;g.lineCap='round';for(let i=0;i<3;i++){g.rotate(1.047);g.beginPath();g.moveTo(0,-6);g.lineTo(0,6);g.moveTo(-2,-4.6);g.lineTo(0,-3);g.lineTo(2,-4.6);g.moveTo(-2,4.6);g.lineTo(0,3);g.lineTo(2,4.6);g.stroke()}g.restore()});
    for(const b of[.34,.66]){dot(.9,b,15,6,'#8fa9ba',1.05);dot(.9,b,15,4.4,'#5b7c8c',1.05);dot(.9,b,15,1.4,'#e6f1f7')}vault(.08,.14,.92,.86,27,22,'#7fb4d2','#cfe2ee');for(const a of[.26,.5,.74]){drum(a,.42,4.4,46,51,'#dfe8ec');dot(a,.42,53,4,'#f6fafb',.6)}inFront(()=>{crate(.08,.92,VEG[2]);crate(.78,.92,VEG[1])});glow(.5,.95,14,40)},
  job(roof,dark){ /* a guild house: two gables, a hall between, and the colours of the trade */
    shade(33);plinth(4,.01);box(.08,.12,.92,.6,4,30,'#efd2a6','#e6c08c','#b98a5a');box(.05,.09,.95,.63,30,33,...PLANK);hip(.08,.12,.92,.6,33,20,roof,dark);spike(.5,.36,52,6);
    for(const a of[.06,.62]){box(a,.4,a+.32,.86,4,26,'#fbeed3','#f8e8c8','#dcc19b');winL(.86,a+.07,a+.25,11,21);if(a>.5)winR(a+.32,.52,.74,11,21);gable(a-.01,.38,a+.33,.88,27,18,roof,dark,'#dcc19b','#f8e8c8')}
    inFront(()=>{door(.6,.42,.58,4,19,'#6b3f30');for(const a of[.41,.59])line(PLANK[1],2.6,[a,.8,4],[a,.8,24]);box(.38,.6,.62,.84,24,27,roof,roof,dark);for(const a of[.41,.59]){line('#5b4a66',1.6,[a,.84,27],[a,.84,40]);poly(roof,[a-.045,.84,39],[a+.045,.84,39],[a+.045,.84,29],[a,.84,26],[a-.045,.84,29]);dot(a,.84,34,1.8,GOLD)}});glow(.5,.95,16,54);glow(.24,.9,16,28);glow(.78,.9,16,28)}
};
for(const k in LATER){const first=SP[k];SP[k]=(...a)=>FORM?LATER[k][FORM-1](...a):first(...a)}
for(const k of['house','barn']){const was=SP[k];SP[k]=(...a)=>FORM>2?OTHER[k](...a):was(...a)}

/* ---------- four homes in one ----------
   Drawn over two tiles by two, so everything here runs from 0 to 2. */
const shadow2=()=>blur(X(1.06,1.04),Y(1.06,1.04),86,46,'44,38,82',.5);
const base2=(z=4,c=STONE)=>box(.04,.04,1.96,1.96,0,z,...c);
const BLOCK={
  house(q,s){
    const i=s*3|0,R=[[['#c4553f','#983c30'],['#4f7f8d','#386271'],['#8a5a80','#673f61']],0,0,[['#6fae5c','#4c8544'],['#7cb655','#558a3c'],['#8fbf62','#608f3f']]],roof=(R[q]||R[0])[i],z=[11,12,16,5][q],h=[17,21,20,20][q],wall=[['#d99a63','#d99a63','#b07444'],['#e0a970','#dda066','#b57c48'],['#b5533c','#b5533c','#8a3b2b'],CREAM][q],end=wall[2],sun=wall[1];
    shadow2();if(q==2)base2(5);if(q==3){base2(3,['#a5d07a','#8ab868','#6c964f']);sapling(.24,.3,3,18,10)}
    if(q<3){for(const a of[.16,.6,1.05,1.5,1.84]){line('#6b4636',3.4,[a,1.84,0],[a,1.84,z]);line('#6b4636',3.4,[1.84,a,0],[1.84,a,z])}box(.1,.1,1.9,1.9,z-3,z,...PLANK)}
    const hall=(x0,y0,x1,y1,up,nl,nr,gap=-1)=>{box(x0,y0,x1,y1,z,z+up,...wall);if(q==2)for(let a=x0;a<x1-.02;a+=(x1-x0-.04)/3)poly(GOLD,[a,y1,z],[a+.04,y1,z],[a+.04,y1,z+up],[a,y1,z+up]);wins(x0,y0,x1,y1,z+2,up-3,1,nl,nr,gap);gable(x0-.05,y0-.05,x1+.05,y1+.05,z+up+1,22,...roof,q==2?GOLD:end,q==2?'#ffdc73':sun);if(q==2){gable(x0+.12,y0+.06,x1-.12,y1-.06,z+up+13,20,...roof,end,sun);for(const a of[x0+.05,x1-.05])line(GOLD,2.4,[a,(y0+y1)/2,z+up+32],[a,(y0+y1)/2,z+up+42])}};
    hall(.22,.2,1.8,.84,h+7,6,3);if(q!=2){box(.5,.36,.62,.48,z+h+18,z+h+38,'#6b4438','#b86a50','#94503c')}
    if(q==3){bush(1,1.16,3,8);sapling(1,1.3,3,12,8,['#d9779a','#ea9cb8','#f8c6d6'])}else{sapling(1,1.24,z,15,9);dot(1,1.24,z,8,'#b9aa96',.5)}
    hall(.2,1.06,.8,1.68,h,2,2,1);hall(1.2,1.06,1.8,1.68,h,2,2,0);
    for(const a of[.62,1.28])poly(q==2?'#5b2f25':'#6b3f30',[a,1.68,z],[a+.13,1.68,z],[a+.13,1.68,z+15],[a,1.68,z+15]);
    if(q<3){for(const[a,b]of[[.12,.82],[1.18,1.88]]){for(let j=0;j<=6;j++)line('#e0b985',1.4,[a+(b-a)*j/6,1.89,z],[a+(b-a)*j/6,1.89,z+7]);line('#ecc892',1.9,[a,1.89,z+7],[b,1.89,z+7])}for(let j=0;j<4;j++)poly('#a8714b',[.86,1.9+j*.04,z-2-j*z/4.4],[1.14,1.9+j*.04,z-2-j*z/4.4],[1.14,1.94+j*.04,z-2-j*z/4.4],[.86,1.94+j*.04,z-2-j*z/4.4])}
    else for(const[a,b,c]of[[.14,1.82,'#f08aa5'],[.4,1.86,'#fbd35f'],[.66,1.84,'#c08ad0'],[1.36,1.86,'#f08aa5'],[1.6,1.84,'#fbd35f'],[1.84,1.8,'#fff6e3'],[1.88,1.3,'#f08aa5'],[1.88,.9,'#fbd35f']]){bush(a,b,3,6,'#7cb655');dot(a,b,12,2.4,c);dot(a+.05,b-.03,10,2,'#fff6e3')}
    if(q==2)for(const a of[.5,1.5])redLamp(a,1.78,z+18);glow(.5,1.8,16,44);glow(1.5,1.8,16,44);glow(1,1.9,14,44)},
  big(q){
    const n=[2,3,3,2][q]+(q>1?more():0),f=17,wall=[['#fbeed3','#f6e3c0','#dcc19b'],['#f3cfb0','#efc49f','#cf9d7b'],PEARL,PEARL][q],roof=[['#4d7f96','#345f76'],['#4d7f96','#345f76'],['#4d7f96','#345f76'],['#7cb655','#558a3c']][q],z=5+n*f;
    shadow2();base2(5,q==3?['#a9cf86','#8ab868','#6c964f']:STONE);
    const part=(x0,y0,x1,y1,m,nl,nr,gap=-1)=>{const e=5+m*f;box(x0,y0,x1,y1,5,e,...wall);wins(x0,y0,x1,y1,5,f,m,nl,nr,gap);for(let i=1;i<m;i++)box(x0-.02,y0-.02,x1+.02,y1+.02,4+i*f,5.4+i*f,...(q==3?PLANK:STONE));box(x0-.03,y0-.03,x1+.03,y1+.03,e,e+3,...(q==3?PLANK:STONE));return e+3};
    const top=(x0,y0,x1,y1,e,h)=>{if(q<3){hip(x0,y0,x1,y1,e,h,...roof);spike((x0+x1)/2,(y0+y1)/2,e+h-1,6)}else{for(let i=0;i<4;i++)bush(x0+.08+i*(x1-x0-.16)/3,y1-.06,e,5,i%2?'#7cb655':'#5aa657');sapling((x0+x1)/2,(y0+y1)/2,e,11,8,i2(x0))}},i2=x=>x>1?['#d9779a','#ea9cb8','#f8c6d6']:['#4c8a48','#66a552','#8ac067'];
    let e=part(.14,.14,1.86,1.16,n+(q==2?1:0),8,4,3);top(.14,.14,1.86,1.16,e,34);
    if(q==2){for(const a of[.2,1.8]){drum(a,.3,8,e,e+20,'#f3e8d6');cone(a,.3,11,e+19,22,'#4d7f96');spike(a,.3,e+40,5)}}
    poly('#6b3f30',[.9,1.16,5],[1.1,1.16,5],[1.1,1.16,23],[.9,1.16,23]);box(.72,1.16,1.28,1.44,24,28,...STONE);for(const a of[.76,1.24])line('#fffaf0',3.6,[a,1.4,5],[a,1.4,24]);
    e=part(.12,1.1,.64,1.86,n-1,3,3);top(.12,1.1,.64,1.86,e,24);e=part(1.36,1.1,1.88,1.86,n-1,3,4);top(1.36,1.1,1.88,1.86,e,24);
    /* a garden with a little fountain in the court */
    drum(1,1.72,13,5,9,'#cfc7bf','#6cc0cd');drum(1,1.72,3,9,16,'#cfc7bf');dot(1,1.72,17,4.6,'#8ad3da',.5);for(const a of[.76,1.24]){bush(a,1.6,5,5);bush(a,1.84,5,5,'#8ac067')}glow(1,1.9,16,60);glow(.4,1.9,16,40);glow(1.6,1.9,16,40)},
  row(q){
    const n=[3,4,4,4][q]+(q>1?more():0),H=17+n*16,pal=[[['#a9d0c6','#8fc0b6','#5f948b'],['#fbe0ae','#f6d193','#cfa364'],['#f7cfc0','#f0b8a4','#c08672'],['#c9d8ea','#b7cae2','#8299bd']],[['#cfe3d2','#b4d3ba','#7fa388'],['#f6d9a8','#efc886','#c4985a'],['#e6c9dc','#d8b0ca','#a87f9b'],['#fbeed3','#f6e3c0','#dcc19b']]][q%2],on=['#e2654a','#4d7f96','#4f9a55','#f6bd4b'];
    shadow2();base2(3);box(.1,.1,1.5,1.5,3,H-5,'#d9cfc0','#cfc4b4','#a89d92');
    for(const[x,y,r]of[[.4,.4,8],[.8,.3,7],[1.1,.6,8],[.5,.9,7],[1,1,8]])bush(x,y,H-5,r,x>y?'#7cb655':'#5aa657');sapling(.72,.66,H-5,12,9);
    const unit=(x0,y0,i,left)=>{ /* one shophouse; those on the left look out over y, the others over x */
      const h=H+[4,0,7,2][i%4],c=pal[i%4],x1=x0+.45,y1=y0+.45;box(x0,y0,x1,y1,3,h,...c);const m=n+(h-H>3?0:0);
      if(left)for(let f=0;f<m;f++){const z=23+f*16;for(const u of[x0+.07,x0+.27])winL(y1,u,u+.11,z,z+9);if(f%2==0&&q!=1)box(x0+.03,y1,x1-.03,y1+.05,z-4,z-2.4,'#fff6e3','#ecdcc0','#cdbb9d')}
      if(!left||i==3)for(let f=0;f<m;f++){const z=23+f*16;for(const v of[y0+.07,y0+.27])winR(x1,v,v+.11,z,z+9)}
      if(left){poly(lit?'rgb(255,214,120)':'#8a6a5a',[x0+.05,y1,3],[x1-.05,y1,3],[x1-.05,y1,16],[x0+.05,y1,16]);awn(y1,x0+.01,x1-.01,21,5,on[i%4]);if(q==2){poly('#fffaf0',[x0+.05,y1,h],[x1-.05,y1,h],[x1-.1,y1,h+6],[(x0+x1)/2,y1,h+13],[x0+.1,y1,h+6]);dot((x0+x1)/2,y1,h+6,2.4,on[(i+1)%4])}else box(x0-.01,y1-.05,x1+.01,y1+.02,h,h+3,'#fff6e3','#fff6e3','#dcd0bc')}
      if(!left||i==3){poly(lit?'rgb(255,200,100)':'#6f5448',[x1,y0+.05,3],[x1,y1-.05,3],[x1,y1-.05,16],[x1,y0+.05,16]);awnR(x1,y0+.01,y1-.01,21,5,on[(i+2)%4]);if(q==2)poly('#e6dccb',[x1,y0+.05,h],[x1,y1-.05,h],[x1,y1-.1,h+6],[x1,(y0+y1)/2,h+13],[x1,y0+.1,h+6]);else box(x1-.05,y0-.01,x1+.02,y1+.01,h,h+3,'#fff6e3','#fff6e3','#dcd0bc')}};
    for(let i=0;i<3;i++)unit(1.47,.1+i*.457,i+1,false);for(let i=0;i<4;i++)unit(.1+i*.457,1.47,i,true);
    if(q==3){for(const[a,c]of[[.32,'#e2654a'],[1.24,'#4f9a55']]){for(const u of[a-.14,a+.14])line('#6b6474',2.2,[u,1.6,H+6],[u,1.6,H+16]);box(a-.2,1.58,a+.2,1.63,H+13,H+31,'#fff6e3',c,tint(c,-.25));dot(a-.1,1.63,H+22,4,GOLD);poly('#fff6e3',[a-.02,1.632,H+24],[a+.15,1.632,H+24],[a+.15,1.632,H+27],[a-.02,1.632,H+27]);poly('#fff6e3',[a-.02,1.632,H+18],[a+.1,1.632,H+18],[a+.1,1.632,H+21],[a-.02,1.632,H+21]);glow(a,1.63,H+22,36)}}
    if(q==1||q==3)bulbs([.12,1.9,H+13],[1.86,1.9,H+13],18,6);for(const a of[.3,.78,1.24,1.7]){glow(a,2.04,12,34);glow(2.04,a,12,30)}},
  apt(q){
    const k=q>1?more(6):0;shadow2();
    if(q==3){ /* a green mountain to live in */
      const h=22+k*2.4;base2(3,['#a9cf86','#8ab868','#6c964f']);let z=3;const c=['#fffaf0','#f3ece0','#cbbfae'];
      for(let i=0;i<6;i++){const b=1.84-i*.26;box(.12,.12,b,b,z,z+h,...c);wins(.12,.12,b,b,z,h/2,2,Math.max(3,8-i),Math.max(3,8-i));z+=h;box(.1,.1,b+.02,b+.02,z,z+2.6,'#a9cf86','#8ab868','#6c964f');z+=2.6;const e=b-.12;if(i<5){for(let v=.2,j=0;v<e-.04;v+=.17,j++)bush(e,v,z,5.4,j%2?'#66a552':'#8ac067');for(let u=.2,j=0;u<e+.04;u+=.17,j++)bush(u,e,z,5.4,j%2?'#7cb655':'#5aa657')}}
      sapling(.24,.26,z,13,9);bush(.4,.36,z,5);door(1.84,.86,1.12,3,16,'#5a7a4a');glow(1,1.96,16,60);glow(1.9,1,20,46);return}
    if(q==2){ /* twin towers of glass with a bridge between */
      const H=168+k*13;base2(4);box(.1,.1,1.9,1.9,4,26,'#e6eef6','#dbe6f0','#a9bccf');glassL(1.9,.16,1.84,8,21,14);glassR(1.9,.16,1.84,8,21,12);box(.07,.07,1.93,1.93,26,29,...STONE);
      const tower=(x0,y0,H)=>{const x1=x0+.76,y1=y0+.76,n=Math.round((H-29)/10),[l,r]=lit?['rgb(110,128,176)','rgb(84,98,146)']:M<0?['#6f9dc4','#a9d2ea']:['#a9d2ea','#6f9dc4'];box(x0,y0,x1,y1,29,H,'#eaf6fc','#a9d2ea','#6f9dc4');
        for(let i=0;i<n;i++){const z=31+i*(H-31)/n;for(let j=0;j<6;j++){const u=x0+.02+j*.122;poly(lit&&hash(i,j,x0*9)<.5?'rgb(255,220,130)':l,[u,y1,z],[u+.1,y1,z],[u+.1,y1,z+7.4],[u,y1,z+7.4]);const v=y0+.02+j*.122;poly(lit&&hash(i,j,y0*9+3)<.5?'rgb(255,206,110)':r,[x1,v,z],[x1,v+.1,z],[x1,v+.1,z+7.4],[x1,v,z+7.4])}}
        poly('rgba(255,255,255,.33)',[x0+.04,y1,34],[x0+.18,y1,34],[x0+.5,y1,H-3],[x0+.36,y1,H-3]);box(x0-.02,y0-.02,x1+.02,y1+.02,H,H+3,'#ffffff','#dbe6f0','#a9bccf');hip(x0+.1,y0+.1,x1-.1,y1-.1,H+3,24,'#c9e2f0','#8fb0cc');line('#c3d0d6',2.6,[x0+.38,y0+.38,H+26],[x0+.38,y0+.38,H+42]);dot(x0+.38,y0+.38,H+43,2.6,lit?'rgb(255,120,100)':'#e2654a');if(lit)glow(x0+.38,y0+.38,H+43,16)};
      tower(1.06,.18,H);box(.8,.8,1.2,1.1,H*.55,H*.55+12,'#ffffff','#dbe6f0','#a9bccf');glassL(1.1,.84,1.16,H*.55+3,H*.55+9,4);tower(.18,1.06,H-22);
      for(const[a,b]of[[1.3,1.3],[1.62,1.36],[1.36,1.66],[1.7,1.7]])sapling(a,b,29,9,7);door(1.9,.88,1.12,4,17,'#345f76');glow(1,2,16,60);glow(2,1,16,50);return}
    const f=q?10:8,H=6+f*13;base2(4);box(.12,.12,1.88,1.88,4,20,...PEARL);wins(.12,.12,1.88,1.88,4,16,1,9,9,4);box(.09,.09,1.91,1.91,20,23,'#a9cf86','#8ab868','#6c964f');
    const wall=q?['#d9e6d6','#c6dbc6','#8fae97']:['#c9d8ea','#b7cae2','#8299bd'],body=(x0,y0,x1,y1,a,b,nl,nr)=>{const m=Math.round((b-a)/13),h=(b-a)/m;box(x0,y0,x1,y1,a,b,...wall);wins(x0,y0,x1,y1,a,h,m,nl,nr);for(let i=1;i<m;i+=2)box(x0+.06,y1,x1-.06,y1+.06,a+h*i-1,a+h*i+1,'#fff6e3','#ecdcc0','#cdbb9d');box(x0-.03,y0-.03,x1+.03,y1+.03,b,b+3,'#f3f7fa','#d3dfe8','#9fb0c4')};
    body(.24,.24,1.7,1.7,23,H,6,6);if(q){body(.42,.42,1.4,1.4,H+3,H+42,4,4);bush(1.55,.6,H+3,6);bush(1.55,1,H+3,6,'#8ac067');bush(.6,1.55,H+3,6);bush(1,1.55,H+3,6,'#8ac067');bush(1.5,1.5,H+3,7);sapling(.7,.7,H+45,10,8);box(.95,.95,1.2,1.2,H+45,H+56,...PEARL)}
    else{box(.5,.5,.86,.86,H+3,H+16,...PEARL);bush(1.3,.6,H+3,7);bush(1.4,1.1,H+3,6,'#8ac067');bush(.6,1.3,H+3,7);bush(1.1,1.4,H+3,6,'#8ac067');sapling(1.1,1,H+3,10,8)}
    for(const[a,b]of[[.2,1.84],[.6,1.84],[1.4,1.84],[1.84,1.84],[1.84,1.4],[1.84,.6]])bush(a,b,23,5,a>1?'#66a552':'#7cb655');door(1.88,.86,1.14,4,13,'#5a4a6a');awn(1.88,.8,1.2,20,5,'#e2654a');glow(1,2,16,60);glow(2,1,16,46)}
};
function bigThing(k,q,s,r=0){M=r&1?-1:1;BK=false;FORM=q;BLOCK[k](q,s);M=1;FORM=0;STARS=0}

/* how tall each look is, for taps, shadows and the pictures. A block has numbers of its own */
const HIGH={well:[32,46,84,48],shop:[36,62,80,52],big:[66,92,82,76],fountain:[26,40,54,46],cafe:[40,62,80,46],mill:[80,98,124,128],school:[56,74,82,60],barn:[50,58,60,54],kitchen:[44,58,82,46],roaster:[46,68,84,56],coop:[30,42,68,34],cow:[34,52,54,36],fishing:[16,36,58,28],row:[64,96,108,106],bakery:[46,74,76,78],temple:[72,95,94,106],apt:[88,120,150,112],clock:[98,128,138,140],stall:[38,42,62,46],house:[50,56,78,54]},HIGHJOB=[44,56,78,62],
  HIGH2={house:[58,62,82,58],big:[78,95,112,72],row:[82,98,104,122],apt:[132,162,212,170]},FLOOR={big:17,row:16,apt:13};
const highOf=(k,q=0,l=0)=>k=='hall'||!EVO[k]?ALL[k]?.h||0:(HIGH[k]||HIGHJOB)[q]+(q>1&&FLOOR[k]?FLOOR[k]*more(4,l):0);
const highOf2=(k,q,l)=>HIGH2[k][q]+(q>1&&FLOOR[k]?(k=='apt'?(q>2?14:13)*more(6,l):FLOOR[k]*more(4,l)):0);
