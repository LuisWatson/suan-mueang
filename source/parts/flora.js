/* ---------- scenery of the new islands ---------- */
function leafy(x,y,a,l,c,b=3){g.fillStyle=C(c);g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-b,-l*.6,0,-l);g.quadraticCurveTo(b,-l*.6,0,0);g.fill();g.restore()}
/* palm leaves around a point: the ones behind are darker */
function crown(x,y,l){
  for(const[a,u,d,c]of[[-1,.3,.42,0],[1,.3,.42,0],[-.52,.92,-.36,0],[.52,.92,-.36,0],[-.92,.66,-.02,1],[.92,.66,-.02,1],[-.5,.3,.58,2],[.5,.3,.58,2],[.02,.8,-.62,1]]){
    g.fillStyle=C(['#357f4c','#4c9a55','#74ba62'][c]);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*l*.5,y-u*l,x+a*l,y+d*l);g.quadraticCurveTo(x+a*l*.42,y-(u-.34)*l,x,y+1.6);g.fill()}
}
function conifer(x,y,k,q,w=0){
  g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';g.strokeStyle=C('#7c5140');g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(0,-12);g.stroke();g.lineJoin='round';
  for(let i=0;i<4;i++){const v=-9-i*9.4,r=16.5-i*3.4,d=w*(i+1)/4,e=g.createLinearGradient(0,v-17,0,v+7);e.addColorStop(0,C(q[0]));e.addColorStop(.55,C(q[1]));e.addColorStop(1,C(q[2]));
    g.fillStyle=g.strokeStyle=e;g.lineWidth=4.5;g.beginPath();g.moveTo(-r+2+d,v);g.quadraticCurveTo(d,v+8,r-2+d,v);g.quadraticCurveTo(r*.35+d,v-8,d*1.2,v-17+i);g.quadraticCurveTo(-r*.35+d,v-8,-r+2+d,v);g.fill();g.stroke()}
  g.restore();
}
const SNOWY=['#ffffff','#e3eff7','#7fb0ad'],FIRRY=['#7dbb82','#4c8e67','#35694e'];
Object.assign(SP,{
  palm(s=0){
    shade(13);const d=s>.5?1:-1,w=sway(s,1.2),x=X(.5,.5),y=Y(.5,.5),u=x+d*8+w,v=y-42;g.lineCap='round';
    for(const[c,l,o]of[['#94714b',5.6,0],['#bb9468',2,-1.3]]){g.strokeStyle=C(c);g.lineWidth=l;g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x-d*4+o,y-24,u+o,v);g.stroke()}
    crown(u,v,22);for(const[a,b]of[[-3,3],[3.4,4],[0,6]])puff(u+a,v+b,3,'#8b6a42');
  },
  parasol(s=0){
    const c=['#e2654a','#4d9fb5','#f0b443','#d9748a'][s*4|0];
    shade(14,.6,.52);poly('#fff6e3',[.14,.58],[.42,.58],[.42,.97],[.14,.97]);poly(c,[.19,.63],[.37,.63],[.37,.92],[.19,.92]);
    line('#efe4d4',2.4,[.6,.48,0],[.6,.48,28]);const x=X(.6,.48),y=Y(.6,.48,22);
    const e=g.createLinearGradient(x-20,0,x+20,0);e.addColorStop(0,C(tint(c,.2)));e.addColorStop(1,C(tint(c,-.18)));g.fillStyle=e;g.beginPath();g.moveTo(x-21,y+3);g.quadraticCurveTo(x-15,y-15,x,y-16);g.quadraticCurveTo(x+15,y-15,x+21,y+3);g.quadraticCurveTo(x,y+10,x-21,y+3);g.fill();
    g.fillStyle=C('#fff6e3');for(const[a,b]of[[-13,-5],[4,12]]){g.beginPath();g.moveTo(x,y-16);g.quadraticCurveTo(x+a*.9,y-9,x+a,y+5.4);g.lineTo(x+b,y+6);g.quadraticCurveTo(x+b*.9,y-9,x,y-16);g.fill()}dot(.6,.48,39,2,'#efe4d4');
  },
  hedge(){shade(23,.5,.54);for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=.2+i*.2,b=.22+j*.28;dot(a,b,5,6.6,(i+j)%2?'#3f7f45':'#4c8f4a',.85);dot(a-.02,b-.02,9,3.7,'#86bf5e',.7)}},
  stone(){shade(20);for(const[a,b,z,r,c,k]of[[.36,.4,7,11,'#8d8a94',.8],[.62,.44,9,13,'#9c99a2',.85],[.52,.66,6,10,'#b3b0b6',.75],[.3,.66,3,5.5,'#9c99a2',.7]])dot(a,b,z,r,c,k);dot(.6,.4,18,5,'#8ab873',.5)},
  fir(s=0){shade(17);conifer(X(.5,.5),Y(.5,.5),1.16,FIRRY,sway(s,1.2))},
  icefir(s=0){shade(17);conifer(X(.5,.5),Y(.5,.5),1.12,SNOWY,sway(s,1))},
  willow(s=0){
    shade(19);const w=sway(s,1.4),x=X(.5,.5),y=Y(.5,.5);line('#7c5f45',6,[.5,.5,0],[.5,.5,22]);
    for(const[a,z,r,c]of[[-9,35,10,'#5d9c56'],[9,34,10,'#5d9c56'],[0,40,13,'#7bb868'],[-3,45,8,'#9bd07e']])puff(x+a+w*z/40,y-z,r,c);
    g.lineCap='round';g.lineWidth=2;for(let i=0;i<13;i++){const a=(i-6)*3,z=32+Math.sin(i/12*3.14)*9,l=17+hash(i,3)*9;g.strokeStyle=C(i%2?'#6fb060':'#92cb78');g.beginPath();g.moveTo(x+a+w*.8,y-z);g.quadraticCurveTo(x+a*1.3+w,y-z+l*.5,x+a*1.24+w*1.5,y-z+l);g.stroke()}
  },
  tulip(s=0){
    dot(.5,.5,1,20,'#74aa58',.5);const c=[['#e2654a','#f7a08a'],['#f0b443','#fbdd8a'],['#d9748a','#f7b9c8'],['#9a7fc4','#cdbbe8']][s*4|0];
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=.2+i*.2,b=.24+j*.26,x=X(a,b)+sway(s+i*.1,.7),y=Y(a,b);line('#4f8a4b',1.4,[a,b,0],[a,b,9]);
      g.fillStyle=C(c[0]);g.beginPath();g.moveTo(x-3.4,y-14);g.quadraticCurveTo(x-3.6,y-7,x,y-7);g.quadraticCurveTo(x+3.6,y-7,x+3.4,y-14);g.lineTo(x+1.5,y-11.6);g.lineTo(x,y-14.6);g.lineTo(x-1.5,y-11.6);g.fill();g.fillStyle=C(c[1]);g.beginPath();g.ellipse(x-1.4,y-10,1,2.2,0,0,7);g.fill()}
  },
  snowman(s=0){
    shade(14);const x=X(.5,.5),y=Y(.5,.5),c=['#e2654a','#4d7f96','#4f8a4b','#d9748a'][s*4|0],R=(f,a,b,w,h,o)=>{g.fillStyle=C(f);g.beginPath();g.roundRect(x+a,y-b,w,h,o);g.fill()};
    g.lineCap='round';g.strokeStyle=C('#8b5e45');g.lineWidth=1.8;g.beginPath();g.moveTo(x-8,y-13);g.lineTo(x-17,y-21);g.moveTo(x+8,y-13);g.lineTo(x+17,y-19);g.stroke();
    puff(x,y-8,11,'#ffffff',.95);puff(x,y-24,8,'#ffffff');R(c,-7,19.5,14,4,2);R(c,2,18,4,9,1.6);
    g.fillStyle=C('#4b4b5a');g.beginPath();g.ellipse(x,y-30.6,8,2.3,0,0,7);g.fill();R('#4b4b5a',-5,39,10,9,1.6);R(c,-5,33,10,2.4,0);
    g.fillStyle=C('#35243a');for(const[a,b]of[[-3,25.5],[3,25.5],[0,11],[0,6.5]]){g.beginPath();g.arc(x+a,y-b,1.1,0,7);g.fill()}g.fillStyle=C('#ec8436');g.beginPath();g.moveTo(x,y-24.4);g.lineTo(x+6.6,y-22.4);g.lineTo(x,y-21.6);g.fill();
  },
  cactus(s=0){
    shade(12);const x=X(.5,.5),y=Y(.5,.5),d=s>.5?1:-1,q=(c,w,...p)=>{g.strokeStyle=C(c);g.lineWidth=w;g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a,y-b));g.stroke()};g.lineCap=g.lineJoin='round';
    q('#3f7d4c',11,[0,3],[0,31]);q('#3f7d4c',7,[d*2,12],[d*12,13],[d*12,24]);q('#3f7d4c',6.4,[-d*2,18],[-d*11,19],[-d*11,28]);
    q('#69ab64',5,[-1.8,4],[-1.8,31]);q('#69ab64',2.8,[d*11.4,16],[d*11.4,24]);q('#69ab64',2.6,[-d*11.8,21],[-d*11.8,28]);puff(x,y-37,3.6,'#ef7fa0',.8);
  },
  fruit(s=0){SP.tree(0,.05);const c=['#f0a93a','#e2553f','#f3d04e','#ea7f9a'][s*4|0],x=X(.5,.5),y=Y(.5,.5);for(const[a,z]of[[-10,22],[-4,17],[6,20],[12,27],[-12,31],[1,30],[7,38],[-5,39]])puff(x+a,y-z,3,c)},
  bamboo(s=0){
    shade(17);const x=X(.5,.5),y=Y(.5,.5);g.lineCap='round';
    for(const[a,b,h,l]of[[-9,-3,44,-4],[8,-4,47,4],[-3,0,53,-1],[3,3,46,2],[-7,5,38,-6],[10,4,37,7]]){const u=x+a+l+sway(s+a*.01,1.6),v=y+b-h;
      for(const[c,w,o]of[['#739a45',4,0],['#b4cf74',1.4,-1]]){g.strokeStyle=C(c);g.lineWidth=w;g.beginPath();g.moveTo(x+a+o,y+b);g.quadraticCurveTo(x+a+l*.2+o,y+b-h*.5,u+o,v);g.stroke()}
      g.strokeStyle=C('#587c36');g.lineWidth=1.1;g.beginPath();for(let z=9;z<h-4;z+=10){const f=z/h,m=x+a+l*f*(.4+.6*f);g.moveTo(m-2,y+b-z);g.lineTo(m+2,y+b-z)}g.stroke();
      for(const k of[-2,-1.2,1,1.9,.1])leafy(u,v+2,k,12,k>0?'#8fc060':'#5f9a4c',2.4);leafy(x+a+l*.5,v+15,b>0?1.5:-1.5,10,'#79b056',2.2)}
  },
  panda(){
    shade(15);const x=X(.5,.5),y=Y(.5,.5),K='#3c3a45',o=(a,b,r,c,k=1)=>puff(x+a,y-b,r,c,k);
    o(-8,2,5.4,K,.8);o(8,2,5.4,K,.8);o(0,9,11,'#ffffff',.95);o(-8,12,4.4,K,1.2);o(8,12,4.4,K,1.2);o(-7,31,3.8,K);o(7,31,3.8,K);o(0,24,9.6,'#ffffff',.9);
    g.fillStyle=C(K);for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*3.9,y-24,2.3,3.1,d*.5,0,7);g.fill()}g.beginPath();g.ellipse(x,y-20.4,1.6,1.1,0,0,7);g.fill();g.fillStyle=C('#ffffff');for(const d of[-1,1]){g.beginPath();g.arc(x+d*3.6,y-24.6,.9,0,7);g.fill()}
    g.lineCap='round';g.strokeStyle=C('#7fae4e');g.lineWidth=2.6;g.beginPath();g.moveTo(x+4,y-9);g.lineTo(x+16,y-20);g.stroke();leafy(x+16,y-20,.9,8,'#8fc060',2);leafy(x+14,y-18,-.3,8,'#5f9a4c',2);
  },
  lavarock(){
    shade(19);for(const[a,b,z,r,c]of[[.36,.42,7,11,'#4a3f4a'],[.64,.46,9,13,'#574a56'],[.5,.68,6,10,'#63555f']])dot(a,b,z,r,c,.82);
    const x=X(.5,.5),y=Y(.5,.5);g.lineCap='round';g.strokeStyle=lit?'#ff9a4a':C('#f08a3e');g.lineWidth=1.8;g.beginPath();for(const q of[[[4,17],[8,11],[5,6]],[[-9,9],[-5,5],[-7,1]],[[-1,1],[2,-4]]])q.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a,y-b));g.stroke();glow(.5,.5,8,30);
  },
  spa(){
    dot(.5,.5,0,28,'#8f8590',.52);for(let i=0;i<11;i++){const a=i*.571;dot(.5+Math.cos(a)*.4,.5+Math.sin(a)*.4,2,5,i%2?'#a39aa4':'#7d7380',.7)}
    dot(.5,.5,1,21,'#57b7b8',.5);dot(.47,.47,1,15,'#8fd8d2',.5);
    for(let i=0;i<4;i++){const f=still?.2+i*.2:(T*.22+i/4)%1;g.globalAlpha=(1-f)*.45;dot(.5+Math.sin(i*2+f*3)*.13,.5,5+f*30,4+f*7,'#ffffff')}g.globalAlpha=1;glow(.5,.5,6,28);
  }
});

/* ---------- landmarks ----------
   One stands in the top corner of every new island, three squares wide. They are drawn in pixels round the middle of
   its foot, where the ground reaches 96 to each side and 48 up and down. FX is the part that moves. */
function peak(x,y,w,h,c,snow=0){
  const a=[x-w,y],b=[x+w,y],t=[x+w*.12,y-h],m=[x+w*.1,y+w*.34],to=(p,f)=>[t[0]+(p[0]-t[0])*f,t[1]+(p[1]-t[1])*f];
  const face=(p,u,v)=>{const e=g.createLinearGradient(0,y-h,0,y+w*.3);e.addColorStop(0,C(tint(c,u)));e.addColorStop(1,C(tint(c,v)));g.fillStyle=g.strokeStyle=e;g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(...p);g.lineTo(...t);g.lineTo(...m);g.closePath();g.fill();g.stroke()};
  face(b,-.04,-.28);face(a,.22,-.04);if(!snow)return;
  for(const[p,q]of[[b,'#cfdeee'],[a,'#ffffff']]){const u=to(p,snow),v=to(m,snow*1.08),k=(f,d)=>g.lineTo(u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f+d);g.fillStyle=g.strokeStyle=C(q);g.lineWidth=4;g.beginPath();g.moveTo(...t);g.lineTo(...u);k(.25,-7);k(.5,5);k(.72,-6);g.lineTo(...v);g.closePath();g.fill();g.stroke()}
}
function drum(x,y,r1,r2,h,c,top=c){ /* one round section of a tower */
  const e=g.createLinearGradient(x-r1,0,x+r1,0);e.addColorStop(0,C(tint(c,.18)));e.addColorStop(.35,C(c));e.addColorStop(1,C(tint(c,-.3)));g.fillStyle=e;
  g.beginPath();g.ellipse(x,y,r1,r1*.5,0,Math.PI,0,true);g.lineTo(x+r2,y-h);g.lineTo(x-r2,y-h);g.closePath();g.fill();
  g.fillStyle=C(top);g.beginPath();g.ellipse(x,y-h,r2,r2*.5,0,0,7);g.fill();
}
const oval=(x,y,a,b,c)=>{g.fillStyle=C(c);g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const mound=c=>{const e=g.createLinearGradient(0,-40,0,46);e.addColorStop(0,C(tint(c,.16)));e.addColorStop(1,C(tint(c,-.12)));g.fillStyle=e;g.beginPath();g.ellipse(0,1,92,44,0,0,7);g.fill()};
const trunk=(c,w,...p)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=C(c);g.lineWidth=w;g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](a,b));g.stroke()};
const MARK={
  beach(){
    for(const[a,b,r,c]of[[-34,2,24,'#c9b594'],[34,4,22,'#b9a27f'],[0,-8,34,'#d6c4a4'],[-14,16,22,'#d6c4a4'],[20,20,17,'#c9b594']])puff(a,b,r,c,.62);
    for(let i=0;i<6;i++)drum(0,-8-i*15,18-i*1.5,16.7-i*1.5,15,i%2?'#e2654a':'#fffaf0');
    for(const z of[26,56,84]){g.fillStyle=C('#5b4a66');g.beginPath();g.roundRect(-3,-z-8,6,10,3);g.fill()}
    drum(0,-98,14,14,4,'#5b4a66','#7a6a86');drum(0,-102,7,7,13,lit?'#ffe28c':'#cfeaf0');for(const a of[-7,0,7])trunk('#5b4a66',1.4,[a,-102],[a,-115]);
    g.fillStyle=C('#c4553f');g.beginPath();g.moveTo(-11,-114);g.quadraticCurveTo(0,-109,11,-114);g.lineTo(0,-131);g.fill();trunk('#f3cb62',2,[0,-130],[0,-138]);
    box(1.9,1.75,2.45,2.3,0,15,'#fff6e3','#fff6e3','#e4cca6');gable(1.88,1.73,2.47,2.32,15,12,'#4d7f96','#345f76','#e4cca6','#fff6e3');winL(2.3,2.1,2.26,4,10);glow(1.5,1.5,108,44);glow(2.1,2.4,8,24);
  },
  tea(){
    for(let i=0;i<5;i++){const r=92-i*17,y=8-i*15,n=17-i*3;drum(0,y,r,r-3,14,'#a98a55','#a9d472');for(let j=0;j<=n;j++){const a=.12+j/n*2.9;puff(Math.cos(a)*(r-10),y-15+Math.sin(a)*(r-10)*.5,5.6,j%2?'#4c8f4a':'#5fa352',.85);puff(Math.cos(a)*(r-10)-1,y-18.4+Math.sin(a)*(r-10)*.5,3,'#96cc6c',.7)}}
    box(1.28,1.28,1.72,1.72,65,68,'#c98f5f','#a8714b','#7c5140');for(const[a,b]of[[1.32,1.68],[1.68,1.68],[1.68,1.32]])line('#7c5140',2.2,[a,b,68],[a,b,82]);gable(1.24,1.24,1.76,1.76,82,13,'#c4553f','#983c30','#e9d9b4');gable(1.36,1.36,1.64,1.64,92,10,'#c4553f','#983c30','#e9d9b4');glow(1.5,1.5,76,34);
  },
  mount(){
    mound('#8fae74');peak(42,-8,48,80,'#8b8494',.34);peak(-46,0,44,70,'#8b8494',.32);peak(0,12,66,136,'#958e9e',.38);
    trunk('#bfe3ee',9,[19,-36],[25,-10],[22,20]);trunk('#ffffff',3.4,[17.4,-34],[23.4,-10],[20.4,20]);oval(24,27,24,9.5,'#8fae9c');oval(24,26,21,8,'#7ccbd8');oval(20,23,9,3.4,'#e8f8fb');
    for(const[a,b,k]of[[-70,10,.62],[-54,22,.74],[-32,30,.6],[62,14,.66],[74,4,.52],[4,38,.5]])conifer(a,b,k,FIRRY);
  },
  lotus(){
    oval(0,0,94,46,'#c2b796');oval(0,0,88,42.5,'#4796a6');oval(-3,-3,77,36,'#6bbac2');
    for(let i=0;i<17;i++){const a=i*2.4,r=34+i%4*13,x=Math.cos(a)*r*1.12,y=Math.sin(a)*r*.5;if(Math.abs(x)<9&&y>0)continue;oval(x,y,9,4.6,i%2?'#4f9a5c':'#69b070');if(i%3)for(const[k,l,c]of[[-1,8,'#e98bab'],[1,8,'#e98bab'],[-.5,10,'#f3a9c2'],[.5,10,'#f3a9c2'],[0,11,'#fbd0dd']])leafy(x,y-1,k,l,c,2.6)}
    box(1.42,1.8,1.58,3,3,5.5,'#c98f5f','#a8714b','#7c5140');box(1.02,1.02,1.98,1.98,3,8,'#e9dcc8','#d3c2aa','#b19f88');
    for(const[a,b]of[[1.1,1.1],[1.9,1.1],[1.1,1.9],[1.9,1.9],[1.5,1.9],[1.9,1.5]])line('#c4553f',3.2,[a,b,8],[a,b,34]);box(1.2,1.2,1.8,1.8,8,12,'#c98f5f','#a8714b','#7c5140');
    gable(.94,.94,2.06,2.06,33,18,'#c4553f','#983c30','#f3cb62');gable(1.14,1.14,1.86,1.86,46,17,'#d9743f','#a8502c','#f3cb62');trunk('#f3cb62',2.4,[-12,-66],[-12,-77]);trunk('#f3cb62',2.4,[12,-54],[12,-65]);glow(1.5,2,24,50);
  },
  flora(){
    mound('#9ccb6c');for(const[r,c]of[[82,'#e2654a'],[68,'#f6bd4b'],[54,'#fff6e3'],[40,'#e48aa4'],[26,'#9a7fc4']])for(let i=0;i<r*.42;i++){const a=i/(r*.42)*6.283+r;puff(Math.cos(a)*r,1+Math.sin(a)*r*.49-3,4,c,.85)}
    oval(0,1,15,7.4,'#c98f5f');
  },
  snow(){
    mound('#eaf3fa');peak(38,-10,46,78,'#a9c8e4',.5);peak(-40,-6,50,96,'#a9c8e4',.52);
    const e=g.createLinearGradient(-20,-20,50,30);e.addColorStop(0,C('#ffffff'));e.addColorStop(1,C('#b9d0e4'));g.fillStyle=e;g.beginPath();g.ellipse(16,18,32,31,0,Math.PI,0);g.ellipse(16,18,32,13,0,0,Math.PI);g.fill();
    g.strokeStyle=C('#a9c3da');g.lineWidth=1.3;for(const h of[8,17,25]){g.beginPath();g.ellipse(16,18-h,32*Math.sqrt(1-(h/31)**2),12*Math.sqrt(1-(h/31)**2),0,.12,3.02);g.stroke()}for(const[a,b,c]of[[2,30,22],[22,30,23],[12,21,13],[32,20,14],[20,12,5]]){g.beginPath();g.moveTo(a,b);g.lineTo(a,c);g.stroke()}
    puff(-10,24,13,'#f4fafd',.95);oval(-13,27,7.4,8.4,'#4b5a80');for(const[a,b,k]of[[-72,12,.6],[-56,24,.7],[70,10,.62]])conifer(a,b,k,SNOWY);if(lit)oval(-13,28,5,6,'#ffd678');glow(1.3,1.95,2,30);
  },
  desert(){
    mound('#eac681');const t=[0,-98],w=[-86,2],s=[0,46],e=[86,2],f=(a,b,c)=>{const q=g.createLinearGradient(0,-98,0,46);q.addColorStop(0,C(tint(c,.16)));q.addColorStop(1,C(tint(c,-.1)));g.fillStyle=g.strokeStyle=q;g.lineWidth=4;g.lineJoin='round';g.beginPath();g.moveTo(...t);g.lineTo(...a);g.lineTo(...b);g.closePath();g.fill();g.stroke()},on=(p,k)=>[t[0]+(p[0]-t[0])*k,t[1]+(p[1]-t[1])*k];
    f(s,e,'#d0a162');f(w,s,'#f2d59c');for(let i=2;i<9;i++){const k=i/9;for(const[a,b,c]of[[w,s,'#ddb97b'],[s,e,'#b88b50']]){const p=on(a,k),q=on(b,k);trunk(c,1.3,p,q)}}
    for(const[a,b,c]of[[s,e,'#d9a22e'],[w,s,'#f8d96a']]){g.fillStyle=C(c);g.beginPath();g.moveTo(...t);g.lineTo(...on(a,.17));g.lineTo(...on(b,.17));g.fill()}
    g.fillStyle=C('#6b4a35');g.beginPath();g.moveTo(-38,24);g.lineTo(-38,6);g.lineTo(-26,12);g.lineTo(-26,30);g.fill();
    oval(-66,28,24,10,'#8ab873');oval(-66,27,19,7,'#6fc3cc');for(const[a,b,d]of[[-84,26,-1],[-50,32,1]]){trunk('#94714b',4,[a,b],[a-d*2,b-18],[a+d*5,b-34]);crown(a+d*5,b-34,17)}glow(1.05,1.8,8,26);
  },
  fruit(){
    mound('#9ccb6c');g.fillStyle=C('#8b5e45');g.beginPath();g.moveTo(-34,20);g.quadraticCurveTo(-12,8,-13,-40);g.lineTo(13,-44);g.quadraticCurveTo(14,8,36,18);g.quadraticCurveTo(12,14,2,30);g.quadraticCurveTo(-8,16,-34,20);g.fill();trunk('#a8714b',5,[-5,8],[-5,-36]);
    for(const[a,b,r,c]of[[-48,-62,26,0],[48,-62,26,0],[-24,-52,22,0],[26,-52,22,0],[0,-72,36,1],[-36,-88,26,1],[36,-90,27,1],[0,-112,30,1],[-18,-104,19,2],[22,-116,17,2],[-44,-94,13,2],[4,-82,15,2]])puff(a,b,r,['#3f7f45','#57984c','#86bf66'][c]);
    for(const[a,b]of[[-58,-52],[-34,-44],[-12,-56],[30,-46],[56,-56],[-46,-78],[16,-88],[44,-98],[-10,-120],[-28,-108]])puff(a,b,4.4,'#f0a93a',1.15);
    box(1.72,1.72,2.3,2.3,34,37,'#c98f5f','#a8714b','#7c5140');box(1.8,1.8,2.24,2.24,37,53,'#e8c08c','#e8c08c','#bf9258');gable(1.74,1.74,2.3,2.3,53,14,'#c4553f','#983c30','#bf9258','#e8c08c');winL(2.24,1.9,2.02,41,48);poly('#6b4a35',[2.08,2.24,37],[2.18,2.24,37],[2.18,2.24,49],[2.08,2.24,49]);
    for(const a of[1.88,2.06])line('#a8714b',2,[a,2.36,0],[a,2.32,35]);for(let i=1;i<7;i++)line('#c98f5f',1.8,[1.88,2.35,i*5.4],[2.06,2.35,i*5.4]);glow(1.96,2.3,44,34);
  },
  bamboo(){
    mound('#a5c97c');for(const[a,b]of[[.1,.1],[1,0],[0,1],[1.8,.1],[.1,1.8],[.9,.9]]){OX=-1.5+a;OY=-1.5+b;SP.bamboo(a*.3)}
    OX=-.72;OY=-.02;SP.panda();OX=OY=-1.5;
    for(const a of[1.25,2.35])line('#c4553f',6.4,[a,2.35,0],[a,2.35,46]);line('#983c30',7,[1.02,2.35,47],[2.58,2.35,47]);line('#e2654a',4,[1.02,2.35,49],[2.58,2.35,49]);line('#c4553f',4.4,[1.16,2.35,37],[2.44,2.35,37]);line('#f3cb62',2.4,[1.8,2.35,37],[1.8,2.35,46]);
    for(const a of[1.5,2.1]){line('#5b4a66',1,[a,2.35,36],[a,2.35,32]);dot(a,2.35,28,4,lit?'#ffd678':'#f0b443',1.2);glow(a,2.35,28,28)}
  },
  lava(){
    mound('#75686f');peak(-52,4,38,42,'#5f525c');peak(54,2,36,38,'#5f525c');
    const e=(a,b)=>{const q=g.createLinearGradient(0,-94,0,40);q.addColorStop(0,C(tint('#6f5f69',a)));q.addColorStop(1,C(tint('#6f5f69',b)));g.fillStyle=q};
    e(-.04,-.3);g.beginPath();g.moveTo(0,-90);g.lineTo(24,-94);g.quadraticCurveTo(36,-30,80,4);g.quadraticCurveTo(46,34,8,40);g.fill();e(.2,-.06);g.beginPath();g.moveTo(-24,-94);g.lineTo(2,-88);g.quadraticCurveTo(4,-20,8,40);g.quadraticCurveTo(-46,34,-80,4);g.quadraticCurveTo(-36,-30,-24,-94);g.fill();
    oval(0,-94,24.5,8.6,'#4a3d46');g.fillStyle=lit?'#ff8a3c':C('#f0762e');g.beginPath();g.ellipse(0,-92.6,19,5.8,0,0,7);g.fill();
    const hot=lit,flow=(w,c)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=hot?c:C(c);g.lineWidth=w;g.beginPath();g.moveTo(6,-88);g.quadraticCurveTo(2,-62,9,-44);g.quadraticCurveTo(15,-26,8,-6);g.moveTo(-12,-88);g.quadraticCurveTo(-22,-66,-19,-50);g.stroke()};flow(6.4,'#e8622a');flow(2.8,'#ffcf6a');
    for(const[a,b,r]of[[-62,24,9],[-44,33,7],[58,24,9],[36,34,6]])puff(a,b,r,'#5a4d57',.75);glow(1.5,1.5,94,64);glow(1.6,1.5,30,40);
  }
};
const FX={
  beach(){if(!lit)return;g.globalCompositeOperation='lighter';for(const k of[0,3.1416]){const a=(still?.5:T*.55)+k,u=Math.cos(a),v=Math.sin(a)*.5,x=u*190,y=-108+v*190,e=g.createLinearGradient(0,-108,x,y);e.addColorStop(0,'rgba(255,236,170,.4)');e.addColorStop(1,'rgba(255,236,170,0)');g.fillStyle=e;g.beginPath();g.moveTo(0,-108);g.lineTo(x-v*70,y+u*34);g.lineTo(x+v*70,y-u*34);g.fill()}g.globalCompositeOperation='source-over'},
  mount(){for(let i=0;i<4;i++){const f=still?i/4:(T*.7+i/4)%1;oval(18+f*5+i%2*3,-34+f*54,1.6,4,'#ffffff')}g.globalAlpha=.8;for(const[a,b,k]of[[-34,-62,1],[40,-84,.8]]){const d=still?0:Math.sin(T*.16+b)*16;for(const[u,v,r]of[[0,0,11],[-11,3,8],[12,3,9]])puff(a+d+u*k,b+v*k,r*k,'#ffffff',.72)}g.globalAlpha=1},
  flora(){
    const x=still?0:Math.sin(T*.4)*5,y=-92+(still?0:Math.sin(T*.7)*4),n=lit;blur(0,2,40,16,'44,38,82',.4);trunk('#c9b08a',1,[0,0],[x,y+60]);
    for(const[a,b]of[[-7,-22],[7,22],[-2,-8],[2,8]])trunk('#a8814f',1.2,[x+a,y+50],[x+b,y+26]);
    puff(x,y,36,'#e2654a',1.07);for(const[r,c]of[[27,'#fff6e3'],[17,'#f6bd4b'],[6.5,'#fff6e3']]){g.globalAlpha=.93;oval(x,y,r,38,c)}g.globalAlpha=1;blur(x+15,y+13,28,32,'90,50,80',.35);
    g.fillStyle=C('#c4553f');g.beginPath();g.moveTo(x-21,y+31);g.quadraticCurveTo(x,y+41,x+21,y+31);g.lineTo(x+8,y+43);g.lineTo(x-8,y+43);g.fill();
    g.fillStyle=C('#b98054');g.beginPath();g.roundRect(x-8,y+49,16,12,3);g.fill();g.fillStyle=C('#d9a56c');g.fillRect(x-8,y+49,16,3);if(n)glows.push([x,y+30,46]);
  },
  snow(){if(!still)for(let i=0;i<14;i++){const f=(T*.16+i/14)%1;g.globalAlpha=.9;oval((hash(i,5)-.5)*150+Math.sin(T+i)*6,-96+f*120,1.8,1.8,'#ffffff')}g.globalAlpha=1},
  lava(){for(let i=0;i<6;i++){const f=still?.1+i*.15:(T*.12+i/6)%1;g.globalAlpha=(1-f)*.62;puff(Math.sin(i*2+f*3)*8+f*20,-98-f*66,8+f*15,'#a79aa6',.85)}g.globalAlpha=1},
  fruit(){if(!lit||still)return;for(let i=0;i<9;i++){const a=.5+.5*Math.sin(T*1.6+i*2);g.fillStyle=`rgba(240,255,150,${a*.9})`;g.beginPath();g.arc((hash(i,8)-.5)*150+Math.sin(T*.5+i)*12,-10-hash(i,9)*90+Math.cos(T*.6+i)*8,1.8,0,7);g.fill()}}
};
/* draws a landmark with its corner at the current origin, all of it or only the part that moves */
function landmark(k,part){
  const ox=OX,oy=OY,n=glows.length,x=(ox-oy)*32,y=(ox+oy)*16+48;
  g.save();g.translate(x,y);OX=OY=-1.5;if(part!='fx')MARK[k]?.();if(part!='art')FX[k]?.();OX=ox;OY=oy;g.restore();
  for(let i=n;i<glows.length;i++){glows[i][0]+=x;glows[i][1]+=y}
}

