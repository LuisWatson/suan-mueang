const $=i=>document.getElementById(i), N=20, KEY='suanmueang2', OLD='suanmueang1', DAY=240;
/* one number for each position, however far out it lies */
const K=(x,y)=>(y+2048)*4096+x+2048, KX=i=>i%4096-2048, KY=i=>Math.floor(i/4096)-2048;
const NEWS=5; /* what is new, by number. Whoever has seen less gets it on arrival */
const VER=5; /* the shape of a saved town. Raised whenever a town may hold things an older page would drop */
let still=false; /* motion is on unless the player turns it off in the menu */

/* ---------- data ---------- */
const CROPS={
  bung:{n:'ผักบุ้ง',cost:0,sell:4,s:12,pop:0,c:'#4f9a55'},
  carrot:{n:'แครอท',cost:5,sell:14,s:25,pop:0,c:'#ec8436'},
  tomato:{n:'มะเขือเทศ',cost:12,sell:32,s:45,pop:8,c:'#dc4b3c'},
  corn:{n:'ข้าวโพด',cost:20,sell:55,s:80,pop:16,c:'#efb734'},
  pumpkin:{n:'ฟักทอง',cost:40,sell:120,s:150,pop:30,c:'#d9702b'},
  chili:{n:'พริก',cost:55,sell:165,s:200,pop:0,tier:1,c:'#d13a35'},
  berry:{n:'สตรอว์เบอร์รี',cost:75,sell:230,s:260,pop:0,tier:2,c:'#e2455c'},
  rice:{n:'ข้าว',cost:100,sell:320,s:360,pop:0,tier:3,c:'#d9ab3e'},
  melon:{n:'แตงโม',cost:140,sell:460,s:480,pop:0,tier:4,c:'#3f8a4c'},
  aspar:{n:'หน่อไม้ฝรั่ง',cost:15,sell:48,s:55,pop:12,sea:0,c:'#7dbb5c'},
  pine:{n:'สับปะรด',cost:25,sell:82,s:85,pop:20,sea:1,c:'#e8a233'},
  shroom:{n:'เห็ด',cost:12,sell:42,s:45,pop:10,sea:2,c:'#b98054'},
  cabb:{n:'กะหล่ำปลี',cost:18,sell:60,s:65,pop:14,sea:3,c:'#8cc48a'},
  /* each grows only on its own kind of island */
  shoot:{n:'หน่อไม้',cost:28,sell:82,s:70,pop:0,isle:'bamboo',c:'#b98a4e'},
  sun:{n:'ทานตะวัน',cost:35,sell:102,s:90,pop:0,isle:'flora',c:'#f2b632'},
  tea:{n:'ใบชา',cost:45,sell:135,s:120,pop:0,isle:'tea',c:'#5d9c4a'},
  lotus:{n:'บัว',cost:60,sell:200,s:180,pop:0,isle:'lotus',c:'#e98bab'},
  coco:{n:'มะพร้าว',cost:90,sell:275,s:240,pop:0,isle:'beach',c:'#8b6a42'},
  blue:{n:'บลูเบอร์รี',cost:110,sell:345,s:300,pop:0,isle:'snow',c:'#5a6fc0'},
  yam:{n:'มันม่วง',cost:130,sell:405,s:350,pop:0,isle:'lava',c:'#8a5aa8'},
  coffee:{n:'กาแฟ',cost:160,sell:490,s:420,pop:0,isle:'mount',c:'#9c4a38'},
  drag:{n:'แก้วมังกร',cost:200,sell:630,s:540,pop:0,isle:'desert',c:'#e0487f'},
  mango:{n:'มะม่วง',cost:220,sell:700,s:600,pop:0,isle:'fruit',c:'#f0a93a'}
};
/* seasons: three days each; trees bloom pink in spring and gold in summer */
const SEAS=[
  {n:'ใบไม้ผลิ',g:['#b9d984','#b0d27b'],w:['#8cb86d','#85b068'],t:['#d9779a','#ea9cb8','#f8c6d6'],fall:'#f8c6d6'},
  {n:'ร้อน',g:['#c9d579','#c0cc70'],w:['#9fb062','#97a85c'],t:['#d99f22','#efbf3c','#fadf7a'],fall:'#fadf7a'},
  {n:'ฝน',g:['#9fce74','#96c66c'],w:['#74a65d','#6d9e57'],t:['#3f7f45','#57984c','#79b45e']},
  {n:'หนาว',g:['#cfd294','#c6c98b'],w:['#a3ab78','#9ba371'],t:['#b8673a','#d18a4a','#e6b06a'],fall:'#e6b06a'}];
const season=()=>Math.floor(S.clock/(DAY*3))%4, dayIn=()=>Math.floor(S.clock/DAY)%3;
const raining=()=>hash(Math.floor(S.clock/40),7)<[.12,0,.55,0][season()];
const inSea=o=>o.sea==null||o.sea==season();
const FEST={songkran:{n:'สงกรานต์',d:'ชาวบ้านออกมาเล่นน้ำกันทั้งเมือง แตะที่ตัวชาวบ้านเพื่อสาดน้ำใส่ได้',go:'ไปเล่นน้ำสงกรานต์'},krathong:{n:'ลอยกระทง',d:'เลือกกระทงไปลอยที่ท่าน้ำ และปล่อยโคมขึ้นฟ้า พอไปงานแล้วเวลาจะข้ามไปตอนค่ำ',go:'ไปงานลอยกระทง'}};
/* S.encore replays a festival for the rest of the current day */
const fest=()=>S.encore&&S.clock<S.encore.until?S.encore.f:season()==1&&dayIn()==2?'songkran':season()==3&&dayIn()==0?'krathong':null;
const payOf=o=>fest()?Math.round(o.pay*1.5):o.pay;
const FISH={
  nil:{n:'ปลานิล',v:10,w:10,c:'#8b97a3'},dook:{n:'ปลาดุก',v:12,w:9,c:'#5f5a66'},mor:{n:'ปลาหมอ',v:12,w:8,c:'#7d8a5c'},tapien:{n:'ปลาตะเพียน',v:14,w:8,c:'#d8c48a'},
  chon:{n:'ปลาช่อน',v:20,w:6,c:'#6b6248'},sawai:{n:'ปลาสวาย',v:24,w:5,c:'#a9b8c9'},tubtim:{n:'ปลาทับทิม',v:30,w:4,c:'#e58a8a'},krai:{n:'ปลากราย',v:35,w:4,c:'#b7b0c4'},
  prawn:{n:'กุ้งแม่น้ำ',v:60,w:2.5,c:'#4d8fb5'},carp:{n:'ปลาคาร์ป',v:80,w:1.5,c:'#ee7a3c'},buek:{n:'ปลาบึก',v:200,w:.7,c:'#7a8794'},mangkon:{n:'ปลามังกร',v:350,w:.45,c:'#d9a92e'}};
const ANIMAL={coop:['egg',60],cow:['milk',110]};           /* one item each so many seconds; how many wait stands in PERK */
const readyA=t=>t&&ANIMAL[t.k]?Math.floor(Math.min(perk(t,'wait'),(Date.now()-(t.a??=Date.now()))/1000/ANIMAL[t.k][1]*perk(t,'speed'))):0;
/* made from crops: v is the shop price, tint and shape are for the drawing */
const GOODS={
  stir:{n:'ผัดผักบุ้ง',v:32,c:'#5aa657',f:'bowl'},pickle:{n:'แครอทดอง',v:70,c:'#ec8436',f:'jar'},sauce:{n:'ซอสมะเขือเทศ',v:155,c:'#dc4b3c',f:'jar'},paste:{n:'น้ำพริก',v:740,c:'#a83228',f:'bowl'},
  wood:{n:'ไม้',v:18,c:'#a8714b',f:'wood'},egg:{n:'ไข่ไก่',v:22,c:'#f3d9b4',f:'egg'},milk:{n:'นมสด',v:62,c:'#ffffff',f:'milk'},omelet:{n:'ไข่เจียว',v:120,c:'#f6bd4b',f:'bowl'},cake:{n:'เค้กสตรอว์เบอร์รี',v:1150,c:'#f7b3c2',f:'cake'},
  popcorn:{n:'ป๊อปคอร์น',v:260,c:'#f8dc80',f:'cup'},soup:{n:'ซุปฟักทอง',v:390,c:'#f0963c',f:'bowl'},
  jam:{n:'แยมสตรอว์เบอร์รี',v:980,c:'#e2455c',f:'jar'},krok:{n:'ขนมครก',v:1450,c:'#fbeed3',f:'bowl'},ice:{n:'ไอศกรีมแตงโม',v:1650,c:'#f27a86',f:'cup'},
  curry:{n:'แกงกะทิ',v:1050,c:'#f0c46a',f:'bowl',isle:'beach'},milktea:{n:'ชานมเย็น',v:700,c:'#e0a06a',f:'glass',isle:'tea'},roast:{n:'กาแฟคั่ว',v:1420,c:'#7c4a34',f:'bag',isle:'mount'},
  seeds:{n:'เมล็ดบัวเชื่อม',v:880,c:'#e9c98c',f:'jar',isle:'lotus'},sunseed:{n:'เมล็ดทานตะวันอบ',v:620,c:'#f2b632',f:'bag',isle:'flora'},pie:{n:'ชีสพายบลูเบอร์รี',v:1640,c:'#5a6fc0',f:'slice',isle:'snow'},
  sorbet:{n:'เชอร์เบตแก้วมังกร',v:1800,c:'#e86a9c',f:'glass',isle:'desert'},sticky:{n:'ข้าวเหนียวมะม่วง',v:2450,c:'#f0a93a',f:'plate',isle:'fruit'},bamsoup:{n:'แกงหน่อไม้',v:730,c:'#b9a24a',f:'bowl',isle:'bamboo'},yamcake:{n:'ขนมมันม่วง',v:1790,c:'#8a5aa8',f:'slice',isle:'lava'}
};
const FACT={
  kitchen:[['stir',{bung:4},15],['pickle',{carrot:3},25],['omelet',{egg:3,bung:2},30],['sauce',{tomato:3},40],['paste',{chili:3,tomato:2},90,1],
    ['bamsoup',{shoot:4,chili:1},70],['milktea',{tea:3,milk:1},60],['seeds',{lotus:3},80],['curry',{coco:2,chili:1},90],['sticky',{mango:2,rice:1},130]],
  roaster:[['popcorn',{corn:3},50],['soup',{pumpkin:2,carrot:1},80],['sunseed',{sun:4},60],['roast',{coffee:2},100]],
  bakery:[['jam',{berry:3},100],['cake',{berry:2,egg:2,milk:2},120],['krok',{rice:3,corn:1},120,3],['ice',{melon:2,berry:1},150,4],['pie',{blue:3,milk:1,egg:1},120],['yamcake',{yam:3,egg:1},130],['sorbet',{drag:2},130]]
};
const TIERS=[{n:'บ้านสวน'},{n:'หมู่บ้าน',pop:15,sent:4,gift:300},{n:'ตำบล',pop:50,sent:14,gift:1000},{n:'เมืองเล็ก',pop:110,sent:32,gift:3000},{n:'เมืองใหญ่',pop:200,sent:60,gift:8000}];
/* names for the levels after those; t counts from 0 */
const RANK=['','นคร','มหานคร','นครหลวง','ราชธานี','มหาราชธานี','นครรัฐ','อาณาจักร','มหาอาณาจักร','จักรวรรดิ','มหาจักรวรรดิ'];
const rank=t=>t<5?TIERS[Math.max(0,t)].n:t<9?'เมืองใหญ่':RANK[Math.floor((t+1)/10)]||'ยุคที่ '+(Math.floor((t+1)/10)-9);
const bookDone=()=>BOOK.slice(0,3).every(b=>S.claim[b[0]]);
const open=o=>(!o.book||bookDone())&&S.tier>=(o.tier||0)&&S.pop>=(o.pop||0)&&(!o.isle||OWN.has(o.isle));
const need=o=>o.book?'สะสมสมุดให้ครบ':S.tier<(o.tier||0)?'ต้องเป็น'+TIERS[o.tier].n:o.isle?'ต้องมี'+TYPE[o.isle].n:'ต้องมี '+o.pop+' คน';
const BUILD={
  farmer:{n:'บ้านชาวไร่',cost:150,cap:2,pop:5,job:1,h:52,c:'#6f9a4c',d:'คนงานปลูก เก็บ และแบกผักไปยุ้งให้'},
  lumber:{n:'บ้านคนตัดไม้',cost:140,cap:2,pop:5,job:1,h:52,c:'#a0522f',d:'คนงานตัดไม้ แบกกลับ แล้วปลูกต้นใหม่'},
  wright:{n:'บ้านช่างไม้',cost:220,cap:2,pop:7,job:1,h:52,c:'#d08a3a',d:'คนงานเอาไม้ไปเร่งให้อาคารเปลี่ยนร่าง'},
  fisher:{n:'บ้านชาวประมง',cost:240,cap:2,pop:9,job:1,h:52,c:'#3f7fa0',d:'คนงานตกปลาจากบ่อตกปลาส่งยุ้ง'},
  herder:{n:'บ้านคนเลี้ยงสัตว์',cost:240,cap:2,pop:8,job:1,h:52,c:'#b8566a',d:'คนงานเก็บไข่และนมส่งยุ้ง'},
  trader:{n:'บ้านพ่อค้า',cost:260,cap:2,pop:12,job:1,h:52,c:'#8a6ab8',d:'คนงานหาบของจากยุ้งไปขึ้นแผงตลาดให้'},
  cook:{n:'บ้านแม่ครัว',cost:280,cap:2,pop:13,job:1,h:52,c:'#3f9a90',d:'คนงานเอาของจากยุ้งไปทำของแปรรูป แล้วเก็บกลับมาให้'},
  chief:{n:'บ้านหัวหน้าหมู่บ้าน',cost:600,cap:2,pop:24,job:1,one:1,h:52,c:'#46589a',d:'แบ่งงานให้ชาวไร่แต่ละเกาะ และช่วยส่งออเดอร์'},
  house:{n:'บ้านไม้',cost:60,cap:4,pop:0,h:50,c:'#c9684a',d:'อยู่ได้ 4 คน'},
  well:{n:'บ่อน้ำ',cost:90,pop:0,h:32,c:'#5f9fb5',d:'ผักรอบ 2 ช่อง โตไวขึ้น'},
  stall:{n:'แผงตลาด',cost:120,pop:6,h:38,c:'#e2654a',d:'วางของขาย ลูกค้าเดินมาซื้อเอง ได้ราคาดีกว่าขายในยุ้ง'},
  shop:{n:'ร้านผัก',cost:150,pop:6,h:36,c:'#4f9a55',d:'ผักขายแพงขึ้น 10%'},
  big:{n:'บ้านสองชั้น',cost:180,cap:10,pop:12,h:66,c:'#4d7f96',d:'อยู่ได้ 10 คน'},
  fountain:{n:'น้ำพุ',cost:200,joy:8,pop:10,h:26,c:'#5f9fb5',d:'ความสุขเพิ่มมาก'},
  cafe:{n:'คาเฟ่',cost:260,joy:6,inc:3,pop:14,h:40,c:'#b7688a',d:'มีรายได้และความสุข'},
  mill:{n:'กังหันลม',cost:400,inc:6,pop:20,h:80,c:'#e0a43c',d:'รายได้ประจำ'},
  school:{n:'โรงเรียน',cost:500,joy:14,pop:28,h:56,c:'#7a67a8',d:'ความสุขเพิ่มมาก'},
  barn:{n:'ยุ้งฉาง',cost:120,pop:4,h:50,c:'#c4684a',d:'เก็บผักได้ 60 ชิ้น ไว้ส่งออเดอร์'},
  kitchen:{n:'ครัวชุมชน',cost:220,pop:8,h:44,c:'#6f9a4c',d:'ทำผัดผัก ของดอง ซอส น้ำพริก'},
  roaster:{n:'โรงคั่ว',cost:450,pop:0,tier:1,h:46,c:'#e0a43c',d:'ทำป๊อปคอร์นและซุปฟักทอง'},
  coop:{n:'เล้าไก่',cost:180,pop:7,h:30,c:'#d98a4a',d:'ได้ไข่ทุก 1 นาที แตะเพื่อเก็บ'},
  cow:{n:'คอกวัว',cost:420,pop:18,h:34,c:'#8a6a5a',d:'ได้นมทุก 2 นาที แตะเพื่อเก็บ'},
  fishing:{n:'บ่อตกปลา',cost:240,joy:3,pop:9,h:16,c:'#4f9fb0',d:'แตะเพื่อตกปลา มี 12 ชนิดให้สะสม'},
  row:{n:'ตึกแถว',cost:700,cap:18,pop:0,tier:2,h:64,c:'#5a9a94',d:'อยู่ได้ 18 คน'},
  bakery:{n:'โรงขนม',cost:1200,pop:0,tier:2,h:46,c:'#d9748a',d:'ทำแยม ขนมครก ไอศกรีม'},
  temple:{n:'วัด',cost:2500,joy:35,pop:0,tier:3,h:72,c:'#e08a2c',d:'ความสุขเพิ่มมากที่สุด'},
  apt:{n:'อาคารชุด',cost:1800,cap:36,pop:0,tier:3,h:88,c:'#7a93b8',d:'อยู่ได้ 36 คน'},
  clock:{n:'หอนาฬิกา',cost:6000,joy:50,inc:60,pop:0,tier:4,h:98,c:'#b0523f',d:'สัญลักษณ์เมือง ได้ทั้งความสุขและรายได้'},
  statue:{n:'ช้างทอง',cost:1000,joy:60,pop:0,book:1,h:44,c:'#e3b23f',d:'รางวัลของคนสะสมครบทั้งสมุด'},
  hall:{n:'ศาลากลาง',cost:0,joy:10,pop:0,tier:1,one:1,h:60,c:'#c4553f',d:'สูงขึ้นทุกครั้งที่เมืองเลื่อนระดับ'}
};
/* collection book: id, title, items, reward */
const plainOnes=o=>Object.keys(o).filter(k=>!o[k].isle),isleOnes=o=>Object.keys(o).filter(k=>o[k].isle);
const BOOK=[['crop','ผัก',plainOnes(CROPS),2000],['good','ของแปรรูป',plainOnes(GOODS),4000],['fish','ปลา',Object.keys(FISH),3000],['isle','ของจากเกาะใหม่',[...isleOnes(CROPS),...isleOnes(GOODS)],20000]];
const DECOR={
  flower:{n:'แปลงดอกไม้',cost:8,joy:1.5,pop:0,c:'#e48aa4'},
  grove:{n:'ป่าปลูก',cost:15,joy:.5,pop:5,h:36,c:'#3d7a5b'},
  tree:{n:'ต้นไม้',cost:10,joy:1,pop:0,h:36,c:'#4f8a4b'},
  bench:{n:'ม้านั่ง',cost:15,joy:2,pop:0,c:'#a8714b'},
  lamp:{n:'โคมไฟ',cost:25,joy:2,pop:4,c:'#f0b443'},
  pond:{n:'บ่อบัว',cost:30,joy:3,pop:6,c:'#5fb0b5'},
  palm:{n:'ต้นมะพร้าว',cost:20,joy:1.5,pop:0,h:50,isle:'beach',c:'#4c9a55'},parasol:{n:'ร่มชายหาด',cost:40,joy:3,pop:0,h:40,isle:'beach',c:'#e2654a'},
  hedge:{n:'แถวพุ่มชา',cost:15,joy:1.5,pop:0,isle:'tea',c:'#4c8f4a'},fir:{n:'ต้นสน',cost:20,joy:1.5,pop:0,h:48,isle:'mount',c:'#4c8e67'},stone:{n:'กองหิน',cost:12,joy:1,pop:0,isle:'mount',c:'#9c99a2'},
  willow:{n:'ต้นหลิว',cost:25,joy:2,pop:0,h:46,isle:'lotus',c:'#7bb868'},tulip:{n:'แปลงทิวลิป',cost:20,joy:2.5,pop:0,isle:'flora',c:'#d9748a'},
  icefir:{n:'สนหิมะ',cost:25,joy:2,pop:0,h:48,isle:'snow',c:'#9fc4d6'},snowman:{n:'ตุ๊กตาหิมะ',cost:50,joy:4,pop:0,h:36,isle:'snow',c:'#7f9fbd'},
  cactus:{n:'กระบองเพชร',cost:20,joy:1.5,pop:0,h:38,isle:'desert',c:'#3f7d4c'},fruit:{n:'ต้นผลไม้',cost:25,joy:2,pop:0,h:44,isle:'fruit',c:'#f0a93a'},
  bamboo:{n:'กอไผ่',cost:20,joy:1.5,pop:0,h:54,isle:'bamboo',c:'#8fc060'},panda:{n:'แพนด้า',cost:300,joy:12,pop:0,h:34,isle:'bamboo',c:'#4b4956'},
  lavarock:{n:'หินลาวา',cost:25,joy:2,pop:0,isle:'lava',c:'#c9693c'},spa:{n:'บ่อน้ำร้อน',cost:120,joy:8,pop:0,isle:'lava',c:'#57b7b8'}
};
const ALL={...BUILD,...DECOR,road:{n:'ถนน',cost:4}};
for(const k in DECOR)DECOR[k].d='ความสุขเพิ่ม';
DECOR.grove.d='ไม้สำหรับคนตัดไม้ ตัดแล้วโตใหม่เอง';
const LAND=[150,350,700,1300,2200];

const JOB={farmer:'ชาวไร่',lumber:'คนตัดไม้',wright:'ช่างไม้',fisher:'ชาวประมง',herder:'คนเลี้ยงสัตว์',trader:'พ่อค้า',cook:'แม่ครัว',chief:'หัวหน้าหมู่บ้าน'};
const STAGE=['เด็กฝึก','มือโปร','ปรมาจารย์'];
const NICK=['บุญ','แก้ว','เพชร','จันทร์','ดำ','แดง','ขวัญ','ชัย','นิล','ทอง','หมู','กล้า','ฟ้า','เดือน','ปุย','โต้ง','ใบเตย','ข้าวปั้น','มะลิ','สน'];
const levelOf=w=>Math.min(10,1+Math.floor(Math.sqrt(w.xp/5))), stageOf=w=>levelOf(w)>7?2:levelOf(w)>3?1:0;
const GROWN=100; /* seconds for a tree to grow back */
const ageOf=t=>t?.g?Math.max(.01,Math.min(1,(Date.now()-t.g)/1000/GROWN)):1;
const wildTree=(x,y)=>{const h=hash(x,y,5);return land(x,y)&&!mine(x,y)&&h<.42&&h>=.05&&!gate(x,y)};
const wildAge=(x,y)=>ageOf({g:S.cut?.[K(x,y)]});
