// what the new islands add: crops, workers, recipes, orders, moving things about, the book, and 500 levels in a row
const { boot, run, now } = require('./rig.js');
const [, , file, part = ''] = process.argv;
let ok = 0, fail = 0;
const is = (what, v, more = '') => { if (v) ok++; else { fail++; console.log('FAIL', what, more); } };
function rich(seedKinds) { // a town with the hall, a barn and one island of each kind asked for
  const d = boot(file, { name: 'x' }), G = d.G, S = G.S; Object.assign(S, { land: 5, isle: 1, tier: 4, pop: 60, sent: 60, money: 5e6, news: 99 });
  const close = () => { for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close(); };
  G.S.isles.length = 0; G.DO.expand; G.derive();
  const use = (t, k, x, y) => { G.tool = t; if (k) G.pick[t] = k; G.act(x, y, false); G.tool = 'hand'; };
  use('build', 'hall', 5, 8); use('build', 'barn', 6, 8); use('build', 'barn', 7, 8);
  const rise = () => { S.money = Math.max(S.money, 1e12); S.goal && G.D.store && Object.entries(S.goal.want).forEach(([k, n]) => { S.inv[k] = Math.max(S.inv[k] || 0, n); }); const t = S.tier; G.levelUp(); return S.tier == t + 1; };
  G.derive(); G.setGoal(); return { d, G, S, use, rise, close };
}
const start0 = r => { r.G.derive(); r.G.setGoal(); return r; };
const seenErrors = d => { is('no errors', !d.errors.length, d.errors[0]?.stack); };

function islands() {
  const { d, G, S, use, rise, close } = rich();
  // keep choosing kinds we do not have yet
  for (let n = 0; n < 16 && G.OWN.size < 10; n++) { while (G.due() < 1) { is('level up ' + S.tier, rise()); close(); run(4, d, 200); close(); } const c = G.offers(), i = Math.max(0, c.findIndex(q => !G.OWN.has(q.k))); G.settle(i); run(6, d, 200); close(); }
  is('all ten kinds', G.OWN.size == 10, [...G.OWN].join()); console.log('levels used', S.tier + 1, 'islands', S.isles.length);
  const free = (o, f = () => true) => { for (let y = o.y0; y < o.y1; y++) for (let x = o.x0; x < o.x1; x++) if (G.land(x, y) && G.mine(x, y) && !G.at(x, y) && f(x, y)) return [x, y]; };
  for (const kind of G.OWN) {
    const o = G.ISL.find(q => q.type == kind), y = G.TYPE[kind], crop = y.crop;
    const plots = [...S.tiles].filter(([i, t]) => t.k == 'soil' && t.c == crop && G.KX(i) >= o.x0 && G.KX(i) < o.x1 && G.KY(i) >= o.y0 && G.KY(i) < o.y1); is(kind + ' starts with 4 plots', plots.length == 4, plots.length);
    const [px, py] = [G.KX(plots[0][0]), G.KY(plots[0][0])]; let spot = null; for (const [a, b] of [[0, 1], [1, 0], [2, 0], [0, 2], [-1, 0], [0, -1], [2, 1], [1, 2], [-1, 1], [1, -1]]) { const x = px + a, y = py + b; if (G.land(x, y) && G.mine(x, y)) { const t = G.at(x, y); if (!t || t.free) { if (t) use('dig', null, x, y); spot = [x, y]; break; } } }
    is(kind + ' has room for a farmer', !!spot); use('build', 'farmer', ...spot); const h = G.at(...spot); is(kind + ' farmer built', h?.k == 'farmer');
    G.show('job', h); const html = d.doc.byId.body.innerHTML; const names = Object.entries(G.CROPS).filter(([k, c]) => c.isle && html.includes('"crop:' + k + '"')).map(a => a[0]); const R = 6, near = new Set; for (let b = spot[1] - R; b <= spot[1] + R; b++) for (let a = spot[0] - R; a <= spot[0] + R; a++) if (G.mine(a, b)) near.add(G.ISL.find(q => q.solid(a, b))?.type); is(kind + ' farmer offers only crops within reach', names.includes(crop) && names.every(k => near.has(G.CROPS[k].isle)) && names.length == [...near].filter(k => k != 'home').length, names.join()); close();
    h.crop = crop;
    is(kind + ' crop refused at home', (() => { const p = free(G.ISL[0]); const m = S.money; use('plant', crop, ...p); return !G.at(...p) && S.money == m; })());
  }
  const before = { ...S.book }; for (const [, t] of S.tiles) if (t.k == 'soil') t.t = 1; S.keep = true; S.inv = {}; run(400, d, 100);
  for (const kind of G.OWN) { const c = G.TYPE[kind].crop, good = (S.book[c] || 0) > (before[c] || 0); is(kind + ' farmer brought in ' + c, good, S.book[c]);
    if (!good) { const o = G.ISL.find(q => q.type == kind); const me = G.crew.filter(w => w.hx >= o.x0 && w.hx < o.x1 && w.hy >= o.y0 && w.hy < o.y1); for (const w of me) { console.log('  worker', JSON.stringify({ at: [w.x, w.y], home: [w.hx, w.hy], st: w.st, wait: w.wait, job: w.job, load: w.w.c, bad: Object.keys(w.bad).length, crop: w.home.crop }));
      for (let y = o.y0; y < o.y1; y++) { let l = '   '; for (let x = o.x0; x < o.x1; x++) { const t = G.at(x, y); l += x == w.hx && y == w.hy ? 'H' : !G.land(x, y) ? ' ' : !t ? '.' : t.k == 'soil' ? (t.c == c ? (G.ripe(x, y) ? 'R' : 'g') : 's') : t.k == 'road' ? '=' : t.k == 'flower' ? 'f' : 'X'; } console.log(l); } } } }
  const inBarn = [...G.OWN].map(k => G.TYPE[k].crop).filter(c => S.inv[c] > 0); console.log('in the barn from the islands:', inBarn.join(' '));
  // workers really cross a bridge
  let crossed = 0; for (let i = 0; i < 600; i++) { run(.5, d, 100); if (G.crew.some(c => G.bridge(Math.round(c.x), Math.round(c.y)))) crossed++; } is('workers cross bridges', crossed > 0, crossed); console.log('moments with somebody on a bridge', crossed, 'of 600');
  // moving
  const o = G.ISL.find(q => q.type == 'fruit'), a = free(G.ISL[0]), b = free(o); use('build', 'house', ...a); const t = G.at(...a); G.tool = 'move'; G.act(...a, true); G.act(...b, true); is('house moved to an island', G.at(...b) === t && !G.at(...a)); G.act(...b, true); G.act(...a, true); is('and back', G.at(...a) === t && !G.at(...b));
  const soil = [...S.tiles].find(([i, t]) => t.k == 'soil' && t.c == 'mango' && t.t); if (soil) { const s = [G.KX(soil[0]), G.KY(soil[0])]; G.act(...s, true); G.act(...a.map((v, i) => v + (i ? 0 : 1)), true); is('a growing mango plot stays on its island', G.at(...s) === soil[1]); G.carry = null; } G.tool = 'hand';
  // changing form on an island
  t.xp = G.goalOf ? G.goalOf(t) : 1e9; G.act(...a, true); run(4, d, 100); is('house changed form', (t.f || 0) >= 1 || !G.canEvo(t) && t.xp == 0, JSON.stringify(t)); close();
  seenErrors(d);
}
function recipes() {
  const { d, G, S, use, rise, close } = rich();
  S.isles = Object.keys(G.TYPE).filter(k => G.TYPE[k].crop).map((k, i) => ({ k, cx: i < 5 ? -1 - i : i - 4, cy: i < 5 ? 0 : 1, s: i * 77 + 5, n: k })); S.tier = 12; delete S.goal; G.chart(); G.derive(); G.setGoal();
  let x = 5; for (const f of Object.keys(G.FACT)) { use('build', f, x, 7); is(f + ' built', G.at(x, 7)?.k == f); x++; }
  for (let i = 0; i < 6; i++) use('build', 'barn', 5 + i, 5); G.derive(); let made = 0;
  for (const f of Object.keys(G.FACT)) { const t = G.S.tiles.get(G.D.spots[f][0]); for (const r of G.FACT[f]) { S.inv = { ...r[1] }; G.show('fact', t); is('recipe shown ' + r[0], d.doc.byId.body.innerHTML.includes('make:' + r[0])); G.DO.make(r[0]); is('made ' + r[0], t.q?.length == 1 && !Object.keys(S.inv).length, JSON.stringify(S.inv)); run(r[2] + 2, d, 500); G.P = { kind: 'fact', ref: t }; G.DO.collect(); is('collected ' + r[0], S.inv[r[0]] == 1 || !!S.book[r[0]], JSON.stringify(S.inv)); made++; close(); } }
  console.log('recipes', made); const kinds = new Set; for (let i = 0; i < 3000; i++) { const o = G.newOrder(); for (const k in o.want) { kinds.add(k); is('order asks a whole number', Number.isInteger(o.want[k]) && o.want[k] > 0 && o.want[k] <= G.D.store / 2 + 1, k + ' ' + o.want[k]); } is('order pays', o.pay > 0 && Number.isFinite(o.pay)); }
  const isle = Object.entries({ ...G.CROPS, ...G.GOODS }).filter(([, o]) => o.isle).map(a => a[0]); console.log('order kinds', kinds.size, 'of them from islands', isle.filter(k => kinds.has(k)).length, 'of', isle.length); is('island goods are ordered', isle.filter(k => kinds.has(k)).length > 14);
  S.book = Object.fromEntries(isle.map(k => [k, 1])); G.show('book'); is('book has the island page', d.doc.byId.body.innerHTML.includes('ของจากเกาะใหม่')); const m = S.money; G.DO.claim('isle'); is('island page pays 20000', S.money - m == 20000, S.money - m); G.DO.claim('isle'); is('only once', S.money - m == 20000); close(); seenErrors(d);
  // a town without those islands never hears about them
  const e = rich(), g = e.G; const other = new Set; for (let i = 0; i < 2000; i++) for (const k in g.newOrder().want) other.add(k); is('no island goods without islands', ![...other].some(k => ({ ...g.CROPS, ...g.GOODS })[k]?.isle), [...other].join()); seenErrors(e.d);
}
function far() {
  const { d, G, S, rise, close } = rich(); const T0 = Date.now(), at = {}; let last = 0, bad = 0;
  while (S.tier < 499) {
    if (!rise()) { console.log('stopped at', S.tier + 1, JSON.stringify(S.goal), G.D.store); fail++; break; } close(); while (G.due() > 0) G.settle(S.tier % 3); close(); run(.5, d, 500); close(); const g = S.goal; if (!(g && Number.isFinite(g.pay) && g.pay > 0 && Object.values(g.want).every(n => Number.isInteger(n) && n > 0))) bad++;
    if ([10, 50, 100, 200, 300, 400, 500].includes(S.tier + 1)) at[S.tier + 1] = `${G.rank(S.tier)} pay ${g.pay} islands ${S.isles.length} style ${G.styled(Math.floor((S.tier + 1) / 5)).n} hall ${G.hallLook(Math.floor((S.tier + 1) / 10)).n} ${G.hallH(S.tier + 1)}px`;
  }
  is('every goal is a sound number', !bad, bad); for (const k in at) console.log(k, at[k]);
  const xs = S.isles.map(q => Math.max(Math.abs(q.cx), Math.abs(q.cy))); console.log('furthest slot', Math.max(...xs), 'tiles', S.tiles.size); is('stays in range', Math.max(...xs) * 15 < 2000);
  is('no two islands in one place', new Set(S.isles.map(q => q.cx + ',' + q.cy)).size == S.isles.length); is('names differ', new Set(S.isles.map(q => q.n)).size == S.isles.length, S.isles.length - new Set(S.isles.map(q => q.n)).size);
  let t = Date.now(); G.derive(); const a = Date.now() - t; t = Date.now(); G.save(); const b = Date.now() - t; t = Date.now(); G.syncCrew(); console.log('derive', a, 'ms, save', b, 'ms, crew', Date.now() - t, 'ms, size', d.store.suanmueang2.length, 'took', Date.now() - T0, 'ms');
  const again = boot(file, { store: d.store, name: 'again' }); is('opens again', again.G.S.isles.length == S.isles.length && again.G.S.tier == S.tier && again.G.S.tiles.size == S.tiles.size); seenErrors(d); seenErrors(again);
}
function trapped() { // a worker walled in away from home, and one whose door leads nowhere
  const { d, G, S, use, close } = rich(); for (const [i, t] of [...S.tiles]) if (t.k != 'hall' && t.k != 'barn') S.tiles.delete(i); G.chart(); G.derive();
  use('build', 'farmer', 12, 12); for (let x = 5; x < 8; x++) use('plant', 'carrot', x, 14); for (const [, t] of S.tiles) if (t.k == 'soil') t.t = 1; run(2, d, 100);
  const c = G.crew[0]; is('one farmer', G.crew.length == 1); c.path = []; c.st = 'idle'; c.job = null; c.wait = 0; c.x = 17; c.y = 17; for (const [a, b] of [[16, 17], [18, 17], [17, 16], [17, 18]]) use('build', 'well', a, b); G.derive();
  const n = S.book.carrot || 0; run(120, d, 100); is('walled-in farmer gets home and works', (S.book.carrot || 0) > n, S.book.carrot); close();
  c.path = []; c.st = 'idle'; c.job = null; c.wait = 0; c.w.c = {}; c.x = 13; c.y = 12; for (const [a, b] of [[14, 12], [13, 11], [13, 13]]) use('build', 'well', a, b); for (const [, t] of S.tiles) if (t.k == 'soil') t.t = 1; G.derive(); c.bad = {};
  const m = S.book.carrot || 0; run(60, d, 100); is('farmer in a corner goes through the house', (S.book.carrot || 0) > m, S.book.carrot); close();
  for (const [a, b] of [[12, 11], [12, 13], [11, 12]]) if (!G.at(a, b)) use('build', 'well', a, b); G.derive(); run(60, d, 100); is('shut in on every side does no harm', !d.errors.length, d.errors[0]?.stack);
}
const all = { islands, recipes, far, trapped };
for (const k in all) if (!part || k == part) { console.log('--', k); try { all[k](); } catch (e) { fail++; console.log(e.stack); } }
console.log(ok, 'ok', fail, 'FAIL');
