// old saves: make one with the page that is live now, then open it with the new page and compare every tile
const { boot, run, skip } = require('./rig.js');
const [, , file] = process.argv, base = __dirname + '/base.html';
const say = (ok, t) => console.log(ok ? 'ok  ' : 'FAIL', t);
function oldTown(tier) {
  const store = {}, d = boot(base, { store, name: 'old' }), G = d.G, S = G.S;
  Object.assign(S, { land: tier > 3 ? 5 : 2, isle: tier > 2 ? 1 : 0, tier, pop: [6, 15, 40, 80, 200][tier], sent: [0, 4, 15, 40, 77][tier], money: 54321, clock: 240 * 9 + 40 });
  const P = (x, y, t) => { if (G.mine(x, y)) G.put(x, y, t); };
  for (let i = 0; i < 20; i++) { P(i, 10, { k: 'road' }); P(10, i, { k: 'road' }); }
  P(4, 6, { k: 'barn', f: tier > 3 ? 2 : 0, xp: 7 }); P(6, 6, { k: 'farmer', f: 1, crop: 'corn' }); P(7, 6, { k: 'lumber' }); P(8, 6, { k: 'wright' }); P(12, 6, { k: 'fishing' }); P(13, 6, { k: 'fisher' });
  P(5, 7, { k: 'kitchen', r: 2 }); P(6, 7, { k: 'bakery' }); P(7, 7, { k: 'coop', a: Date.now() - 1e6 }); P(9, 12, { k: 'apt', f: 2 }); P(5, 13, { k: 'house', f: 1, r: 1 }); P(12, 12, { k: 'grove', g: Date.now() - 1e6 }); P(4, 8, { k: G.BUILD.gold ? 'gold' : Object.keys(G.BUILD).find(k => G.BUILD[k].book) });
  for (let x = 24; x < 34; x++) for (let y = 5; y < 8; y++) P(x, y, { k: 'soil', c: x % 2 ? 'melon' : 'corn', t: Date.now() - x * 2000 });
  P(28, 12, { k: 'temple' });
  S.inv = { carrot: 12, corn: 4, wood: 6, jam: 3 }; S.claim = { crop: 1, good: 1, fish: 1 };
  G.derive(); G.syncCrew(); run(200, d); const k = [...S.tiles].find(t => t && t.k == 'kitchen'); if (k) k.q = [{ r: 'sauce', end: Date.now() + 50000 }, { r: 'sauce', end: 5 }];
  G.save(); return { store, d };
}
for (const tier of [0, 1, 2, 3, 4]) {
  const { store, d } = oldTown(tier), raw = store.suanmueang1, was = JSON.parse(raw);
  console.log('--- old town at level', tier + 1, was.tiles.length, 'tiles', was.tiles.filter(Boolean).length, 'used', raw.length, 'chars');
  const n = boot(file, { store, name: 'new' }), G = n.G, S = G.S;
  let diff = 0, lost = 0;
  was.tiles.forEach((t, i) => { const x = i % 36, y = i / 36 | 0, u = G.at(x, y); if (!t) { if (u) diff++; return; } if (!u) { lost++; console.log('lost', t); return; } for (const k in t) { if (k == 'born' || k == 'left') continue; const a = JSON.stringify(t[k]), b = JSON.stringify(u[k]); if (a !== b && !(k == 'xp' || k == 'w')) { diff++; if (diff < 5) console.log('differs', k, a, b, t.k); } } });
  say(!lost && !diff, `tiles kept (${lost} lost, ${diff} differ)`);
  say(S.money >= was.money && S.pop >= Math.min(was.pop, S.pop) && S.tier == was.tier && S.sent == was.sent && S.land == was.land && !!S.isle == !!was.isle, `money ${was.money} to ${S.money}, pop ${was.pop} to ${S.pop}, level ${S.tier + 1}`);
  say(JSON.stringify(S.inv) == JSON.stringify(was.inv), 'barn ' + JSON.stringify(S.inv));
  say(JSON.stringify(S.orders.slice(0, was.orders.length)) == JSON.stringify(was.orders.map(o => ({ who: o.who, say: o.say, want: o.want, pay: o.pay }))), 'orders');
  say(JSON.stringify(S.book) == JSON.stringify(was.book), 'book'); say(G.bookDone() == (Object.keys(was.claim).length > 2), 'golden statue ' + G.bookDone());
  say(G.due() == Math.max(0, tier - 1), 'islands to choose ' + G.due()); say(G.nextStep()?.[0] == (tier < 1 ? G.D.ready?.length > 1 ? 'ready' : undefined : tier > 1 ? 'isle' : 'build'), 'next step ' + JSON.stringify(G.nextStep()));
  const wl = [...S.tiles.values()].flatMap(t => t.w || []).length, ow = was.tiles.flatMap(t => t?.w || []).length; say(wl >= ow, `workers ${ow} to ${wl}`);
  run(60, n); say(!n.errors.length, 'runs on'); if (n.errors[0]) console.log(n.errors[0].stack);
  say(store.suanmueang1 === raw, 'old save untouched'); G.save();
  const again = boot(file, { store, name: 'again' }); say(again.G.S.tiles.size == S.tiles.size && again.G.S.money >= S.money, 'opens again from the new save ' + store.suanmueang2.length + ' chars');
  if (was.tiles.length == 720) { // the very first version kept 400 tiles
    const o = { ...was, tiles: Array.from({ length: 400 }, (_, i) => was.tiles[(i / 20 | 0) * 36 + i % 20]) }; delete o.isle; delete o.cut;
    const v = boot(file, { store: { suanmueang1: JSON.stringify(o) }, name: 'v0' }); let bad = 0; o.tiles.forEach((t, i) => { if ((v.G.at(i % 20, i / 20 | 0)?.k || null) !== (t?.k || null)) bad++; }); say(!bad, '400-tile save, wrong tiles ' + bad);
  }
  // junk in a save must not stop the game
  const junk = JSON.parse(raw); junk.tiles[5] = { k: 'nothing' }; junk.tiles[6] = { k: 'soil', c: 'strawberry', t: 'x' }; junk.orders = [{}, null, { who: 99 }]; junk.inv = { zzz: 4, carrot: -3 }; junk.money = null;
  const j = boot(file, { store: { suanmueang1: JSON.stringify(junk) }, name: 'junk' }); run(20, j); say(!j.errors.length && j.G.S.money > 0, 'junk in the save is dropped');
}
