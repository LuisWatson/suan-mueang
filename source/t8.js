// the town that runs itself: cooks and the headman
//   node t8.js FILE [case]     cases: save cook choice plan errands alone panels
const { boot, run, now, skip } = require('./rig.js');
const [, , file, part = ''] = process.argv;
let ok = 0, fail = 0;
const is = (what, v, more = '') => { if (v) ok++; else { fail++; console.log('FAIL', what, more); } };
const flat = v => v && typeof v == 'object' ? Array.isArray(v) ? v.map(flat) : Object.fromEntries(Object.keys(v).sort().map(k => [k, flat(v[k])])) : v;
const same = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b));
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const live = (d, sec, f) => { for (let i = 0; i < sec * 2; i++) { run(.5, d); d.due(); if (f?.() === false) return false; } return true; };
function town(tier = 2, more = {}) { // a road, homes and a barn, nothing growing
  const store = {}, d = boot(file, { name: 'v', store }), G = d.G, S = G.S;
  Object.assign(S, { land: 5, isle: 0, tier, pop: 60, sent: tier > 1 ? 20 : 0, money: 1e5, news: 99, clock: 240 * 6 + 60, seed: 77, claim: { crop: 1, good: 1, fish: 1 }, ...more });
  S.tiles.clear(); G.chart(); G.derive();
  for (let i = 0; i < 20; i++) { G.put(i, 10, { k: 'road' }); G.put(10, i, { k: 'road' }); }
  for (let i = 0; i < 9; i++) G.put(i, 9, { k: 'house', f: 2 }); G.put(11, 9, { k: 'barn', f: 2 }); S.boat = { n: 0, at: 1e9 };
  G.derive(); const close = () => { for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close(); };
  close(); run(2, d); S.orders = []; S.goal = undefined; S.tax = -1e9; close();
  return { store, d, G, S, close };
}
const noErrors = d => is('no errors', !d.errors.length, d.errors[0]?.stack);
const order = (want, pay = 100) => ({ who: 0, say: 0, want, pay });
const waiting = 1e9; // an order nobody can fill keeps the list from being topped up with others
const html = d => d.doc.byId.body.innerHTML;

const cases = {
  save() {
    const { d, G, S, store } = town();
    G.put(12, 9, { k: 'cook', f: 1, xp: 5, mk: 'pickle' }); G.put(13, 9, { k: 'chief', f: 2 }); G.put(12, 11, { k: 'kitchen', q: [{ r: 'stir', end: now() + 9000 }] }); G.derive(); G.syncCrew();
    G.at(12, 9).w[0].c = { carrot: 6 }; S.plan = { 0: 'cash' }; S.duty = { boat: false }; S.did = { d: 6, n: 3, m: 900 }; S.isle = 1; G.chart(); S.plan[1] = 'corn'; G.save();
    const raw = JSON.parse(store.suanmueang2); is('version', raw.v === G.VER && raw.v >= 4, raw.v);
    const n = boot(file, { store, name: 'again' }), Q = n.G.S;
    is('cook', same(n.G.at(12, 9), raw.tiles[G.K(12, 9)]) && n.G.at(12, 9).mk == 'pickle' && n.G.at(12, 9).w.length == 2, JSON.stringify(n.G.at(12, 9))); is('headman', n.G.at(13, 9).w.length == 3 && n.G.at(13, 9).f == 2);
    is('plan', same(Q.plan, { 0: 'cash', 1: 'corn' }), JSON.stringify(Q.plan)); is('duty', same(Q.duty, { boat: false })); is('did', same(Q.did, { d: 6, n: 3, m: 900 }));
    const before = 6 + (Q.inv.carrot || 0); run(30, n); is('what a cook was carrying is not lost', (Q.inv.carrot || 0) + 3 * n.G.at(12, 11).q.filter(b => b.r == 'pickle').length + 3 * (Q.inv.pickle || 0) + (n.G.at(12, 9).w.reduce((a, w) => a + (w.c.carrot || 0) + 3 * (w.c.pickle || 0), 0)) == before, JSON.stringify([Q.inv, n.G.at(12, 11).q, n.G.at(12, 9).w])); noErrors(n);
    raw.plan = { 0: 'nonsense', 1: 'constructor', 9: 'corn', x: 'cash', '-1': 'cash' }; raw.duty = 'yes'; raw.did = 4; raw.tiles[G.K(12, 9)].mk = 'zzz'; raw.tiles[G.K(11, 9)].mk = 'jam';
    const j = boot(file, { store: { suanmueang2: JSON.stringify(raw) }, name: 'junk' }); is('rubbish is dropped', same(j.G.S.plan, {}) && same(j.G.S.duty, {}) && !j.G.S.did && !j.G.at(12, 9).mk && !j.G.at(11, 9).mk, JSON.stringify([j.G.S.plan, j.G.S.duty, j.G.S.did])); run(20, j); noErrors(j);
    // the version before
    const o = JSON.parse(store.suanmueang2); o.v = 3; for (const k of ['plan', 'duty', 'did']) delete o[k]; for (const i in o.tiles) if (['cook', 'chief'].includes(o.tiles[i].k)) delete o.tiles[i];
    const p = boot(file, { store: { suanmueang2: JSON.stringify(o) }, name: 'v3' }); is('a town of version 3 opens whole', p.G.S.tiles.size == Object.keys(o.tiles).length && same(p.G.S.inv, o.inv) && same(p.G.S.plan, {})); run(30, p); noErrors(p);
  },
  cook() {
    const { d, G, S, close } = town(), h = { k: 'cook' }, q = { k: 'kitchen' }; G.put(13, 11, h); G.put(12, 12, q); G.derive(); G.syncCrew();
    is('one cook', h.w.length == 1 && G.crew.length == 1); S.inv = { carrot: 7, bung: 20, tomato: 3 }; S.orders = [order({ pickle: 2, carrot: 1 })];
    const never = order({ mango: 1 }); // keeps the orders list at two without anything the town could make
    const hold = () => { close(); S.orders = [order({ pickle: 2, carrot: 1 }), never, never, never]; };
    let first = null, lowest = 99, seen = new Set; live(d, 100, () => { hold(); for (const b of q.q || []) { first ??= b.r; seen.add(b.r); } lowest = Math.min(lowest, S.inv.carrot || 0); });
    is('starts with what is ordered', first == 'pickle', first); is('both pickles are made', S.inv.pickle >= 2, JSON.stringify(S.inv)); is('leaves the carrot somebody ordered', lowest >= 1, lowest); is('then makes something else', seen.has('stir'), [...seen]);
    is('learns', h.w[0].xp > 2 && h.xp > 2, JSON.stringify(h)); is('counts in the book', S.book.pickle >= 2); noErrors(d);
    // nothing is made out of nothing: count every ingredient
    { const f = town(), a = { k: 'cook', f: 2 }, k = { k: 'kitchen' }, b = { k: 'bakery' }; f.G.put(13, 11, a); f.G.put(12, 12, k); f.G.put(14, 12, b); f.G.derive(); f.G.syncCrew(); is('three cooks', a.w.length == 3); for (const w of a.w) w.xp = 300;
      f.S.inv = { carrot: 30, tomato: 21, bung: 24, berry: 12 }; const start = { ...f.S.inv }, need = {}; for (const x of ['kitchen', 'bakery']) for (const r of f.G.FACT[x]) need[r[0]] = r[1];
      const count = () => { const c = {}, put = (k, n) => { if (need[k]) for (const i in need[k]) c[i] = (c[i] || 0) + need[k][i] * n; else c[k] = (c[k] || 0) + n; }; for (const x in f.S.inv) put(x, f.S.inv[x]); for (const t of [k, b]) for (const e of t.q || []) put(e.r, 1); for (const w of a.w) for (const x in w.c) put(x, w.c[x]); return c; };
      let bad = '', most = 0, full = 0; live(f.d, 420, () => { f.close(); f.S.orders = [never, never, never, never]; const c = count(); for (const i in start) if (c[i] != start[i]) bad ||= JSON.stringify([i, start[i], c]); most = Math.max(most, k.q?.length || 0, b.q?.length || 0); full = Math.max(full, ...a.w.map(w => sum(w.c))); });
      is('nothing appears or is lost', !bad, bad); is('most of it is cooked', sum(Object.fromEntries(Object.entries(f.S.inv).filter(([k]) => need[k]))) > 12, JSON.stringify(f.S.inv)); is('leaves room in the queue for the player', most <= 4 && most > 1, most); is('a good cook takes several portions at once', full > 6, full); noErrors(f.d);
      console.log('three good cooks, seven minutes:', JSON.stringify(f.S.inv)); }
    // the kitchen fills up or disappears while she is on the way
    { const f = town(), a = { k: 'cook' }, k = { k: 'kitchen' }; f.G.put(18, 11, a); f.G.put(17, 14, k); f.G.derive(); f.G.syncCrew(); f.S.inv = { carrot: 9 }; f.S.orders = [never, never, never, never];
      is('she fetches', !live(f.d, 60, () => { f.close(); return !sum(a.w[0].c); })); k.q = Array.from({ length: 6 }, () => ({ r: 'stir', end: now() + 1e7 })); live(f.d, 60, f.close); is('a full kitchen: brought back', f.S.inv.carrot == 9 && k.q.length == 6 && !sum(a.w[0].c), JSON.stringify([f.S.inv, a.w[0].c]));
      k.q = []; is('again', !live(f.d, 60, () => { f.close(); return !sum(a.w[0].c); })); f.G.put(17, 14, null); f.G.derive(); live(f.d, 60, f.close); is('no kitchen: brought back', f.S.inv.carrot == 9 && !sum(a.w[0].c), JSON.stringify([f.S.inv, a.w[0].c]));
      f.G.put(17, 14, k); f.G.derive(); is('and again', !live(f.d, 60, () => { f.close(); return !sum(a.w[0].c); })); f.G.tool = 'dig'; f.G.act(18, 11, true); f.G.tool = 'hand'; is('the house goes: her load is in the barn', f.S.inv.carrot == 9 && !f.G.at(18, 11), JSON.stringify(f.S.inv)); noErrors(f.d); }
    // without a barn, without a kitchen, and shut in
    { const f = town(); f.G.put(11, 9, null); f.G.put(13, 11, { k: 'cook' }); f.G.put(12, 12, { k: 'kitchen' }); f.G.derive(); run(30, f.d); f.G.show('job', f.G.at(13, 11)); is('says a barn is missing', html(f.d).includes('ยุ้งฉาง')); f.close(); f.G.put(11, 9, { k: 'barn' }); f.G.put(12, 12, null); f.G.derive(); run(30, f.d); f.G.show('job', f.G.at(13, 11)); is('says a kitchen is missing', html(f.d).includes('ยังไม่มีครัว')); f.close(); noErrors(f.d); }
    // while the town was closed
    { const f = town(); f.G.put(13, 11, { k: 'cook' }); f.G.put(12, 12, { k: 'kitchen' }); f.G.derive(); f.G.syncCrew(); f.S.inv = { carrot: 40 }; f.S.orders = [order({ carrot: 10 }), never, never, never]; f.G.away(1200); is('cooked while away', f.S.inv.pickle > 3 && f.S.inv.carrot >= 10 && (f.S.inv.carrot - 40) / -3 == f.S.inv.pickle, JSON.stringify(f.S.inv)); noErrors(f.d); }
    // a trader leaves more ingredients in the barn once there are cooks
    { const f = town(); f.G.put(12, 12, { k: 'kitchen' }); f.G.put(14, 9, { k: 'stall' }); f.G.derive(); f.S.inv = { carrot: 30 }; const a = f.G.forSale().carrot; f.G.put(13, 11, { k: 'cook' }); f.G.derive(); is('ingredients are kept for the cooks', f.G.forSale().carrot == a - 4, a + ' ' + f.G.forSale().carrot); }
  },
  choice() { // one house makes only what it is told
    const { d, G, S, close } = town(), h = { k: 'cook', f: 1, mk: 'stir' }, q = { k: 'kitchen' }; G.put(13, 11, h); G.put(12, 12, q); G.derive(); G.syncCrew(); const never = order({ mango: 1 });
    S.inv = { carrot: 12, bung: 12, tomato: 9 }; const made = new Set; live(d, 120, () => { close(); S.orders = [order({ pickle: 1 }), never, never, never]; for (const b of q.q || []) made.add(b.r); }); is('only that', same([...made], ['stir']), [...made]); is('all of it', S.inv.stir == 3, JSON.stringify(S.inv));
    G.show('job', h); is('choices on the panel', html(d).includes('dish:stir') && html(d).includes('dish:pickle') && html(d).includes('dish:"')); is('not what cannot be made', !html(d).includes('dish:jam') && !html(d).includes('dish:sticky'), html(d).match(/dish:\w+/g)); G.DO.dish(''); is('back to what is needed', h.mk === null); close(); live(d, 40, () => { close(); S.orders = [order({ pickle: 1 }), never, never, never]; for (const b of q.q || []) made.add(b.r); }); is('makes the pickles now', made.has('pickle'), [...made]); noErrors(d);
  },
  plan() { // what the farmers sow
    const { d, G, S, close } = town(), far = { k: 'farmer', f: 2 }; S.isle = 1; G.chart(); G.put(5, 14, far); G.put(30, 9, { k: 'farmer', f: 2, crop: 'carrot' }); G.put(31, 10, { k: 'farmer', f: 2 }); G.derive();
    const soil = (x0, y0, n, c) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!G.at(x0 + x, y0 + y)) G.put(x0 + x, y0 + y, { k: 'soil', c, t: 0 }); }, grown = (x0, y0, n) => { const r = {}; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = G.at(x0 + x, y0 + y); if (t?.k == 'soil' && t.t) r[t.c] = (r[t.c] || 0) + 1; } return r; };
    soil(2, 12, 6, 'bung'); G.derive(); G.syncCrew(); const never = order({ mango: 1 }), quiet = () => { close(); S.orders = [never, never, never, never]; };
    live(d, 60, quiet); is('without a headman the same again', Object.keys(grown(2, 12, 6)).join() == 'bung', JSON.stringify(grown(2, 12, 6)));
    G.put(12, 11, { k: 'chief' }); G.derive(); G.syncCrew(); is('no headman, no plan before', G.headed()); soil(2, 12, 6, 'bung'); for (const [i, t] of S.tiles) if (t.k == 'soil') G.put(G.KX(i), G.KY(i), { k: 'soil', c: 'bung', t: 0 }); G.derive();
    const wants = () => { close(); S.orders = [order({ corn: 9, tomato: 4 }), never, never, never]; }; S.inv = { tomato: 4 }; wants(); let first = []; live(d, 40, () => { wants(); const g = grown(2, 12, 6); if (sum(g) >= 6 && !first.length) first = Object.keys(g); }); is('sows what is ordered first', first.join() == 'corn', first.join()); const g1 = grown(2, 12, 6); is('and not much more than that', g1.corn >= 9 && g1.corn < 20 && Object.keys(g1).length > 1, JSON.stringify(g1));
    // earning: what brings most for its time, mixed
    S.plan = { 0: 'cash' }; for (const [i, t] of S.tiles) if (t.k == 'soil') G.put(G.KX(i), G.KY(i), { k: 'soil', c: 'bung', t: 0 }); G.derive(); live(d, 60, quiet); const g2 = grown(2, 12, 6), rate = k => (G.price(k) - G.CROPS[k].cost) / (G.CROPS[k].s + 25), worst = Math.min(...Object.keys(g2).map(rate)); console.log('sown for money', JSON.stringify(g2)); is('nothing cheap', !g2.bung && !g2.carrot && !g2.tomato, JSON.stringify(g2) + worst); is('several kinds', Object.keys(g2).length > 1);
    // one crop for the whole island, unless a house has its own
    S.plan = { 0: 'tomato', 1: 'corn' }; soil(27, 6, 4, 'bung'); for (const [i, t] of S.tiles) if (t.k == 'soil') G.put(G.KX(i), G.KY(i), { k: 'soil', c: 'bung', t: 0 }); G.derive(); G.syncCrew(); live(d, 40, quiet); is('tomatoes at home', Object.keys(grown(2, 12, 6)).join() == 'tomato', JSON.stringify(grown(2, 12, 6))); const e = grown(27, 6, 4); is('on the other island its plan, and the house with its own crop', e.corn > 0 && e.carrot > 0 && !e.tomato && Object.keys(e).length == 2, JSON.stringify(e));
    S.plan = { 0: 'same' }; for (const [i, t] of S.tiles) if (t.k == 'soil') G.put(G.KX(i), G.KY(i), { k: 'soil', c: 'carrot', t: 0 }); G.derive(); live(d, 40, quiet); is('the same again when told so', Object.keys(grown(2, 12, 6)).join() == 'carrot', JSON.stringify(grown(2, 12, 6)));
    // a crop out of season, or too dear, falls back
    S.plan = { 0: 'aspar' }; is('never out of season', G.sowFor(far, 'carrot', 3, 13) == 'carrot', G.sowFor(far, 'carrot', 3, 13)); S.plan = {}; S.money = 0; is('broke: the free one', G.sowFor(far, 'carrot', 3, 13) == 'bung', G.sowFor(far, 'carrot', 3, 13)); S.money = 1e5; noErrors(d);
    // the crop of an island is grown there when it is wanted, never elsewhere
    const f = town(4); f.S.isles = []; f.S.offer = undefined; f.S.tier = 3; f.G.chart(); f.G.derive(); f.close(); const o = f.G.offers(); f.G.settle(0); f.S.tier = 2; run(8, f.d); f.d.due(); f.close(); const isle = f.S.isles[0], crop = f.G.TYPE[isle.k].crop, at = f.G.ISL[2]; f.G.put(12, 11, { k: 'chief' }); f.G.derive(); f.S.orders = [order({ [crop]: 5 }), never, never, never]; f.G.lacks; skip(2);
    const spot = (() => { for (let y = at.y0; y < at.y1; y++) for (let x = at.x0; x < at.x1; x++) if (f.G.land(x, y)) return [x, y]; })(); is('wanted on its own island', f.G.sowFor({ k: 'farmer' }, 'carrot', ...spot) == crop, isle.k + ' ' + f.G.sowFor({ k: 'farmer' }, 'carrot', ...spot)); is('not at home', f.G.sowFor({ k: 'farmer' }, 'carrot', 3, 13) != crop); noErrors(f.d);
  },
  errands() {
    const { d, G, S, close } = town(), h = { k: 'chief' }; G.put(13, 11, h); G.put(12, 12, { k: 'farmer' }); G.derive(); G.syncCrew(); const never = order({ mango: 1 }, 1);
    S.inv = { carrot: 10, corn: 4 }; S.orders = [never, order({ carrot: 4 }, 500), never, never]; const m = S.money, sent = S.sent; live(d, 60, () => { close(); return S.sent == sent; }); is('sends a full order', S.sent == sent + 1 && S.money >= m + 500 && S.inv.carrot == 6, JSON.stringify([S.sent - sent, S.money - m, S.inv])); is('says so later', S.did.n == 1 && S.did.m == 500, JSON.stringify(S.did)); is('others stay', S.orders.filter(o => o.pay == 1).length == 3);
    S.goal = { lv: 2, pay: 1e9, want: { corn: 4 } }; S.orders = [never, never, never, order({ corn: 2 }, 70)]; const s1 = S.sent; live(d, 60, () => { close(); if (!S.orders.some(o => o.pay == 70)) S.orders[3] = order({ corn: 2 }, 70); S.goal = { lv: 2, pay: 1e9, want: { corn: 4 } }; }); is('never gives away what the town hall needs', S.inv.corn == 4 && S.sent == s1, JSON.stringify([S.inv, S.sent - s1])); S.goal = undefined;
    G.show('orders'); S.orders = [never, never, never, order({ corn: 2 }, 70)]; live(d, 30); is('not while the list is open', S.inv.corn == 4); close(); live(d, 40, () => { close(); return S.inv.corn == 4; }); is('but right after', S.inv.corn == 2);
    G.DO.duty('send'); is('switched off', S.duty.send === false); S.orders = [never, never, never, order({ corn: 2 }, 70)]; live(d, 40, close); is('then left to the player', S.inv.corn == 2); G.DO.duty('send'); is('on again', !('send' in S.duty));
    // training
    const w = G.at(12, 12).w[0], xp = w.xp; S.orders = [never, never, never, never]; live(d, 100, close); is('people he visits learn faster', w.xp > xp, w.xp); is('so does he', h.w[0].xp > 2, JSON.stringify(h.w)); is('not the boat yet', !G.onDuty(h, 'boat') && !G.onDuty(h, 'swap'));
    // the boat from the second form on
    h.f = 1; G.syncCrew(); S.boat = { n: 1, at: S.clock - 30, until: S.clock + 400, want: { corn: 30, jam: 2 }, pay: { corn: 100, jam: 900 }, got: {}, paid: 0, told: 1, seen: 0 }; S.inv = { corn: 12 }; const m2 = S.money; let pier = 0; live(d, 90, () => { close(); S.orders = [never, never, never, never]; pier ||= +G.crew.some(c => c.home === h && c.y > 17); return !S.boat.got.corn; }); is('loads the boat', S.boat.got.corn == 12 && !S.inv.corn && S.money - m2 >= 1200, JSON.stringify([S.boat, S.inv])); is('walks to the pier for it', pier); S.inv = { corn: 18, jam: 2 }; const s2 = S.sent; live(d, 90, () => { close(); S.orders = [never, never, never, never]; return S.sent == s2; }); is('fills it', S.sent == s2 + 1 && S.boat.off > 0, JSON.stringify(S.boat));
    // changing orders from the third
    h.f = 2; G.syncCrew(); S.boat = { n: 5, at: 1e9 }; S.inv = {}; const dead = order({ aspar: 3 }, 2), fine = order({ carrot: 60 }, 3); is('no asparagus now', !G.canGet('aspar') && G.canGet('carrot')); is('what counts as stuck', G.stuck(dead) && !G.stuck(fine) && !G.stuck(order({ aspar: 1 })) == !!S.inv.aspar); S.orders = [fine, dead, fine, fine]; live(d, 60, () => { close(); return S.orders.includes(dead); }); is('changes an order out of season', !S.orders.includes(dead) && S.orders.filter(o => o === fine).length == 3 && S.orders.length == 4, JSON.stringify(S.orders)); noErrors(d);
    // taking his house down is allowed, and one is enough
    { const a = G.at(12, 12); a.crop = 'corn'; G.show('job', h); is('says who goes their own way', html(d).includes('มี 1 บ้าน')); G.DO.follow(); is('all follow him', !a.crop && (G.render(true), !html(d).includes('data-a="follow"'))); close(); }
    is('only one', (() => { G.tool = 'build'; G.pick.build = 'chief'; const n = S.money; G.act(3, 13, true); G.tool = 'hand'; return !G.at(3, 13) && S.money == n; })()); G.tool = 'dig'; G.act(13, 11, true); G.act(13, 11, true); G.tool = 'hand'; is('can be taken down', !G.at(13, 11)); is('plans rest', !G.headed()); run(20, d); noErrors(d);
    // his house on another island: far from the pier he still manages from the barn, and nothing breaks without one
    const f = town(); f.S.isle = 1; f.G.chart(); const c = { k: 'chief', f: 1 }; f.G.put(33, 14, c); f.G.put(31, 14, { k: 'barn' }); f.G.derive(); f.G.syncCrew(); f.S.boat = { n: 1, at: f.S.clock - 30, until: f.S.clock + 400, want: { corn: 6 }, pay: { corn: 100 }, got: {}, paid: 0, told: 1, seen: 1 }; f.S.inv = { corn: 6 }; f.S.orders = [never, never, never, never]; const s3 = f.S.sent; live(f.d, 120, () => { f.close(); f.S.orders = [never, never, never, never]; return f.S.sent == s3; }); is('from far away too', f.S.sent == s3 + 1, JSON.stringify([f.S.boat, f.G.crew.map(c => [c.x, c.y, c.st])])); for (const p of [[31, 14], [11, 9]]) f.G.put(...p, null); f.G.derive(); run(30, f.d); noErrors(f.d);
  },
  alone() { // a whole town left alone for half an hour: it feeds itself, sells, fills orders
    const { d, G, S, close } = town(2, { money: 4000 }); S.boat = undefined; S.tax = 0;
    G.put(12, 9, { k: 'stall', f: 1 }); G.put(13, 9, { k: 'stall' }); G.put(14, 9, { k: 'trader', f: 1 }); G.put(12, 11, { k: 'kitchen' }); G.put(13, 11, { k: 'bakery' }); G.put(14, 11, { k: 'cook', f: 1 }); G.put(15, 11, { k: 'chief', f: 2 }); G.put(5, 12, { k: 'farmer', f: 1 }); G.put(5, 16, { k: 'farmer', f: 1 }); G.put(8, 11, { k: 'barn', f: 1 }); G.put(16, 11, { k: 'roaster' });
    for (let y = 13; y < 16; y++) for (let x = 1; x < 9; x++) G.put(x, y, { k: 'soil', c: 'carrot', t: 0 }); G.derive(); G.syncCrew(); G.fillOrders(); const m = S.money, sent = S.sent; let boats = 0, was = null, most = 0; const sold = {}; live(d, 1800, () => { close(); if (S.sold) sold[S.sold.d] = S.sold.n; if (S.boat?.off && S.boat !== was) { was = S.boat; boats += S.boat.paid; } most = Math.max(most, G.held() / G.D.store); });
    console.log('half an hour alone: money', m, 'to', S.money, 'orders', S.sent - sent, 'boats paid', boats, 'barn', G.held() + '/' + G.D.store, JSON.stringify(S.inv), 'sold at stalls', JSON.stringify(S.sold), 'workers', G.crew.map(c => c.home.k + G.levelOf(c.w)).join(' '));
    is('it earned', S.money > m + 5000, S.money - m); is('orders were sent', S.sent - sent > 5, S.sent - sent); is('boats were loaded', boats > 0); is('the market never stands empty for a day', Object.values(sold).slice(0, -1).filter(n => n > 4).length >= 6, JSON.stringify(sold)); is('things were cooked', Object.keys(S.book).filter(k => G.GOODS[k] && k != 'wood').length > 3, JSON.stringify(S.book)); is('fields are mixed', new Set([...S.tiles.values()].filter(t => t.k == 'soil').map(t => t.c)).size > 1); noErrors(d);
  },
  panels() { // every panel of the two, at every form, before and after things exist
    const { d, G, S, close } = town(4); S.isle = 1; G.chart(); S.offer = undefined; for (let i = 0; i < 3; i++) { G.settle(i); run(5, d); d.due(); close(); } for (const f of [0, 1, 2]) for (const k of ['chief', 'cook']) { const t = { k, f }; G.put(13, 11, t); G.derive(); G.syncCrew(); G.show('job', t); const h = html(d); is(k + f, h.length > 400 && !/undefined|NaN|null/.test(h), h.match(/.{60}(undefined|NaN|null).{40}/)?.[0]); is('people ' + f, (h.match(/data-w=/g) || []).length == f + 1); if (k == 'chief') { is('locked ' + f, (h.match(/duty:/g) || []).length == f + 1); is('all islands', (h.match(/plan:/g) || []).length == G.ISL.length, h.match(/plan:\d+/g)); } run(6, d); is('while walking', !/undefined|NaN/.test(html(d))); close(); }
    for (let i = 0; i < G.ISL.length; i++) { G.show('plan', i); const h = html(d), own = G.TYPE[G.ISL[i].type]?.crop; is('plan ' + i, !/undefined|NaN/.test(h) && h.includes('rule:need') && h.includes('rule:cash')); is('crops of this island only', [...h.matchAll(/rule:(\w+)/g)].every(m => !G.CROPS[m[1]]?.isle || m[1] == own) && (i < 2 || h.includes('rule:' + own)), own); }
    G.DO.rule('cash'); is('set', S.plan[G.ISL.length - 1] == 'cash'); G.DO.ruleall(); is('for all', G.ISL.every((o, i) => S.plan[i] == 'cash')); G.DO.rule('need'); G.DO.ruleall(); is('none again', same(S.plan, {})); G.DO.rule(G.TYPE[G.ISL.at(-1).type].crop); is('no button for all with a crop of one island', (G.render(true), !html(d).includes('ruleall'))); G.put(13, 11, { k: 'chief' }); G.derive(); G.DO.office(); is('back to his house', G.P.kind == 'job' && G.P.ref.k == 'chief'); G.put(13, 11, null); G.derive(); G.DO.office(); close();
    const t = { k: 'farmer' }; G.put(13, 11, t); G.put(12, 14, { k: 'chief' }); G.derive(); G.show('job', t); is('a farmer follows him', html(d).includes('ตามหัวหน้าหมู่บ้าน')); close(); G.put(12, 14, null); G.derive(); G.show('job', t); is('or not', html(d).includes('ชนิดเดิม')); close();
    S.news = 3; G.show('news'); is('news of this round only', html(d).includes('หัวหน้า') && !html(d).includes('ราคาสองเท่า')); close(); S.news = 2; G.show('news'); is('news of two', html(d).includes('หัวหน้า') && html(d).includes('ราคาสองเท่า')); close(); noErrors(d);
  }
};
for (const k in cases) if (!part || k == part) { const a = ok, b = fail; try { cases[k](); } catch (e) { fail++; console.log('FAIL', k, e.stack); } console.log(k + ':', ok - a, 'ok', fail - b, 'failed'); }
