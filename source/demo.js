// writes a ready-made town as a save file, for looking at things in a browser:
//   node demo.js ../next.html ../demo.json [level] [islands]
// then in the page: localStorage.suanmueang2 = await (await fetch('/demo.json')).text(); location.reload()
const { boot, run, now } = require('./rig.js'), fs = require('fs');
const [, , file, out, level = '3', islands = '1'] = process.argv;
const d = boot(file, { name: 'demo' }), G = d.G, S = G.S, tier = +level - 1;
Object.assign(S, { land: tier > 1 ? 5 : 1, isle: +(tier > 1), tier, pop: [6, 20, 97, 130, 230][Math.min(4, tier)], sent: [0, 5, 20, 40, 77][Math.min(4, tier)], money: 1e6, news: 9, clock: 240 * 6 + 60, seed: 4242, claim: { crop: 1, good: 1, fish: 1 } });
S.tiles.clear(); G.chart(); G.derive();
const B = (k, x, y, more) => { if (!G.BUILD[k] && !G.DECOR[k] && k != 'road') return; if (!G.land(x, y) || !G.mine(x, y)) return; G.put(x, y, { k, r: 0, ...more }); };
for (let i = 0; i < 20; i++) { B('road', i, 10); B('road', 10, i); if (i > 1 && i < 19) { B('road', i, 4); B('road', i, 15); } }
const rows = [
  [9, 9, 'hall'], [8, 9, 'house', { f: 1, xp: 190 }], [7, 9, 'house', { xp: 60 }], [6, 9, 'house', { xp: 60 }], [5, 9, 'big', { f: 2, l: 7 }], [4, 9, 'big', { f: 2, b: 1, l: 3 }], [11, 9, 'house', { f: 2, l: 2 }], [12, 9, 'house', { f: 2, b: 1 }], [13, 9, 'row', { f: 1, xp: 470 }], [14, 9, 'cafe', { f: 2, b: 1 }], [15, 9, 'school', { f: 1 }], [16, 9, 'shop', { f: 2 }], [17, 9, 'mill', { f: 2, b: 1, l: 12 }],
  [8, 11, 'barn', { f: 1 }], [7, 11, 'barn', { f: 2, b: 1 }], [6, 11, 'kitchen', { f: 2 }], [5, 11, 'roaster', { f: 1 }], [4, 11, 'bakery', { f: 2, b: 1 }], [11, 11, 'farmer', { f: 1, xp: 200 }], [12, 11, 'wright', { f: 2, b: 1, l: 5 }], [13, 11, 'stall', { f: 2, b: 1 }], [14, 11, 'stall', { f: 1 }], [15, 11, 'trader'], [3, 11, 'cook'], [17, 11, 'chief', { f: 2 }],
  [9, 5, 'farmer'], [8, 5, 'well', { f: 2, b: 1 }], [11, 5, 'lumber'], [12, 5, 'herder', { xp: 20 }], [13, 5, 'coop', { f: 2 }], [14, 5, 'cow', { f: 2, b: 1 }], [16, 5, 'fisher'], [17, 5, 'fishing', { f: 2, b: 1 }], [11, 3, 'fountain', { f: 2 }], [12, 3, 'temple', { f: 1 }], [14, 3, 'big'], [15, 3, 'big'], [6, 3, 'house'], [7, 3, 'house'],
  [6, 16, 'house'], [7, 16, 'house'], [6, 17, 'house'], [7, 17, 'house'], [12, 16, 'bench'], [13, 16, 'flower'], [14, 16, 'tree'], [15, 16, 'flower'], [9, 14, 'lamp'], [11, 14, 'lamp'], [9, 6, 'flower'], [12, 14, 'tree'],
  ...[[11, 17, 'apt', { f: 2, l: 4 }], [2, 16, 'row', { f: 1, xp: 300 }], [16, 17, 'house', { f: 2 }], [4, 6, 'big', { f: 2, b: 1 }]].flatMap(([x, y, k, more]) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [x + a, y + b, k, more]))
];
for (const r of rows) B(r[2], r[0], r[1], r[3]);
const crops = ['carrot', 'bung', 'tomato', 'corn', 'chili', 'pumpkin', 'melon', 'cabb', 'berry', 'rad'].filter(c => G.CROPS[c]);
let n = 0; for (let y = 5; y < 9; y++) for (let x = 2; x < 8; x++) if (!G.at(x, y)) G.put(x, y, { k: 'soil', c: crops[(n++ >> 2) % crops.length], t: n % 5 ? now() - (n * 7 % 90) * 1000 : 0 });
for (let y = 12; y < 15; y++) for (let x = 2; x < 9; x++) if (!G.at(x, y)) G.put(x, y, { k: 'soil', c: crops[(n++ >> 2) % crops.length], t: now() - (n * 11 % 200) * 1000 });
S.inv = { carrot: 14, corn: 9, tomato: 12, wood: 12, egg: 6, milk: 4, jam: 3 }; for (const k in S.inv) S.book[k] = 1;
G.derive(); for (let i = 0; i < +islands && G.due() > 0; i++) G.settle(i % 3);
G.setGoal(); G.fillOrders(); G.syncCrew(); for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close();
run(30, d); S.last = Date.now();
const t = JSON.parse(JSON.stringify(G.pack())), shift = Date.now() - now(); // the rig's clock is not today's
for (const i in t.tiles) for (const k of ['t', 'a', 'g']) if (t.tiles[i][k]) t.tiles[i][k] += shift;
t.last = Date.now() + 36e5; fs.writeFileSync(out, JSON.stringify(t)); console.log('town written', Object.keys(t.tiles).length, 'tiles', d.errors.length, 'errors');
