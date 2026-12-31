/* ---------- how far a building reaches ----------
   Drawn on the ground while a place is being chosen, when the pointer rests on a house that has a range,
   and for a few seconds after "ดูระยะ" or after building one. */
const AREA={
  farmer:{c:'#ffe08a',n:'แปลงผัก',u:'แปลง'},lumber:{c:'#ffc58a',n:'ต้นไม้',u:'ต้น'},wright:{c:'#ffb59a',n:'อาคารที่เร่งได้',u:'หลัง'},
  fisher:{c:'#8fe0ea',n:'บ่อตกปลา',u:'บ่อ'},herder:{c:'#f7b3c8',n:'เล้าไก่กับคอกวัว',u:'ที่'},trader:{c:'#cdb4ee',n:'แผงตลาด',u:'แผง'},cook:{c:'#a6e3d6',n:'ครัวกับโรงงาน',u:'หลัง'},chief:{c:'#b9c6f2',n:'บ้านอาชีพ',u:'หลัง'},well:{c:'#8fe0ea',n:'แปลงผัก',u:'แปลง'}
};
/* what each kind looks for. o is what stands on x,y and home is the house itself */
const SITE={
  farmer:o=>o?.k=='soil',well:o=>o?.k=='soil',lumber:(o,x,y)=>o?.k=='grove'||!o&&wildTree(x,y),
  fisher:o=>o?.k=='fishing',herder:o=>!!ANIMAL[o?.k],trader:o=>o?.k=='stall',cook:o=>!!FACT[o?.k],chief:(o,x,y,home)=>!!JOB[o?.k]&&o!==home,wright:(o,x,y,home)=>!!o&&o!==home&&!!EVO[o.k]
};
const areaOf=t=>t.k=='well'?perk(t,'far'):JOB[t.k]?reach(t):0;
let look=null,rest={t:null,at:0},spots1={key:'',at:-9,list:[]};
/* every tile it would work on from there, looked up again now and then */
function sitesOf(k,x,y,r,home){
  const key=[k,x,y,r].join();if(spots1.key==key&&Math.abs(T-spots1.at)<.4)return spots1.list;
  const list=[];for(let v=y-r;v<=y+r;v++)for(let u=x-r;u<=x+r;u++)if(SITE[k](at(u,v),u,v,home))list.push([u,v]);
  spots1={key,at:T,list};return list;
}
const sayReach=(k,n)=>n?`ในระยะมี${AREA[k].n} ${n} ${AREA[k].u}`:NOSITE[k]||'ยังไม่มี'+AREA[k].n+'ในระยะ';
function reachAt(up,k,x,y,r,a,home,full=true){
  const c=AREA[k].c,edge=[[-r,-r],[r+1,-r],[r+1,r+1],[-r,r+1],[-r,-r]];
  if(full){
    g.save();OX=OY=0;g.beginPath();for(const o of up){o.path.forEach((p,i)=>i?g.lineTo(X(p[0],p[1]),Y(p[0],p[1])):g.moveTo(X(p[0],p[1]),Y(p[0],p[1])));g.closePath()}g.clip();
    OX=x;OY=y;g.globalAlpha=.42*a;poly(c,...edge.slice(0,4));g.restore();
    OX=OY=0;g.globalAlpha=.9*a;for(const[u,v]of sitesOf(k,x,y,r,home))if(seen(u,v))line('#ffffff',2.5,[u+.09,v+.09],[u+.91,v+.09],[u+.91,v+.91],[u+.09,v+.91],[u+.09,v+.09]);
  }
  OX=x;OY=y;g.lineCap='round';g.lineJoin='round';g.setLineDash(full?[13,10]:[5,9]);g.lineDashOffset=still?0:-T*12;
  g.globalAlpha=(full?.55:.3)*a;line('#4b2c45',full?7:4,...edge);g.globalAlpha=(full?1:.75)*a;line(full?'#fffbe9':c,full?3.4:2.2,...edge);
  g.setLineDash([]);g.lineDashOffset=0;g.globalAlpha=1;OX=OY=0;
}
function drawReach(up,k){
  const h=hover&&land(...hover)?hover:null,t=h&&at(...h)||null;if(t!==rest.t)rest={t,at:T};
  if((tool=='build'||tool=='move'&&carry)&&AREA[k]){ /* choosing a place: the ones already standing are outlined too, to show the gaps */
    const o=t?.k==k&&t!==carry?.t?t:null,held=o||carry?.t||{k},on=h&&mine(...h);
    for(const i of D.spots[k]||[]){const v=S.tiles.get(i);if(v!==held&&(on||v!==look?.t))reachAt(up,k,KX(i),KY(i),areaOf(v),1,v,false)}
    if(on)return reachAt(up,k,...h,areaOf(held),1,held);
  }
  if(look){const l=look;if(T>l.until||at(l.x,l.y)!==l.t)look=null;else return reachAt(up,l.t.k,l.x,l.y,areaOf(l.t),Math.min(1,(l.until-T)*2),l.t)}
  if(t&&AREA[t.k]&&tool!='plant'&&tool!='road'&&!drag?.moved&&T-rest.at>.25)reachAt(up,t.k,...h,areaOf(t),Math.min(1,(T-rest.at-.25)*6),t);
}
function lookAt(t,sec=5,fit=false){
  const[x,y]=whereIs(t),r=areaOf(t);look={t,x,y,until:T+sec};if(!fit)return;
  fly={x:(x-y)*32,y:(x+y+1)*16,z:Math.max(minZoom(),Math.min(1.25,W/((r*2+1)*64+60),(H-210)/((r*2+1)*32+60)))};
  toast(nameAt(t)+' '+sayReach(t.k,sitesOf(t.k,x,y,r,t).length),sec*1000-600);
}
