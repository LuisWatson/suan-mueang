// opens towns saved by an older build in this one and checks that nothing is lost
//   node upgrade.js FILE SAVE.json...
const fs = require('fs'), { boot, run, now } = require('./rig.js');
const [, , file, ...saves] = process.argv;
let fail = 0;
const is = (what, v, more = '') => { if (!v) { fail++; console.log('FAIL', what, more); } };
for (const s of saves) for (const hours of [0, 1, 30]) {
  const o = JSON.parse(fs.readFileSync(s, 'utf8')); o.last = now() - hours * 36e5;
  const d = boot(file, { store: { suanmueang2: JSON.stringify(o) }, name: s }), G = d.G, S = G.S, old = Object.entries(o.tiles);
  is('tiles', S.tiles.size == old.length, S.tiles.size + ' of ' + old.length);
  const odd = old.filter(([i, t]) => { const n = S.tiles.get(+i); return !n || n.k != t.k || (n.f || 0) != (t.f || 0) || (t.r || 0) != (n.r || 0) || (t.w || []).length > (n.w || []).length; });
  is('every building as it was', !odd.length, JSON.stringify(odd.slice(0, 3)));
  is('level', S.tier == o.tier && S.isles.length == o.isles.length && S.sent >= o.sent, [S.tier, o.tier]);
  is('money', S.money >= o.money, [S.money, o.money]);
  is('goods', Object.entries(o.inv).every(([k, n]) => hours || S.inv[k] == n), JSON.stringify([o.inv, S.inv]));
  is('book', Object.keys(o.book).every(k => S.book[k] >= o.book[k])); is('homes hold at least as many', S.pop >= Math.min(o.pop, G.D.cap) - 1 && G.D.cap >= o.pop - 1, [S.pop, o.pop, G.D.cap]);
  const ready = G.D.ready.length, cap = G.D.cap; run(60, d, 100); d.due(); is('no errors', !d.errors.length, d.errors[0]?.stack);
  G.save(); const again = JSON.parse(d.store.suanmueang2); is('saved as the new version', again.v == G.VER && again.v > o.v, again.v);
  console.log(s.split(/[\\/]/).pop(), 'from version', o.v, 'after', hours, 'h:', S.tiles.size, 'tiles, level', S.tier + 1 + ', people', o.pop, 'to', S.pop + '/' + cap + ', ready', ready + ', blocks', new Set(G.BLOCKS.values()).size);
}
console.log(fail ? fail + ' failed' : 'all fine');
process.exit(fail ? 1 : 0);
