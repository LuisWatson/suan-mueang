// buildings that grow: forms, the two lines, stars, and four homes in one
//   node t9.js FILE [case]     cases: save evolve gains effects blocks away ready panels draw fuzz
const { boot, run, now, skip } = require('./rig.js');
const [, , file, part = ''] = process.argv;
let ok = 0, fail = 0;
const is = (what, v, more = '') => { if (v) ok++; else { fail++; console.log('FAIL', what, more); } };
const near = (a, b, d = 1e-6) => Math.abs(a - b) <= d;
const flat = v => v && typeof v == 'object' ? Array.isArray(v) ? v.map(flat) : Object.fromEntries(Object.keys(v).sort().map(k => [k, flat(v[k])])) : v;
const same = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b));
const live = (d, sec) => { for (let i = 0; i < sec * 2; i++) { run(.5, d); d.due(); } };
function town(more = {}) { // an empty home island with two roads
  const store = {}, d = boot(file, { name: 'v', store }), G = d.G, S = G.S;
  Object.assign(S, { land: 5, isle: 0, tier: 2, pop: 60, sent: 20, money: 1e6, news: 99, clock: 240 * 6 + 60, seed: 77, claim: { crop: 1, good: 1, fish: 1 }, ...more });
  S.tiles.clear(); G.chart(); G.derive();
  for (let i = 0; i < 20; i++) { G.put(i, 10, { k: 'road' }); G.put(10, i, { k: 'road' }); }
  S.boat = { n: 0, at: 1e9 }; G.derive();
  const close = () => { for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close(); };
  close(); run(2, d); S.orders = []; S.goal = undefined; S.tax = -1e9; close();
  const put = (k, x, y, o = {}) => { const t = { k, ...o }; G.put(x, y, t); return t; };
  return { store, d, G, S, close, put, body: () => d.doc.byId.body.innerHTML };
}
const noErrors = d => is('no errors', !d.errors.length, d.errors[0]?.stack);
const four = (put, k, x, y, o = {}) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => put(k, x + a, y + b, { ...o }));
const HOMES = ['house', 'big', 'row', 'apt'];

const cases = {
  save() {
    const { store, d, G, S, put } = town();
    put('mill', 1, 1, { f: 2, b: 1, l: 7, xp: 33 }); put('well', 2, 1, { f: 1, xp: 12 }); put('farmer', 3, 1, { f: 2, b: 1, xp: 5 }); put('bench', 4, 1); four(put, 'house', 1, 3, { f: 2 }); four(put, 'apt', 5, 3, { f: 2, b: 1, l: 2 }); G.derive(); G.syncCrew(); G.save();
    const raw = JSON.parse(store.suanmueang2); is('version 5', raw.v === 5 && raw.v === G.VER, raw.v); is('no leftover mark', !('was' in raw));
    const n = boot(file, { store, name: 'again' }), g = n.G, before = Object.fromEntries(S.tiles), after = g.S.tiles;
    is('all tiles back', after.size == S.tiles.size); for (const i in before) { const a = JSON.stringify(flat({ ...before[i], w: 0 })), b = JSON.stringify(flat({ ...after.get(+i), w: 0 })); if (a !== b) is('tile ' + i, false, a + ' became ' + b); else ok++; }
    is('four workers kept', g.at(3, 1).w.length == 4, g.at(3, 1).w?.length); is('blocks again', g.blockOf(g.at(2, 4)) && g.blockOf(g.at(6, 4))?.i == g.K(5, 3)); is('nothing earned twice', g.at(1, 1).l == 7 && g.at(1, 1).xp == 33); run(20, n); noErrors(n);
    const junk = JSON.parse(store.suanmueang2), T = junk.tiles, K = G.K;
    T[K(1, 1)] = { k: 'mill', f: 1, b: 1, l: 9, xp: 5 }; T[K(2, 1)] = { k: 'well', f: 9, l: 'x', xp: -4 }; T[K(3, 1)] = { k: 'farmer', f: 1.7, xp: 'no' }; T[K(4, 1)] = { k: 'bench', f: 2, xp: 5, l: 3, m: 1 }; T[K(1, 3)] = { k: 'house', f: 2, l: 1e12, xp: 1e99, m: 1 }; T[K(6, 1)] = { k: 'clock', f: 2, l: -3, b: 'yes' };
    const j = boot(file, { store: { suanmueang2: JSON.stringify(junk) }, name: 'junk' }), t = (x, y) => j.G.at(x, y);
    is('a line only on the last form', !t(1, 1).b && !t(1, 1).l && t(1, 1).f == 1); is('form is held', t(2, 1).f == 2 && !t(2, 1).l && t(2, 1).xp === 0, JSON.stringify(t(2, 1))); is('whole forms', t(3, 1).f == 1 && !(t(3, 1).xp > 0), JSON.stringify({ ...t(3, 1), w: 0 }));
    is('a bench does not grow', !('f' in t(4, 1)) && !('xp' in t(4, 1)) && !t(4, 1).m && !t(4, 1).l); is('stars held', t(1, 3).l <= 9999 && t(1, 3).xp <= 1e6); is('no minus stars', !t(6, 1).l && t(6, 1).b === 1); run(20, j); noErrors(j);
    // a town of the version before: nothing lost, and what never grew before gets a head start of its own
    const o = JSON.parse(store.suanmueang2); o.v = 4; o.last = now(); for (const i in o.tiles) { const a = o.tiles[i]; delete a.b; delete a.l; delete a.m; if (!['house', 'barn', 'farmer', 'stall'].includes(a.k)) { delete a.f; delete a.xp; } if (a.w) a.w = a.w.slice(0, 3); }
    let k = 0; for (let y = 12; y < 19; y++) for (let x = 0; x < 10; x++) o.tiles[K(x, y)] = { k: ['big', 'mill', 'cafe', 'shop', 'well', 'apt', 'fountain'][k++ % 7], r: 0 };
    const p = boot(file, { store: { suanmueang2: JSON.stringify(o) }, name: 'v4' }), P = p.G; is('opens whole', P.S.tiles.size == Object.keys(o.tiles).length); is('same things', Object.entries(o.tiles).every(([i, a]) => P.S.tiles.get(+i)?.k == a.k && (P.S.tiles.get(+i).f || 0) == (a.f || 0)));
    const xs = [...P.S.tiles.values()].filter(a => ['big', 'mill', 'cafe'].includes(a.k)).map(a => (a.xp || 0) / P.EVO[a.k][0]); is('a head start for each', Math.max(...xs) > .6 && Math.max(...xs) <= .8 && Math.min(...xs) < .2, [Math.min(...xs), Math.max(...xs)].join()); is('none ready at once', !P.D.ready.length); run(5, p); noErrors(p);
    const far = JSON.parse(JSON.stringify(o)); far.last = now() - 72e5; const q = boot(file, { store: { suanmueang2: JSON.stringify(far) }, name: 'v4 away' }); is('hours away before this version give no experience', q.G.D.ready.length == 0 && !q.G.S.was, q.G.D.ready.length);
    q.G.save(); const w = JSON.parse(q.store.suanmueang2); w.last = now() - 72e5; const r = boot(file, { store: { suanmueang2: JSON.stringify(w) }, name: 'v5 away' }); r.G.derive(); is('later ones do', r.G.D.ready.length > 20, r.G.D.ready.length); run(5, r); noErrors(r);
  },
  evolve() {
    const { d, G, S, close, put, body } = town();
    for (const k in G.EVO) {
      const t = put(k, 5, 5, { xp: G.EVO[k][0], ...(k == 'barn' ? {} : {}) }); if (k != 'barn') put('barn', 14, 14); G.derive(); G.syncCrew(); is(k + ' ready', G.D.ready.includes(t));
      G.act(5, 5, true); is(k + ' starts at a tap', G.EV.has(t) && t.f == 1 && t.xp == 0 && !d.doc.byId.panel.open, JSON.stringify(t)); live(d, 3.5); is(k + ' done', !G.EV.has(t) && G.lookOf(t) == 1);
      t.xp = G.goalOf(t); if (t.q) t.q = []; t.a = now(); G.derive(); G.act(5, 5, true); is(k + ' asks for a line', G.P?.kind == 'fork' && t.f == 1, G.P?.kind); const h = body(); is(k + ' shows both', h.includes(G.FORMS[k][2]) && h.includes(G.FORMS[k][3]) && !/undefined|NaN/.test(h));
      G.DO.into('1'); live(d, 3.5); is(k + ' second line', G.lookOf(t) == 3 && !G.starsOf(t), JSON.stringify({ ...t, w: 0 })); is(k + ' name', G.nameAt(t) == G.FORMS[k][3]);
      G.gain(t, G.goalOf(t)); is(k + ' first star', t.l == 1); const g1 = G.goalOf(t); G.gain(t, g1 + 5); is(k + ' second star is dearer', t.l == 2 && g1 > G.EVO[k][1] && t.xp >= 5, t.xp);
      const m = S.money, c = G.swapCost(t); G.show('fork', t); is(k + ' price shown', body().includes('into:0') && !body().includes('into:1')); G.DO.into('0'); live(d, 3.5); is(k + ' changes line', G.lookOf(t) == 2 && t.l == 2 && S.money <= m - c + 5000 && S.money >= m - c - 10, [m, c, S.money].join());
      S.money = 0; G.show('fork', t); G.DO.into('1'); live(d, 1); is(k + ' not without money', G.lookOf(t) == 2); S.money = 1e6; close(); live(d, .5); if (S.tiles.get(G.K(5, 5)) !== t) is(k + ' still there', false); S.tiles.delete(G.K(5, 5)); G.crew.length = 0; G.derive(); G.syncCrew();
    }
    // a fourth worker comes with the second line and stays home on the first; what is carried goes into the barn
    const h = put('farmer', 5, 5, { f: 2, b: 1 }); G.derive(); G.syncCrew(); is('four workers', h.w.length == 4 && G.crew.filter(c => c.home === h).length == 4, h.w.length); h.w[3].c = { carrot: 5 }; const had = S.inv.carrot || 0;
    G.show('fork', h); G.DO.into('0'); is('three at work', G.crew.filter(c => c.home === h).length == 3); is('nothing lost', (S.inv.carrot || 0) == had + 5 || S.money > 1e6, S.inv.carrot); live(d, 4); is('still three', G.crew.filter(c => c.home === h).length == 3 && h.w.length == 4); G.show('fork', h); G.DO.into('1'); live(d, 4); is('the fourth is back', G.crew.filter(c => c.home === h).length == 4 && h.w.length == 4); noErrors(d);
  },
  gains() {
    const { d, G, S, close, put } = town(), xp = (t, f) => { const a = (t.xp || 0) + (t.f || 0) * 1e4 + (t.l || 0) * 1e6; f(); return (t.xp || 0) + (t.f || 0) * 1e4 + (t.l || 0) * 1e6 - a; };
    const barn = put('barn', 14, 14, { f: 2 }), kit = put('kitchen', 5, 5), coop = put('coop', 6, 5), pond = put('fishing', 7, 5), mill = put('mill', 8, 5), stall = put('stall', 9, 5); four(put, 'big', 1, 1); G.derive(); S.pop = Math.ceil(G.D.cap * .9);
    kit.q = [{ r: 'pickle', end: now() - 1 }, { r: 'pickle', end: now() - 1 }]; is('kitchen', xp(kit, () => G.act(5, 5, true)) == 2 && !kit.q.length); close();
    coop.a = now() - 1e6; is('coop', xp(coop, () => G.act(6, 5, true)) == 4); close(); G.show('fish', pond); is('pond', xp(pond, () => { for (let i = 0; i < 30 && !pond.xp; i++) { G.DO.cast(); live(d, 8); G.DO.pull(); live(d, 7); } }) >= 0); close();
    is('mill by itself', near(xp(mill, () => live(d, 60)), 12, 1), mill.xp); const home = G.at(1, 1); is('homes when lived in', near(xp(home, () => live(d, 60)), 12, 1)); S.pop = 1; const w = xp(home, () => { for (let i = 0; i < 60; i++) { S.pop = 1; live(d, 1); } }); is('not when empty', w <= 1, w);
    S.inv = { corn: 30 }; G.DO.put && (G.show('stall', stall), G.DO.fill()); S.pop = 60; const sold = xp(stall, () => live(d, 120)); is('stall sells and learns', sold > 0, sold); close();
    // a carpenter prefers what still changes form, and works on stars when nothing else is left
    S.tiles.clear(); G.crew.length = 0; for (let i = 0; i < 20; i++) G.put(i, 10, { k: 'road' }); put('barn', 14, 9, { f: 2, l: 0 }); const wr = put('wright', 10, 9), cafe = put('cafe', 8, 9), done = put('school', 9, 9, { f: 2 }); S.inv = { wood: 40 }; G.derive(); G.syncCrew(); live(d, 90); is('first the café', cafe.xp > done.xp + 8 || cafe.f, JSON.stringify([cafe, done]));
    cafe.f = 2; cafe.xp = 0; const s0 = done.xp + cafe.xp; S.inv.wood = 40; live(d, 90); is('then stars', done.xp + cafe.xp + (done.l || 0) * 100 > s0 + 20, done.xp + cafe.xp - s0); is('the carpenter learns', wr.xp > 0 || wr.f > 0);
    const br = G.at(14, 9), lum = put('lumber', 5, 9); put('grove', 4, 9); put('grove', 5, 11); G.derive(); G.syncCrew(); is('barn', xp(br, () => live(d, 120)) > 0, br.xp); const hd = put('herder', 6, 9), co = put('coop', 7, 9); G.derive(); G.syncCrew(); co.a = now() - 1e6; is('herder brings the coop on', xp(co, () => live(d, 60)) > 0, co.xp); noErrors(d);
  },
  effects() {
    const { d, G, S, close, put } = town(), D = () => { G.derive(); return G.D; }, only = (k, o) => { S.tiles.clear(); put(k, 5, 5, o); return D(); }, none = (S.tiles.clear(), D());
    for (const [k, f] of [['house', 4], ['big', 10], ['row', 18], ['apt', 36]]) { is(k + ' cap as before', only(k).cap - none.cap == f, only(k).cap); is(k + ' second', only(k, { f: 1 }).cap == Math.round(f * 1.5)); is(k + ' third', only(k, { f: 2 }).cap == Math.round(f * 2.5)); is(k + ' stars', only(k, { f: 2, l: 10 }).cap == Math.round(f * 2.5 * 1.5)); }
    is('barn as before', only('barn').store == 60 && only('barn', { f: 1 }).store == 105 && only('barn', { f: 2 }).store == 180); is('shop as before', near(only('shop').price, 1.1)); is('mill pays more', only('mill', { f: 2 }).inc > only('mill').inc);
    S.tiles.clear(); for (let i = 0; i < 5; i++) put('shop', i, 0); is('five shops', near(D().price, 1.5)); for (let i = 5; i < 15; i++) put('shop', i, 0, { f: 2 }); const p = D().price; is('many shops help less and less', p > 1.7 && p < 1.9, p); for (let i = 0; i < 20; i++) for (let y = 1; y < 9; y++) put('shop', i, y, { f: 2, l: 99 }); is('and never twice over', D().price < 2.01, D().price);
    const reachOf = o => { S.tiles.clear(); put('well', 8, 8, o); const w = D().wet; return [w.size, Math.max(...w.values())]; }; is('well', same(reachOf({}), [25, 1.5]) && same(reachOf({ f: 1 }), [49, 1.5]) && same(reachOf({ f: 2 }), [81, 1.5]) && same(reachOf({ f: 2, b: 1 }), [49, 2]), JSON.stringify([reachOf({}), reachOf({ f: 2 })]));
    S.tiles.clear(); put('well', 8, 8, { f: 2, b: 1 }); put('well', 9, 8); put('soil', 8, 9, { c: 'carrot', t: now() }); D(); is('the better well counts', near(G.leftOf(8, 9, G.at(8, 9)), G.CROPS.carrot.s / 2, .6), G.leftOf(8, 9, G.at(8, 9)));
    for (const k of ['kitchen', 'roaster', 'bakery']) { const t = put(k, 5, 5, { f: 2 }), r = G.FACT[k][0]; G.brew(t, r[0]); is(k + ' quicker', near((t.q[0].end - now()) / 1000, r[2] / 1.5, .01)); }
    const co = put('coop', 5, 5, { f: 2, a: now() - 1e7 }); is('eight eggs wait', G.readyA(co) == 8, G.readyA(co)); is('four before', G.readyA(put('coop', 5, 6, { a: now() - 1e7 })) == 4); is('quicker eggs', G.readyA(put('coop', 5, 6, { f: 2, a: now() - 26e3 })) >= G.readyA(put('coop', 5, 7, { a: now() - 26e3 })));
    const st = put('stall', 5, 5, { f: 2, b: 1 }); is('night market', G.slots(st) == 6 && G.stackOf(st) == 24 && G.perk(st, 'night') == 2); is('stall as before', [0, 1, 2].every(f => G.slots({ k: 'stall', f }) == [4, 6, 8][f] && G.stackOf({ k: 'stall', f }) == [12, 20, 32][f]));
    for (const k in G.JOB) for (const f of [0, 1, 2]) is(k + ' reach as before', G.reach({ k, f }) == [6, 9, 14][f] + ({ lumber: 4, wright: 8, cook: 2, chief: 6 }[k] || 0) && G.crewOf({ k, f }) == f + 1);
    S.tiles.clear(); for (let i = 0; i < 5; i++) put('school', i, 0, { f: 2, b: 1 }); is('schools teach', near(D().wit, 1), D().wit); is('stars never run away', G.zeal({ k: 'farmer', f: 2, l: 9999 }) == 1.6);
    let n = 0; for (let i = 0; i < 4000; i++) n += +G.stallPrice('carrot', { k: 'stall', f: 2, l: 0 }) > 0 && Math.random() < .25; is('chance rolls', n > 850 && n < 1150);
    const kt = put('kitchen', 5, 5, { f: 2, b: 1 }); put('barn', 6, 5, { f: 2, l: 50 }); D(); S.inv = {}; let made = 0; for (let i = 0; i < 400; i++) { kt.q = [{ r: 'pickle', end: now() - 1 }]; G.collect(5, 5, kt); made++; } const got = S.inv.pickle; is('garden kitchen gives more', got > made * 1.15 && got < made * 1.9, got + '/' + made); close(); noErrors(d);
  },
  blocks() {
    const { store, d, G, S, close, put } = town(), blocks = () => new Set(G.BLOCKS.values()).size, D = () => G.derive();
    for (const k of HOMES) {
      S.tiles.clear(); const one = (put(k, 0, 0), D(), G.D.cap); const l = four(put, k, 5, 5); D(); is(k + ' joins', blocks() == 1 && l.every(t => G.blockOf(t) === G.blockOf(l[0]))); is(k + ' holds half as many again', G.D.cap == one + Math.round(one * 4 * 1.5), G.D.cap); is(k + ' name', G.titleOf(l[2]) == G.BIG4[k]);
      l[3].f = 1; D(); is(k + ' not when they differ', !blocks()); l[3].f = 0; D(); is(k + ' and again', blocks() == 1);
    }
    S.tiles.clear(); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) put('house', x, y); D(); is('nine make one', blocks() == 1); put('house', 3, 0); put('house', 3, 1); D(); const keep = G.at(0, 0).m; is('the old one stays', blocks() >= 1 && keep === 1); S.tiles.clear(); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) put('big', x, y); D(); is('twenty-four make six', blocks() == 6, blocks());
    // the same fours after a save, also when they could have joined another way
    S.tiles.clear(); four(put, 'house', 4, 4); D(); for (const [x, y] of [[3, 4], [3, 5], [3, 3], [4, 3]]) put('house', x, y); D(); const was = [...new Set(G.BLOCKS.values())].map(b => b.i).sort(); G.save(); const n = boot(file, { store, name: 'again' }); is('the same after opening', same([...new Set(n.G.BLOCKS.values())].map(b => b.i).sort(), was), was.join()); is('quietly', !n.toasts?.some?.(t => /รวมกัน/.test(t)));
    // carrying one away and back
    S.tiles.clear(); for (let i = 0; i < 20; i++) G.put(i, 10, { k: 'road' }); const l = four(put, 'house', 5, 5, { f: 1 }); D(); const cap = G.D.cap; G.setTool('move'); G.act(6, 6, true); is('lifted', G.carry?.t === l[3]); G.act(8, 8, true); D(); is('moved out', G.at(8, 8) === l[3] && !blocks() && G.D.cap < cap); G.act(8, 8, true); G.act(6, 6, true); D(); is('moved back', G.at(6, 6) === l[3] && blocks() == 1 && G.D.cap == cap, G.D.cap);
    G.act(6, 6, true); G.letDown(); is('put back', !G.carry); D(); is('still one', blocks() == 1);
    G.setTool('dig'); G.act(5, 6, true); is('asks before pulling down', !!G.at(5, 6)); G.act(5, 6, true); D(); is('then one goes', !G.at(5, 6) && !blocks() && G.at(5, 5)); put('house', 5, 6, { f: 1 }); D(); G.setTool('hand');
    // changing form together
    const m = [G.at(5, 5), G.at(6, 5), G.at(5, 6), G.at(6, 6)]; m[2].xp = 260; D(); is('one entry for four', G.D.ready.length == 1, G.D.ready.length); G.act(6, 6, true); is('asks once', G.P?.kind == 'fork'); G.DO.into('1'); live(d, 3.5); is('all four changed', m.every(t => G.lookOf(t) == 3) && blocks() == 1, m.map(t => G.lookOf(t)).join());
    G.act(6, 6, true); is('panel of the block', G.P?.kind == 'grown'); is('its name', d.doc.byId.ptitle.textContent == 'เรือนหมู่', d.doc.byId.ptitle.textContent); G.DO.spin(); is('turns together', m.every(t => t.r === 1), m.map(t => t.r).join()); close(); live(d, .5);
    is('higher with stars', G.highOf2('apt', 2, 30) > G.highOf2('apt', 2, 0)); m.forEach(t => t.l = 3); D(); is('taps find it', G.tallOf(m[0]) > 40);
    // the road only has to touch one of them
    S.tiles.clear(); four(put, 'big', 5, 5); D(); const h0 = G.D.happy; put('road', 7, 6); D(); is('road beside one', G.D.happy > h0, [h0, G.D.happy].join()); noErrors(d);
  },
  away() {
    const { store, d, G, S, put } = town(); for (let x = 0; x < 9; x++) put('mill', x, 1, { f: x % 3, b: x == 5 ? 1 : undefined }); four(put, 'apt', 1, 3, { f: 2 }); put('coop', 12, 1); put('herder', 13, 1); put('kitchen', 14, 1); put('cook', 15, 1); put('barn', 16, 1, { f: 2 }); S.inv = { carrot: 60 }; G.derive(); S.pop = G.D.cap; G.syncCrew(); G.save();
    const open = h => { const o = JSON.parse(store.suanmueang2); o.last = now() - h * 36e5; return boot(file, { store: { suanmueang2: JSON.stringify(o) }, name: 'away' + h }); }, a = open(.5), b = open(2), c = open(48), x = t => (t.xp || 0) + (t.l || 0) * 1000;
    for (const q of [a, b, c]) q.G.derive(); is('half an hour counts', a.G.at(0, 1).xp == 90, a.G.at(0, 1).xp); is('two hours', b.G.D.ready.length >= 3 && b.G.at(0, 1).xp >= 360, b.G.D.ready.length); is('no more than two', x(c.G.at(2, 1)) == x(b.G.at(2, 1)) && x(c.G.at(0, 1)) == x(b.G.at(0, 1)));
    is('forms wait for the player', b.G.at(0, 1).f == 0 || !b.G.at(0, 1).f); is('kitchen learned', b.G.at(14, 1).xp > 0, b.G.at(14, 1).xp); is('coop learned', b.G.at(12, 1).xp > 0); run(30, b); b.due(); noErrors(b); noErrors(c);
  },
  ready() {
    const { d, G, S, close, put, body } = town({ isles: [{ k: 'tea', cx: 0, cy: 1, s: 5 }], isle: 0 }); S.isles = []; put('hall', 12, 12); for (let x = 0; x < 6; x++) put('mill', x, 1, { xp: 90 }); for (let x = 0; x < 3; x++) put('shop', x, 3, { f: 1, xp: 300 }); four(put, 'house', 5, 5, { xp: 60 }); put('cafe', 9, 9, { f: 2, xp: 10 }); S.pop = 5; S.tier = 1; G.derive();
    is('ten to change', G.D.ready.length == 10, G.D.ready.length); is('button', G.nextStep()?.[0] == 'ready', JSON.stringify(G.nextStep())); G.show('ready'); is('three groups', (body().match(/class="item grp"/g) || []).length == 3); is('two choices', body().includes('group:shop.1.0') && body().includes('group:shop.1.1')); is('four in one as one', body().includes('group:house.0.4.0'), body().match(/group:[^"]+/g)?.join(' '));
    G.DO.group('shop.1.1'); live(d, 6); is('shops on the second line', [0, 1, 2].every(x => G.lookOf(G.at(x, 3)) == 3)); is('open while more wait', d.doc.byId.panel.open); G.DO.everyone(); live(d, 6); is('mills', [0, 1, 2, 3, 4, 5].every(x => G.at(x, 1).f == 1)); is('and the four homes', G.lookOf(G.at(6, 6)) == 1 && G.blockOf(G.at(6, 6))); is('none left', !G.D.ready.length && !G.QUEUED.size && !G.EV.size);
    is('button gone', G.nextStep()?.[0] != 'ready'); G.show('ready'); is('says so', body().includes('ครบทุกหลัง')); close(); G.DO.group('nothing.0.0'); G.show('grown', G.at(0, 1)); G.DO.group('mill.0.0'); close();
    // a building that is pulled down while it waits its turn
    for (let x = 0; x < 6; x++) { const t = G.at(x, 1); t.xp = 1e4; } G.derive(); G.evolveAll([...G.D.ready], 0); S.tiles.delete(G.K(5, 1)); live(d, 6); is('the rest change', [0, 1, 2, 3, 4].every(x => G.lookOf(G.at(x, 1)) == 2)); is('nobody is stuck', !G.QUEUED.size && !G.EV.size); noErrors(d);
  },
  panels() {
    const { d, G, S, close, put, body } = town(), bad = /undefined|NaN|\[object|null|Infinity/; put('barn', 14, 14); S.inv = { carrot: 5, wood: 5 };
    for (const k in G.EVO) for (let q = 0; q < 4; q++) for (const more of [{}, { xp: 7 }, { xp: 1e5 }]) {
      const o = { f: Math.min(q, 2), ...(q > 2 ? { b: 1 } : {}), ...(q > 1 ? { l: more.xp ? 13 : 0, xp: more.xp ? 7 : 0 } : more) }, t = put(k, 5, 5, o); G.derive(); G.syncCrew(); const p = G.panelOf(t); G.show(p, t); const h = body(), title = d.doc.byId.ptitle.textContent;
      is(k + q + ' ' + p, h.length > 200 && !bad.test(h) && !bad.test(title), (h.match(bad) || title) + ''); is(k + q + ' its name', title.includes(G.FORMS[k][q]), title); is(k + q + ' four pictures', (h.match(/data-form=/g) || []).length == 4); is(k + q + ' says what it gives', h.includes('class="gets"') || !G.tells(k, q, 0).length, k + q); is(k + q + ' to spin and move', h.includes('data-a="shift"'));
      if (q == 0) is(k + ' keeps the lines a surprise', !h.includes(G.FORMS[k][2]) || G.FORMS[k][2] == G.FORMS[k][0]); if (q < 2 && more.xp > 1e4) is(k + q + ' offers the change', h.includes(q ? 'data-a="fork"' : 'data-a="evolve"')); if (q > 1) is(k + q + ' other line', h.includes('data-a="fork"'));
      close(); S.tiles.delete(G.K(5, 5)); G.crew.length = 0;
    }
    for (const k of HOMES) for (let q = 0; q < 4; q++) { const l = four(put, k, 5, 5, { f: Math.min(q, 2), ...(q > 2 ? { b: 1 } : {}), ...(q > 1 ? { l: 6 } : {}) }); G.derive(); G.show('grown', l[2]); const h = body(); is(k + q + ' block', !bad.test(h) && (h.match(/data-four/g) || []).length == 4 && h.includes('อยู่ได้ ' + G.capOf(l[0]) + ' คน'), G.capOf(l[0]) + ' ' + h.match(/อยู่ได้ \d+ คน/)); if (q > 1) { G.show('fork', l[1]); is(k + q + ' block fork', !bad.test(body()) && (body().match(/data-four/g) || []).length == 2); } close(); }
    for (const k in G.EVO) for (let q = 0; q < 4; q++) for (const s of G.tells(k, q, q > 1 ? 40 : 0)) is('a line ' + k + q, typeof s == 'string' && !bad.test(s), s); G.S.news = 4; G.show('news'); is('news', body().includes('2×2') && !bad.test(body())); close(); live(d, .5); noErrors(d);
  },
  draw() {
    const { d, G, S, put } = town(), kinds = Object.keys(G.EVO); let n = 0;
    for (const lit of [false, true]) { G.lit = lit; for (const k of kinds) for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) for (const l of q > 1 ? [0, 5, 400] : [0]) for (const work of [false, true]) { try { G.FORM = q; G.STARS = l; G.WORK = work; G.thing(k, .4, r); G.WORK = false; n++; } catch (e) { is(['draw', k, q, r, l].join(' '), false, e.stack.split('\n').slice(0, 3).join(' ')); } }
      for (const k of HOMES) for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) for (const l of [0, 5, 400]) { try { G.STARS = l; G.bigThing(k, q, .7, r); n++; } catch (e) { is(['block', k, q].join(' '), false, e.stack.split('\n').slice(0, 3).join(' ')); } } } G.lit = false;
    ok += n; is('all looks have a height', kinds.every(k => [0, 1, 2, 3].every(q => G.highOf(k, q, 0) > 8 && G.highOf(k, q, 99) < 260))); is('all kinds have four names and all numbers', kinds.every(k => G.FORMS[k]?.length == 4 && new Set(G.FORMS[k]).size == 4 && G.PERK[k] && Object.values(G.PERK[k]).every(a => a.length == 4)));
    // the whole scene, with everything on it, some of it changing
    let i = 0; for (const k of kinds) { put(k, i % 18, 1 + 2 * Math.floor(i / 18), { f: i % 3, b: i % 2 ? 1 : undefined, l: i % 3 > 1 ? i : undefined, xp: 9 }); i++; } four(put, 'row', 3, 13, { f: 2, l: 9 }); four(put, 'house', 7, 13); G.derive(); for (const z of [1.4, .5, .2]) { G.cam.z = z; for (let f = 0; f < 4; f++) d.frames(now() + f * 40); }
    G.at(3, 13).k && G.turnInto(G.unitOf(G.at(3, 13)), 1); G.turnInto([G.at(0, 1)], 0); G.cam.z = 1.2; for (let f = 0; f < 6; f++) { run(.4, d); d.frames(now()); } G.setTool('move'); G.lift(7, 13); G.hover; d.frames(now()); G.letDown(); G.setTool('hand'); d.frames(now()); noErrors(d);
  },
  fuzz() { // a careless player: every rule has to hold whatever is done in whatever order
    let seed = +process.env.SEED || 12345; const R = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff, (seed >> 8) % n), { d, G, S, close, put, store } = town(), kinds = Object.keys(G.EVO);
    const check = s => {
      for (const [i, t] of S.tiles) { if (t.b && (t.f || 0) < 2) return is(s + ' line without form', false, JSON.stringify(t)); if (!(((t.xp ?? 0)) >= 0)) return is(s + ' experience', false, JSON.stringify(t)); if (G.EVO[t.k] && t.f > 2) return is(s + ' form', false); }
      const seen = new Set; for (const [t, b] of G.BLOCKS) { const i = [0, 1, 4096, 4097].findIndex((q, j) => b.t[j] === t); if (i < 0) return is(s + ' member', false); seen.add(b); }
      for (const b of seen) if (![0, 1, 4096, 4097].every((q, j) => S.tiles.get(b.i + q) === b.t[j]) || new Set(b.t.map(G.lookOf)).size > 1 || new Set(b.t.map(t => t.k)).size > 1) return is(s + ' block is whole', false);
      const c = G.crew.filter(c => !S.tiles.size || c.home.w.indexOf(c.w) >= G.crewOf(c.home)); if (c.length) return is(s + ' too many workers', false); ok++;
    };
    for (let i = 0; i < 1500; i++) {
      const x = 4 + R(6), y = 3 + R(6), t = G.at(x, y), a = R(12); S.money = 1e6;
      if (a < 4) { if (!t) put(R(3) ? HOMES[R(4)] : kinds[R(kinds.length)], x, y, R(2) ? { f: 2, b: R(2) ? 1 : undefined } : {}); } else if (a < 6) { if (t && G.EVO[t.k]) G.gain(t, R(900)); }
      else if (a == 6) { G.setTool('move'); G.act(x, y, true); if (R(2)) G.act(4 + R(6), 3 + R(6), true); G.setTool('hand'); } else if (a == 7) { G.setTool('dig'); G.act(x, y, true); if (R(2)) G.act(x, y, true); G.setTool('hand'); }
      else if (a < 10) { G.act(x, y, true); if (G.P?.kind == 'fork') G.DO.into(String(R(2))); if (R(4)) close(); } else if (a == 10) { if (G.D.ready.length) G.evolveAll([...G.D.ready], R(2)); } else live(d, R(3));
      if (i % 5 == 0) { G.derive(); G.syncCrew(); check('step ' + i); if (fail > 5) return; } if (d.errors.length) { is('step ' + i, false, d.errors[0].stack); return; }
    }
    close(); live(d, 8); G.save(); const n = boot(file, { store, name: 'again' }), look = g => [...g.S.tiles].filter(([, t]) => g.EVO[t.k]).map(([i, t]) => [i, t.k, g.lookOf(t), g.starsOf(t), !!g.blockOf(t)].join()).sort().join(' '); is('opens the same', look(n.G) == look(G)); is('nothing left hanging', !G.EV.size && !G.QUEUED.size); noErrors(d);
  }
};
for (const [k, f] of Object.entries(cases)) if (!part || part == k) { const a = ok, b = fail; try { f(); } catch (e) { fail++; console.log('FAIL', k, e.stack.split('\n').slice(0, 5).join('\n')); } console.log(k + ':', ok - a, 'ok', fail - b, 'failed'); }
process.exit(fail ? 1 : 0);
