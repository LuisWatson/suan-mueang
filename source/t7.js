// the market: daily prices, stalls, customers, traders and the boat
//   node t7.js FILE [case]     cases: save prices stall trader boat
const { boot, run, now, skip } = require('./rig.js');
const [, , file, part = ''] = process.argv;
let ok = 0, fail = 0;
const is = (what, v, more = '') => { if (v) ok++; else { fail++; console.log('FAIL', what, more); } };
const flat = v => v && typeof v == 'object' ? Array.isArray(v) ? v.map(flat) : Object.fromEntries(Object.keys(v).sort().map(k => [k, flat(v[k])])) : v;
const same = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b));
const live = (d, sec, f) => { for (let i = 0; i < sec * 2; i++) { run(.5, d); d.due(); if (f?.() === false) return; } };
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
function town(tier = 2) { // a small town with a road through it and nothing growing
  const store = {}, d = boot(file, { name: 'm', store }), G = d.G, S = G.S;
  Object.assign(S, { land: 5, isle: 0, tier, pop: 60, sent: tier > 1 ? 20 : 0, money: 1e5, news: 99, clock: 240 * 6 + 60, seed: 77, claim: { crop: 1, good: 1, fish: 1 } });
  S.tiles.clear(); G.chart(); G.derive();
  for (let i = 0; i < 20; i++) { G.put(i, 10, { k: 'road' }); G.put(10, i, { k: 'road' }); }
  for (let i = 0; i < 9; i++) G.put(i, 9, { k: 'house', f: 2 }); G.put(11, 9, { k: 'barn', f: 2 });
  G.derive(); const close = () => { for (const id of ['panel', 'help']) if (d.doc.byId[id]?.open) d.doc.byId[id].close(); };
  close(); run(2, d); S.orders = []; S.goal = undefined; close();
  return { store, d, G, S, close };
}
const seenErrors = d => is('no errors', !d.errors.length, d.errors[0]?.stack);
const onStalls = G => { const r = {}; for (const t of G.S.tiles.values()) for (const b of t.s || []) r[b.k] = (r[b.k] || 0) + b.n; return r; };
const carried = G => { const r = {}; for (const t of G.S.tiles.values()) for (const w of t.w || []) for (const k in w.c) r[k] = (r[k] || 0) + w.c[k]; return r; };

const cases = {
  save() { // every new field comes back, and rubbish does not
    const { d, G, S, store, close } = town(), t = { k: 'stall', f: 1, xp: 12, r: 1, s: [{ k: 'carrot', n: 7 }, { k: 'jam', n: 2 }] };
    G.put(12, 9, t); G.put(13, 9, { k: 'trader', f: 1, xp: 3 }); G.derive(); G.syncCrew();
    S.hold = 10; S.sold = { d: 6, m: 50, n: 4, y: 20 }; S.boat = { n: 3, at: 1400, until: 1900, want: { carrot: 20, jam: 3 }, pay: { carrot: 9, jam: 300 }, got: { carrot: 5 }, paid: 45, told: 1, seen: 0 }; run(.5, d); const hot = S.hot; is('a thing in demand', hot && G.known !== undefined || hot, JSON.stringify(hot));
    S.inv = { carrot: 5 }; G.save(); const raw = JSON.parse(store.suanmueang2); is('version', raw.v == G.VER, raw.v);
    const n = boot(file, { store, name: 'again' }), Q = n.G.S, u = n.G.at(12, 9);
    is('stall', same(u, raw.tiles[G.K(12, 9)]) && u.s.length == S.tiles.get(G.K(12, 9)).s.length, JSON.stringify(u)); is('boat', same(Q.boat, raw.boat), JSON.stringify(Q.boat) + JSON.stringify(raw.boat)); is('hold', Q.hold == 10); is('sold', same(Q.sold, raw.sold)); is('hot', same(Q.hot, hot));
    is('traders', n.G.crew.length == 2 && n.G.at(13, 9).w.every((w, i) => w.n == raw.tiles[G.K(13, 9)].w[i].n)); seenErrors(d); seenErrors(n);
    // rubbish
    raw.tiles[G.K(12, 9)].s = [{ k: 'nonsense', n: 4 }, { k: 'jam', n: 'x' }, null, { k: 'corn', n: 1e9 }, { k: '<b>', n: 1 }]; raw.boat = { n: 'q', at: null, want: { zzz: 4 }, pay: {} }; raw.hot = { d: 1, k: 'zzz' }; raw.sold = 7; raw.hold = 'many';
    const j = boot(file, { store: { suanmueang2: JSON.stringify(raw) }, name: 'junk' }); is('rubbish on a stall is dropped', same(j.G.at(12, 9).s, [{ k: 'corn', n: 99 }]), JSON.stringify(j.G.at(12, 9).s));
    is('a senseless boat has no cargo', !j.G.S.boat.want && j.G.S.boat.n === 0, JSON.stringify(j.G.S.boat)); is('hold back to 5', j.G.S.hold === 5, j.G.S.hold); is('hot gone', !j.G.S.hot || G.CROPS[j.G.S.hot.k] || G.GOODS[j.G.S.hot.k]); run(30, j); seenErrors(j);
    // the version before this one
    const o = JSON.parse(store.suanmueang2); o.v = 2; for (const k of ['hot', 'sold', 'boat', 'hold']) delete o[k]; for (const i in o.tiles) if (['stall', 'trader'].includes(o.tiles[i].k)) delete o.tiles[i];
    const p = boot(file, { store: { suanmueang2: JSON.stringify(o) }, name: 'v2' }); is('a town of version 2 opens whole', p.G.S.tiles.size == Object.keys(o.tiles).length && p.G.S.money >= o.money && same(p.G.S.inv, o.inv)); is('and prices are the usual ones', p.G.rate('corn') === 1); run(60, p); seenErrors(p);
    // a version from the future is left alone
    const f = { ...raw, v: 99 }, fs = { suanmueang2: JSON.stringify(f) }; const q = boot(file, { store: fs, name: 'future' }); is('a newer town is not read', q.G.S.tiles.size < 60);
  },
  prices() {
    const { d, G, S } = town(), ks = [...Object.keys(G.CROPS), ...Object.keys(G.GOODS), ...Object.keys(G.FISH)];
    is('usual prices without a stall', ks.every(k => G.rate(k) === 1)); run(.5, d); is('nothing in demand yet', !S.hot);
    G.put(12, 9, { k: 'stall' }); run(.5, d); is('in demand from the first stall on', !!S.hot?.k, JSON.stringify(S.hot));
    let lo = 9, hi = 0, total = 0, n = 0, same2 = 0; const hots = new Set;
    for (let i = 0; i < 200; i++) { S.clock += 240; run(.5, d); hots.add(S.hot.k); is('new thing each day', S.hot.d == G.dayNo()); for (const k of ks) { const r = G.rate(k); if (k == S.hot.k) { is('double', r === 2); continue; } lo = Math.min(lo, r); hi = Math.max(hi, r); total += r; n++; if (r === G.rate(k, G.dayNo() + 1)) same2++; } }
    console.log('prices from', lo, 'to', hi, 'mean', (total / n).toFixed(3), 'unchanged from one day to the next', (same2 / n * 100).toFixed(0) + '%', 'things in demand', hots.size);
    is('range', lo >= .7 && hi <= 1.5); is('mean near one', Math.abs(total / n - 1.08) < .06, total / n); is('they move', same2 / n < .3); is('variety', hots.size > 3, hots.size); seenErrors(d);
  },
  stall() {
    const { d, G, S, close } = town(), t = { k: 'stall' }; G.put(12, 9, t); G.derive(); run(.5, d); close(); S.tax = -1e9;
    S.inv = { carrot: 40, corn: 9, jam: 3 }; G.tool = 'hand'; G.act(12, 9, true); is('a tap opens it', G.P?.kind == 'stall' && G.P.ref === t);
    G.DO.put('carrot'); is('one pile holds 12', same(t.s, [{ k: 'carrot', n: 12 }]) && S.inv.carrot == 28, JSON.stringify(t.s)); G.DO.put('carrot'); is('and no more', S.inv.carrot == 28);
    G.DO.off('carrot'); is('taken back', S.inv.carrot == 40 && !t.s.length); S.orders = [{ who: 0, say: 0, want: { carrot: 35 }, pay: 5 }]; G.DO.fill(); is('filling leaves what orders need', (S.inv.carrot || 0) == 35, JSON.stringify([t.s, S.inv]));
    S.orders = []; G.DO.fill(); close(); const start = onStalls(G), n0 = sum(start); is('three kinds', t.s.length == 3);
    const money = S.money; let paid = 0, items = 0, trips = 0; const watch = G.earn; const before = S.lvl.e; run(60, d); const left = sum(onStalls(G)); paid = S.lvl.e - before; items = n0 - left;
    is('customers came', items > 5, items); is('counted', S.sold.n == items && S.sold.m == paid, JSON.stringify(S.sold) + ' ' + items + ' ' + paid); is('money as sold', Math.abs(S.money - money - paid) < 1, S.money - money - paid); is('experience', t.xp == items, t.xp + ' ' + items);
    console.log('one stall sold', items, 'pieces in a minute, population', S.pop, 'flow', G.flow().toFixed(1), 'customers a minute, for', paid);
    // somebody is watching: people walk up
    for (const b of t.s) S.inv[b.k] = 0; t.s = [{ k: 'corn', n: 12 }]; Object.assign(G.view, { x0: -4000, y0: -4000, x1: 4000, y1: 4000 }); let most = 0, bags = 0; const sold0 = S.sold.n, day0 = G.dayNo(); live(d, 90, () => { most = Math.max(most, G.buyers.length); bags += G.buyers.some(v => v.bag); });
    is('customers walk', most > 0, most); is('and carry something home', bags > 0); is('stock and sales agree', S.sold.n - sold0 == 12 - sum(onStalls(G)), JSON.stringify([S.sold.n - sold0, onStalls(G)]));
    live(d, 60); is('they go home again', !G.buyers.length, G.buyers.length);
    // taking it down gives everything back
    t.s = [{ k: 'corn', n: 5 }]; S.inv = {}; G.tool = 'dig'; G.act(12, 9, true); is('goods back in the barn', S.inv.corn == 5 && !G.at(12, 9), JSON.stringify(S.inv)); G.tool = 'hand'; run(30, d); is('no stall, usual prices', G.rate('corn') === 1);
    // change of form with goods on it
    const u = { k: 'stall', xp: 90, s: [{ k: 'corn', n: 9 }] }; G.put(12, 9, u); G.derive(); G.act(12, 9, true); is('evolves', u.f == 1); run(4, d); is('goods still there', u.s?.[0]?.n > 0 || S.sold.n > 0); is('more room', G.slots(u) == 6 && G.stackOf(u) == 20);
    // moving it
    G.tool = 'move'; u.s = [{ k: 'corn', n: 9 }]; G.act(12, 9, true); G.act(14, 12, true); G.tool = 'hand'; is('moves with its goods', G.at(14, 12) === u && u.s[0].n == 9);
    // closed for an hour
    G.put(15, 12, { k: 'stall', s: [{ k: 'corn', n: 12 }] }); G.derive(); const m1 = S.money, have = sum(onStalls(G)); G.away(600); is('sold while away', S.money > m1 && sum(onStalls(G)) < have, JSON.stringify(onStalls(G))); is('no empty piles', [...S.tiles.values()].every(q => (q.s || []).every(b => b.n > 0))); seenErrors(d);
  },
  trader() {
    const { d, G, S, close } = town(), a = { k: 'stall' }, b = { k: 'stall', f: 1 }; G.put(12, 9, a); G.put(14, 9, b); const h = { k: 'trader', f: 1 }; G.put(13, 11, h); G.derive(); G.syncCrew(); S.tax = -1e9; S.boat = { n: 0, at: 1e9 };
    is('two traders', h.w.length == 2); S.inv = { corn: 60, carrot: 30, jam: 8 }; S.orders = [{ who: 0, say: 0, want: { corn: 20 }, pay: 5 }]; S.goal = undefined; S.hold = 5; const all = {}; for (const k in S.inv) all[k] = S.inv[k];
    let low = 1e9, lowJ = 1e9, bad = 0; const start = { ...all }, days = {}; S.sold = undefined; let soldAll = 0;
    for (let i = 0; i < 240; i++) { run(1, d); close(); S.orders = [{ who: 0, say: 0, want: { corn: 20 }, pay: 5 }]; low = Math.min(low, S.inv.corn || 0); lowJ = Math.min(lowJ, S.inv.jam || 0); const on = onStalls(G), c = carried(G); let n = 0; for (const k in start) n += (S.inv[k] || 0) + (on[k] || 0) + (c[k] || 0); soldAll = 98 - n; if (S.sold) days[S.sold.d] = S.sold.n; if (soldAll != sum(days)) bad++; }
    is('stalls filled by themselves', soldAll > 20, JSON.stringify([a.s, b.s, soldAll])); is('never touches what orders need', low >= 25, low); is('keeps five of each', lowJ >= 5, lowJ); is('nothing appears or is lost', !bad, JSON.stringify([bad, soldAll, days])); is('they learn', h.w.some(w => w.xp > 3), JSON.stringify(h.w)); is('the house learns', h.xp > 3, h.xp);
    // what a kitchen needs for the things people are waiting for stays too
    { const f = town(3), q = f.G, z = f.S; q.put(12, 8, { k: 'bakery' }); q.put(12, 9, { k: 'stall' }); q.put(13, 11, { k: 'trader' }); q.derive(); z.hold = 0; z.boat = { n: 0, at: 1e9 }; const a = q.FACT.bakery.find(a => q.recipeOf(a[0]) && Object.keys(a[1]).length > 1), jam = a[0], [k0, n0] = Object.entries(a[1])[0];
      z.inv = { [k0]: n0 * 3 + 4 }; const hold3 = () => { z.orders = [{ who: 0, say: 0, want: { [jam]: 3 }, pay: 5 }]; f.close(); }; hold3(); is('ingredients are wanted', q.wanted()[k0] == n0 * 3, JSON.stringify(q.wanted())); live(f.d, 60, hold3); is('and stay in the barn', z.inv[k0] == n0 * 3, JSON.stringify([z.inv, jam, n0])); z.inv[jam] = 2; is('fewer once some are made', q.wanted()[k0] == n0); z.hold = 5; z.orders = []; is('one batch stays when something is held back', q.forSale()[k0] == n0 * 3 - Math.max(5, q.batch()[k0]), JSON.stringify([q.forSale(), q.batch()[k0]])); seenErrors(f.d); }
    // hold back more
    S.hold = 20; S.inv = { carrot: 22 }; a.s = []; b.s = []; run(60, d); is('holds back 20', S.inv.carrot == 20, JSON.stringify(S.inv));
    G.show('job', h); is('buttons for that', d.doc.byId.body.innerHTML.includes('hold:20')); G.DO.hold('0'); is('set', S.hold === 0); close(); run(60, d); is('then nothing is held back', !S.inv.carrot, JSON.stringify(S.inv));
    // the stall goes while a trader is on the way
    S.inv = { corn: 50 }; let got = false; live(d, 40, () => !(got = Object.keys(carried(G)).length > 0)); is('one is carrying', got); const total = () => (S.inv.corn || 0) + (onStalls(G).corn || 0) + (carried(G).corn || 0); G.tool = 'dig'; for (const [x, y] of [[12, 9], [14, 9]]) { G.act(x, y, true); G.act(x, y, true); } G.tool = 'hand'; is('both stalls gone', !G.at(12, 9) && !G.at(14, 9)); const n0 = total(); S.keep = false; run(40, d); is('the load goes back to the barn', !Object.keys(carried(G)).length && total() == n0, JSON.stringify([S.inv, carried(G), n0])); S.keep = true;
    // the house goes while a trader is carrying
    G.put(12, 9, { k: 'stall' }); G.derive(); got = false; live(d, 40, () => !(got = Object.keys(carried(G)).length > 0)); const n1 = total(); G.tool = 'dig'; G.act(13, 11, true); G.act(13, 11, true); G.tool = 'hand'; is('house gone', !G.at(13, 11)); is('its load is in the barn', total() == n1, n1 + ' ' + total());
    // no barn at all, and a stall out of reach
    const e = town(); e.G.put(13, 11, { k: 'trader' }); e.G.put(12, 9, { k: 'stall' }); e.G.put(11, 9, null); e.G.derive(); run(60, e.d); e.G.show('job', e.G.at(13, 11)); is('says a barn is missing', e.d.doc.byId.body.innerHTML.includes('ยุ้งฉาง')); seenErrors(e.d); seenErrors(d);
  },
  boat() {
    const { d, G, S, close, store } = town(1); G.put(12, 8, { k: 'hall' }); G.derive(); S.sent = 0; S.pop = 30; S.tax = -1e9; is('one is on its way', !!S.boat && !S.boat.want); for (let i = 0; i < 60 && !G.docked(); i++) run(1, d); is('it ties up', G.docked(), JSON.stringify(S.boat)); const b = S.boat, ks = Object.keys(b.want); console.log('it wants', JSON.stringify(b.want), 'pays', JSON.stringify(b.pay));
    is('two or three things', ks.length > 1 && ks.length < 4); is('fair amounts', ks.every(k => b.want[k] >= 2 && b.want[k] <= G.D.store * .55)); is('pays better', ks.every(k => b.pay[k] >= G.worth(k) * 1.8)); is('says so', G.nextStep()?.[0] == 'boat', JSON.stringify(G.nextStep()));
    G.visitPort(); is('looked at', S.boat.seen == 1); run(2, d); is('its panel opens', G.P?.kind == 'boat'); is('no more reminding', G.nextStep()?.[0] != 'boat'); const html = d.doc.byId.body.innerHTML; is('shows all goods', ks.every(k => html.includes('load:' + k) || html.includes('ยังไม่มีของ')));
    S.inv = { [ks[0]]: 3 }; const m = S.money; G.DO.load(ks[0]); is('three aboard', b.got[ks[0]] == 3 && !S.inv[ks[0]] && S.money == m + 3 * b.pay[ks[0]]); is('still reserved', G.boatNeed(ks[0]) == b.want[ks[0]] - 3); S.inv = { [ks[0]]: 2 }; is('the rest is spoken for', G.spare(ks[0]) == 0);
    G.save(); const again = boot(file, { store, name: 'again' }); is('still there after a reload', again.G.docked() && same(again.G.S.boat.got, b.got)); seenErrors(again);
    S.inv = {}; for (const k of ks) S.inv[k] = b.want[k] + 5; const sent = S.sent, m2 = S.money, due = ks.reduce((a, k) => a + G.boatNeed(k) * b.pay[k], 0); G.DO.loadall(); is('paid for all', S.money == m2 + due + Math.round(b.paid * .25), S.money - m2 + ' ' + due); is('leftovers stay', ks.every(k => S.inv[k] == (k == ks[0] ? 5 + 3 : 5)), JSON.stringify(S.inv)); is('counts as a delivery', S.sent == sent + 1); is('it casts off', S.boat.off > 0); close();
    live(d, 40, () => !!S.boat.want); is('gone', !S.boat.want && S.boat.n == b.n + 1, JSON.stringify(S.boat)); let wait = 0; while (!G.docked() && wait < 400) { live(d, 1); close(); wait++; } console.log('the next came after', wait, 's'); is('another comes', G.docked() && wait > 60);
    const c = S.boat, left = c.until - S.clock; live(d, left + 60, () => { close(); return S.boat === c; }); is('it leaves by itself', S.boat !== c && !S.boat.want, JSON.stringify(S.boat)); is('stayed long enough', left > 300, left);
    // an open panel keeps it
    live(d, 400, () => { close(); return !G.docked(); }); S.boat.until = S.clock + 5; G.show('boat'); live(d, 30); is('waits while its panel is open', G.docked()); close(); live(d, 3); is('then goes', S.boat.off > 0); G.show('boat'); is('panel without a boat', d.doc.byId.body.innerHTML.length > 20); seenErrors(d);
    // no barn or first level: none
    const e = town(0); Object.assign(e.S, { boat: undefined, pop: 4, sent: 0, tier: 0 }); e.S.tiles.clear(); e.G.put(11, 9, { k: 'barn' }); live(e.d, 60); is('not in the first village', !e.S.boat); seenErrors(e.d);
    // many boats at many levels ask for things the town can make
    const f = town(); for (let t = 1; t < 40; t++) { f.S.tier = t; f.G.derive(); const q = f.G.cargo(); is('cargo at level ' + t, Object.keys(q.want).length > 0 && Object.values(q.want).every(n => n > 1 && n < f.G.D.store) && same(Object.keys(q.want), Object.keys(q.pay)), JSON.stringify(q)); }
  }
};
for (const k in cases) if (!part || k == part) { const a = ok, b = fail; try { cases[k](); } catch (e) { fail++; console.log('FAIL', k, e.stack); } console.log(k + ':', ok - a, 'ok', fail - b, 'failed'); }
