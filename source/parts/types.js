/* kinds of island. g: ground in two shades, mix: how much of the season shows in it, rim and rock: the edge,
   tuft: grass that sways, grow: scenery it starts with, crop and good: what it sells that nobody else can */
const TYPE={
  home:{n:'เกาะหลัก',mix:1,g:['#b9d984','#b0d27b'],rim:'#a9cf74',rock:['#b58259','#94603f'],tuft:['#8fb85c','#b4d67c']},
  beach:{n:'เกาะชายหาด',crop:'coco',good:'curry',mix:.06,g:['#f8e6b4','#f1dba0'],rim:'#f6e2ab',rock:['#dfbd80','#c2985c'],grow:{palm:8,parasol:3,stone:1},pre:['เกาะมะพร้าว','เกาะทรายขาว','เกาะคลื่นใส','เกาะเปลือกหอย'],d:'ประภาคารกับหาดทราย'},
  tea:{n:'เกาะทุ่งชา',crop:'tea',good:'milktea',mix:.3,g:['#a8d472','#99c866'],rim:'#93c263',rock:['#a3834f','#80643a'],tuft:['#6da352','#a6d271'],grow:{hedge:12,tree:3},pre:['เกาะไร่ชา','เกาะยอดเขียว','เกาะหมอกเช้า','เกาะชาหอม'],d:'เนินชาขั้นบันได'},
  mount:{n:'เกาะภูเขา',crop:'coffee',good:'roast',mix:.35,g:['#a4bd84','#98b27a'],rim:'#8fad72',rock:['#8d8792','#6c6676'],tuft:['#6f9468','#9dbd80'],grow:{fir:9,stone:5},pre:['เกาะดอยสูง','เกาะผาหมอก','เกาะยอดหิมะ','เกาะดอยกาแฟ'],d:'ภูเขายอดหิมะกับน้ำตก'},
  lotus:{n:'เกาะหนองบัว',crop:'lotus',good:'seeds',mix:.35,g:['#a5d79a','#97cc90'],rim:'#8ec688',rock:['#8f8a62','#6f6b4a'],tuft:['#62a672','#a2dba0'],grow:{pond:5,willow:6,stone:2},pre:['เกาะบึงบัว','เกาะบัวหลวง','เกาะสายน้ำ','เกาะหลิวลู่'],d:'ศาลากลางบึงบัว'},
  flora:{n:'เกาะทุ่งดอกไม้',crop:'sun',good:'sunseed',mix:.3,g:['#c3de86','#b7d57a'],rim:'#aacf72',rock:['#b98a5e','#976b45'],tuft:['#8fb85c','#c9e08a'],grow:{tulip:9,flower:4,tree:3},pre:['เกาะดอกไม้','เกาะทานตะวัน','เกาะผีเสื้อ','เกาะลมหวาน'],d:'บอลลูนเหนือทุ่งดอกไม้'},
  snow:{n:'เกาะหิมะ',crop:'blue',good:'pie',mix:.05,g:['#f1f7fb','#e5eff6'],rim:'#f7fbfe',rock:['#a9bfd6','#879fbd'],grow:{icefir:9,snowman:3,stone:1},pre:['เกาะหิมะ','เกาะน้ำแข็งใส','เกาะลมหนาว','เกาะเพนกวิน'],d:'บ้านน้ำแข็งกับผาหิมะ'},
  desert:{n:'เกาะทะเลทราย',crop:'drag',good:'sorbet',mix:.04,g:['#f2d08b','#eac37b'],rim:'#eec985',rock:['#cd9355','#a9733c'],grow:{cactus:9,stone:4},pre:['เกาะเนินทราย','เกาะพีระมิด','เกาะตะวันทอง','เกาะโอเอซิส'],d:'พีระมิดกลางทราย'},
  fruit:{n:'เกาะสวนผลไม้',crop:'mango',good:'sticky',mix:.5,g:['#b4d878','#a7ce6c'],rim:'#9fc967',rock:['#a97c4f','#865d38'],tuft:['#83ad54','#b9dc7e'],grow:{fruit:10,flower:3},pre:['เกาะสวนมะม่วง','เกาะผลไม้','เกาะต้นใหญ่','เกาะร่มไม้'],d:'ต้นไม้ยักษ์มีบ้านอยู่ข้างบน'},
  bamboo:{n:'เกาะป่าไผ่',crop:'shoot',good:'bamsoup',mix:.35,g:['#b5d38a','#a8c97d'],rim:'#9cc273',rock:['#968462','#746446'],tuft:['#7ea55c','#bfda8f'],grow:{bamboo:10,panda:2,stone:1},pre:['เกาะป่าไผ่','เกาะแพนด้า','เกาะลมไผ่','เกาะซุ้มไผ่'],d:'ซุ้มประตูไผ่กับแพนด้า'},
  lava:{n:'เกาะภูเขาไฟ',crop:'yam',good:'yamcake',mix:.08,g:['#8d7f86','#82747c'],rim:'#7b6d76',rock:['#5f525e','#473c48'],grow:{lavarock:7,spa:3,tree:3},pre:['เกาะภูเขาไฟ','เกาะหินดำ','เกาะบ่อน้ำร้อน','เกาะควันลอย'],d:'ภูเขาไฟควันลอยกับบ่อน้ำร้อน'}
};
