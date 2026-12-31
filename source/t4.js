// plays on from an old finished town with real actions, and reports how long every level takes
const { boot, run, now } = require('./rig.js');
const [, , file, to = '30', style = 'busy'] = process.argv;
const store = {}, d0 = boot(__dirname + '/base.html', { store, name: 'old' }); {
  const G = d0.G, S = G.S; Object.assign(S, { land: 5, isle: 1, tier: 4, pop: 200, sent: 60, money: 20000, clock: 240 * 12 + 10, keep: true });
  for (let i = 0; i < S.tiles.length; i++) S.tiles[i] = null;
  for (let i = 0; i < 20; i++) { G.put(i, 10, { k: 'road' }); G.put(10, i, { k: 'road' }); }
  const row = (k, n, y, x0) => { for (let i = 0; i < n; i++) G.put(x0 + i, y, { k, f: G.EVO[k] ? 2 : undefined }); };
  row('apt', 5, 9, 1); row('shop', 4, 9, 11); G.put(15, 9, { k: 'shop' }); G.put(16, 9, { k: 'clock' }); G.put(17, 9, { k: 'temple' }); G.put(18, 9, { k: 'school' });
  row('mill', 3, 11, 1); row('cafe', 3, 11, 5); G.put(8, 11, { k: 'fountain' }); row('house', 6, 11, 12); G.put(9, 8, { k: 'kitchen' }); G.put(11, 8, { k: 'bakery' }); G.put(12, 8, { k: 'roaster' }); G.put(13, 8, { k: 'coop' }); G.put(14, 8, { k: 'cow' }); G.put(15, 8, { k: 'herder', f: 2 });
  for (const [ox, oy] of [[1, 1], [1, 13]]) { G.put(ox + 3, oy < 9 ? 7 : 19, { k: 'barn', f: 2 }); for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) { if (G.at(ox + x, oy + y)) continue; G.put(ox + x, oy + y, x == 3 && y == 1 ? { k: 'farmer', f: 1, crop: 'melon' } : x == 1 && y == 1 || x == 5 && y == 4 ? { k: 'well' } : { k: 'soil', c: 'melon', t: 0 }); } }
  G.derive(); G.save();
}
const d = boot(file, { store, name: 'new' }), G = d.G, S = G.S;
const { DO } = G, fmt = n => Math.round(n).toLocaleString('en-US');
const use = (t, k, x, y) => { G.tool = t; if (k) G.pick[t] = k; G.act(x, y, false); G.tool = 'hand'; };
// put the hall down in the first free place
(() => { for (const [x, y] of [[9, 7], [8, 8], [7, 8]]) if (G.fits(x, y)) { use('build', 'hall', x, y); return; } })();
console.log('hall', G.hallAt() != null, 'due', G.due(), 'pop', S.pop, 'money', fmt(S.money));
function buildUp(o) { // farm the whole island: a farmer house, a barn and wells
  const crop = G.TYPE[o.type].crop, cx = o.x0 + 7, cy = o.y0 + 7, C = [];
  for (let y = o.y0; y < o.y1; y++) for (let x = o.x0; x < o.x1; x++) { const t = G.at(x, y); if (G.land(x, y) && G.mine(x, y) && (!t || t.free)) C.push([x, y, t]); }
  const near = C.sort((a, b) => Math.abs(a[0] - cx) + Math.abs(a[1] - cy) - Math.abs(b[0] - cx) - Math.abs(b[1] - cy)), jobs = ['farmer', 'barn', 'well', 'farmer', 'house', 'house', 'apt', ...(S.isles.length < 6 && G.BUILD.stall ? ['stall', 'trader'] : []), ...(S.isles.length < 5 && G.BUILD.cook ? ['kitchen', 'cook'] : []), ...(G.BUILD.chief && !G.D.own.has('chief') ? ['chief'] : [])];
  for (const [, , t] of [...C, ...[...S.tiles].filter(([i]) => G.GROUND.get(i) === o).map(([i, t]) => [0, 0, t])]) { const n = jobs.indexOf(t?.k); if (n >= 0) jobs.splice(n, 1); }
  for (const [x, y, t] of near.slice(0, 40)) {
    if (t) use('dig', null, x, y);
    const j = jobs[0]; if (j) { if (S.money > G.cost(j) * 1.2) { use('build', j, x, y); if (G.at(x, y)?.k == j) { if (j == 'farmer') G.at(x, y).crop = crop; jobs.shift(); } } }
    else if (S.money > G.CROPS[crop].cost * 3) use('plant', crop, x, y);
  }
  return jobs.length;
}
let grown = 0, boats = 0, full = 0, stalls = 0, soldDay = -1, t0 = now(), last = S.tier, waitGoods = 0, log = [], stuck = 0, lastE = 0;
const slow = style == 'lazy' ? 60 : 10;
for (let step = 0; S.tier < +to - 1 && step < 60 * 60 * 40 / slow; step++) {
  run(slow, d, 200); for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close();
  if (G.due() > 0) { G.settle(0); run(5, d, 200); }
  if (step % 6 == 0) { const l = G.readyNow?.() || []; if (l.length) { grown += l.length; G.evolveAll(l, step % 12 ? 1 : 0); run(8, d, 200); } } // forms, a different line each time
  const o = G.ISL.at(-1); if (o.rec && !o.rec.built && S.money > 3000) { if (!buildUp(o)) o.rec.built = 1; }
  if (G.headed?.() && step % 30 == 0) (G.D.spots.farmer || []).forEach((i, n) => { if (n % 2) S.tiles.get(i).crop = null; }); // every other farmer does what the headman says
  // what a player does in between: orders, factories, selling what is left over
  for (let i = 0; i < S.orders.length; i++) if (G.has(S.orders[i].want)) DO.send(i);
  if (G.docked?.() && Object.keys(S.boat.want).some(k => G.boatNeed(k) && S.inv[k])) { const m = S.money, was = S.boat; G.DO.loadall(); boats += S.money - m; if (was.off) full++; }
  if (S.sold && S.sold.d != soldDay) { stalls += S.sold.y; soldDay = S.sold.d; }
  const wantNow = { ...(S.goal?.want || {}) };
  for (const [i, t] of S.tiles) if (G.FACT[t.k]) {
    G.P = { kind: 'fact', ref: t }; if (t.q?.some(b => b.end <= now())) DO.collect();
    for (const k in wantNow) if (G.GOODS[k] && (S.inv[k] || 0) + (t.q || []).filter(b => b.r == k).length < wantNow[k] && G.FACT[t.k].some(r => r[0] == k)) DO.make(k);
    if (!(t.q || []).length) { const r = G.FACT[t.k].filter(r => G.has(r[1])).sort((a, b) => G.price(b[0]) - G.price(a[0]))[0]; if (r) DO.make(r[0]); }
    G.P = null;
  }
  for (const k of Object.keys(S.inv)) { const keep = (wantNow[k] || 0) + (G.D.own.has('trader') ? 30 : 4); if (k != 'wood' && S.inv[k] > keep + 10) { const n = S.inv[k] - keep; G.take({ [k]: n }); G.earn(G.price(k) * n); } }
  if (G.held() > G.D.store * .9) { const k = Object.keys(S.inv).filter(k => !wantNow[k]).sort((a, b) => S.inv[b] - S.inv[a])[0]; if (k) DO.sell(k); }
  if (process.env.LOG && step % 60 == 0) console.log("min", (now() - t0) / 60000 | 0, "money", fmt(S.money), "pay", fmt(S.goal?.pay || 0), JSON.stringify(S.goal?.want), "have", JSON.stringify(Object.fromEntries(Object.keys(S.goal?.want || {}).map(k => [k, S.inv[k] || 0]))), "pop", S.pop, "isle", JSON.stringify(G.ISL.at(-1).rec), "barn", G.held() + "/" + G.D.store, G.headed?.() ? "lacks " + JSON.stringify(G.shortage().lack) + " fields " + JSON.stringify(G.shortage().field) + " farmers " + G.crew.filter(c => c.home.k == "farmer").map(c => (c.home.crop || "any") + G.levelOf(c.w)).join(" ") : "no headman");
  if (S.goal && S.money >= S.goal.pay && !G.canRise()) { if (++waitGoods * slow > 300) { DO.reask(); waitGoods = 0; stuck++; } }
  if (G.canRise()) {
    const pay = S.goal.pay, want = JSON.stringify(S.goal.want), min = (now() - t0) / 60000, rate = S.lvl.s > 0 ? S.lvl.e / (S.lvl.s / 60) : 0; G.levelUp(); waitGoods = 0;
    if (S.tier == last) { console.log('level did not change'); break; } last = S.tier; t0 = now();
    log.push(min); const err = d.errors.length;
    if (S.tier < 14 || S.tier % 5 == 4) console.log(`level ${S.tier + 1} ${G.rank(S.tier)} after ${min.toFixed(1)} min, paid ${fmt(pay)}, earning ${fmt(rate)}/min, goods ${want}, pop ${S.pop}/${G.D.cap}, happy ${G.D.happy}, islands ${S.isles.length}, workers ${G.crew.length}, next ${fmt(S.goal.pay)}${err ? ' ERRORS ' + err : ''}`);
  }
}
console.log('reached level', S.tier + 1, 'minutes a level: min', Math.min(...log).toFixed(1), 'mean', (log.reduce((a, b) => a + b, 0) / log.length).toFixed(1), 'max', Math.max(...log).toFixed(1), 'rerolls', stuck, 'boats paid', fmt(boats), 'full', full, 'stalls sold for', fmt(stalls));
if (d.errors.length) console.log(d.errors.length, d.errors[0].stack);
G.save(); console.log('save', fmt(store.suanmueang2.length), 'chars for', S.isles.length, 'islands and', S.tiles.size, 'tiles');
console.log('changed form', grown, 'stars', [...S.tiles.values()].reduce((n, t) => n + (t.l || 0), 0), 'blocks', new Set(G.BLOCKS?.values()).size);
if (S.did) console.log('headman today', JSON.stringify(S.did), 'cooks', G.crew.filter(c => c.home.k == 'cook').map(c => G.levelOf(c.w)).join(' '), 'stalls today', JSON.stringify(S.sold));
console.log('islands', S.isles.map(q => q.n + '@' + q.cx + ',' + q.cy).join(' '));
