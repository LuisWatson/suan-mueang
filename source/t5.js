// the same town on two devices, with a fake account store
const { boot, tick, flush, account, skip, now } = require('./rig.js');
const file = process.argv[2], only = process.argv[3];
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', t); };
const O = { step: 500, crew: false }, open = d => Object.values(d.doc.byId).filter(e => e.open).map(e => e.id).join() + ':' + (d.G.P?.kind || '');
const errs = (...ds) => { for (const d of ds) if (d.errors.length) { bad++; console.log('ERROR on', d.name, d.errors[0]?.stack || d.errors[0]); } };
const act = (d, k, x, y) => { const G = d.G; G.tool = 'build'; G.pick.build = k; G.act(x, y, false); G.tool = 'hand'; };
const free = d => { const G = d.G; for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) if (G.fits(x, y) && !G.at(x, y)) return [x, y]; };
const build = (d, k = 'well') => { d.G.S.money += 5000; const p = free(d); act(d, k, ...p); if (d.G.at(...p)?.k != k) throw Error('could not build ' + d.G.at(...p)?.k); return p; };
const grown = d => { Object.assign(d.G.S, { tier: 2, pop: 40, sent: 20, money: 9000, clock: 2000, news: 99 }); d.G.chart(); d.G.derive(); d.G.S.goal = undefined; };
const T = {
  async 'one town moves between two devices'() {
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O);
    say(!A.G.paused && A.G.cloudIs == 'ok' && !A.G.waiting, 'empty account: A plays a new town, ' + A.G.cloudIs);
    say(!acc.town(), 'an untouched new town is not sent'); grown(A); const p = build(A); await tick(12, [A], O);
    say(acc.town()?.lv == 3 && A.G.S.rev === acc.town().tag && !A.G.S.unsent, 'A sent its town, unsent ' + A.G.S.unsent);
    const B = boot(file, { name: 'B', store: {}, account: acc }); say(B.G.paused && B.G.waiting, 'B waits for the account'); await tick(3, [A, B], O);
    say(B.G.at(...p)?.k == 'well' && B.G.S.tier == 2 && !B.G.paused, 'B opened the same town'); say(open(B) == ':', 'B has no panel open ' + open(B));
    const q = build(B, 'shop'); await tick(12, [A, B], O); say(A.G.at(...q)?.k == 'shop', 'A shows what B built'); say(A.G.S.rev === B.G.S.rev, 'same copy on both');
    const n = acc.sets; await tick(600, [A, B], O); say(acc.sets == n, 'ten idle minutes: ' + (acc.sets - n) + ' writes');
    const r = build(A, 'cafe'); await tick(12, [A, B], O); say(B.G.at(...r)?.k == 'cafe', 'and back from A to B'); errs(A, B);
    B.G.S.clock += 60; B.hide(); await tick(1, [A, B], O); say(acc.log.at(-1)[0] == 'B', 'leaving sends what the town did by itself'); await tick(2, [A, B], O); say(A.G.S.rev === B.G.S.rev, 'A follows');
    B.kill(); const s = build(A, 'fountain'); await tick(12, [A], O); const B2 = boot(file, { name: 'B2', store: B.store, account: acc }); say(B2.G.at(...s) === undefined, 'B opens at once with its own copy'); await tick(3, [A, B2], O); say(B2.G.at(...s)?.k == 'fountain', 'then catches up'); errs(A, B2);
  },
  async 'old town, first visit after the update'() {
    const store = {}, o = boot(__dirname + '/base.html', { store, name: 'old' }); Object.assign(o.G.S, { tier: 3, pop: 90, sent: 40, money: 5000, clock: 3000 }); o.G.derive(); o.G.save();
    const acc = account(), A = boot(file, { name: 'A', store, account: acc }); say(!A.G.paused && A.G.S.tier == 3, 'opens at once'); await tick(4, [A], O); say(acc.town()?.lv == 4, 'goes to the account without a tap'); say(open(A) == 'panel:news', 'news is shown ' + open(A));
    const B = boot(file, { name: 'phone', store: {}, account: acc, width: 390, height: 700 }); await tick(3, [A, B], O); B.doc.byId.panel?.close(); await tick(.5, [A, B], O); say(B.G.S.tier == 3 && open(B) == ':' && B.G.S.news == B.G.NEWS, 'phone opens it, and the news counts as read once closed'); say(B.G.due() == 2, 'islands to choose on the phone ' + B.G.due());
    B.G.show('isle'); B.G.DO.settle(0); await tick(14, [A, B], O); say(A.G.ISL.length == 3 && A.G.S.isles[0].k == B.G.S.isles[0].k, 'island chosen on the phone shows on the computer'); errs(A, B);
  },
  async 'both played apart'() {
    for (const pick of ['1', '0']) {
      const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); build(A); await tick(12, [A], O); const B = boot(file, { name: 'B', store: {}, account: acc }); await tick(3, [A, B], O);
      A.kill(); const q = build(B, 'shop'); await tick(12, [B], O); B.kill();
      const A2 = boot(file, { name: 'A2', store: A.store, account: { ...acc, use: () => new Promise(() => {}), drop() {} } }); let p; for (let i = 0; i < 12; i++) p = build(A2, 'cafe'); await tick(8, [A2], O); A2.G.save(); say(A2.G.S.unsent >= 12, 'played offline ' + A2.G.S.unsent + ' steps'); A2.kill();
      const A3 = boot(file, { name: 'A3', store: A2.store, account: acc }); await tick(3, [A3], O); say(open(A3) == 'panel:two' && A3.G.paused, 'asks which town ' + open(A3));
      const html = A3.G.VIEW.two()[1]; say(/choose:1/.test(html) && /choose:0/.test(html) && !/undefined|NaN/.test(html), 'both towns are described');
      A3.doc.byId.panel.close(); await tick(1, [A3], O); say(open(A3) == 'panel:two', 'cannot be closed without an answer');
      A3.G.DO.choose(pick); await tick(14, [A3], O); const mine = A3.G.at(...p)?.k == 'cafe', theirs = A3.G.at(...q)?.k == 'shop'; say(pick == '1' ? mine : theirs, 'the chosen town is played'); say(!A3.G.paused && open(A3) == ':', 'game goes on ' + open(A3)); say(acc.town().tag == A3.G.S.rev, 'the account has it');
      const kept = JSON.parse(A3.store['suanmueang.old'] || '{}'); say(Object.values(kept.tiles || {}).some(t => t.k == (pick == '1' ? 'shop' : 'cafe')), 'the other one is kept on this device'); errs(A3);
      A3.doc.byId.menu.onclick(); say(!A3.doc.byId.undo.hidden, 'and can be opened from the menu'); A3.doc.byId.undo.onclick(); A3.doc.byId.undo.onclick(); say((pick == '1' ? A3.G.at(...q)?.k == 'shop' : A3.G.at(...p)?.k == 'cafe'), 'switching works'); await tick(14, [A3], O); say(acc.town().tag == A3.G.S.rev && !A3.G.S.unsent, 'and is sent'); errs(A3);
    }
  },
  async 'a new town on the phone before the account answers'() {
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); build(A); await tick(12, [A], O); A.kill();
    acc.never = true; const B = boot(file, { name: 'B', store: {}, account: acc }); await tick(2, [B], O); say(open(B) == 'panel:wait' && B.G.paused, 'waiting panel ' + open(B)); await tick(10, [B], O); say(B.G.cloudIs == 'slow', 'says the account cannot be reached');
    B.G.DO.begin(); await tick(5, [B], O); say(!B.G.paused && open(B) == ':', 'can start anyway'); acc.up(); await tick(3, [B], O); say(B.G.S.tier == 2, 'a brand new town gives way to the real one');
    B.kill(); acc.never = true; const C = boot(file, { name: 'C', store: {}, account: acc }); await tick(12, [C], O); C.G.DO.begin(); C.G.S.clock = 900; C.G.S.sent = 3; build(C, 'cafe'); acc.up(); await tick(3, [C], O); say(open(C) == 'panel:two', 'a town already played for a while is asked about ' + open(C)); errs(B, C);
  },
  async 'no account at all'() {
    for (const f of ['noDb', 'noUser']) { const acc = account(); acc[f] = true; const A = boot(file, { name: f, store: {}, account: acc }); await tick(3, [A], O); say(!A.G.paused && A.G.cloudIs == 'off' && open(A) == ':', f + ': plays on this device'); build(A); await tick(20, [A], O); A.G.save(); say(!acc.sets && !!A.store.suanmueang2, 'saved here only'); A.doc.byId.menu.onclick(); say(/เครื่องนี้เท่านั้น/.test(A.doc.byId.where.textContent), 'the menu says so'); errs(A); }
    const L = boot(file, { name: 'local', store: {} }); await tick(3, [L], O); say(!L.G.paused && L.G.cloudIs == 'off', 'a plain file works too'); errs(L);
  },
  async 'trouble while sending'() {
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); build(A);
    acc.fail = { code: 'unavailable', once: true, after: true }; await tick(6, [A], O); say(acc.town() && !A.G.asking && open(A) == ':', 'arrived although an error came back: no question'); await tick(40, [A], O); say(acc.town().tag == A.G.S.rev && !A.G.S.unsent, 'and settles by itself');
    build(A); acc.fail = { code: 'resource_exhausted' }; let n = acc.sets; await tick(50, [A], O); say(acc.sets - n <= 2, 'too many calls: waits, tried ' + (acc.sets - n)); acc.fail = null; await tick(120, [A], O); say(!A.G.S.unsent, 'and sends later');
    build(A); acc.down = true; n = acc.gets; await tick(120, [A], O); say(acc.gets - n < 8, 'offline: tries ' + (acc.gets - n) + ' times in two minutes'); acc.down = false; await tick(300, [A], O); say(!A.G.S.unsent, 'back online');
    build(A); acc.fail = { code: 'quota_exceeded' }; n = acc.sets; await tick(60, [A], O); say(acc.sets - n == 1 && A.G.cloudIs == 'full', 'full: stops, ' + A.G.cloudIs); A.G.save(); say(JSON.parse(A.store.suanmueang2).money > 0, 'still saved here'); errs(A);
    const acc2 = account(), B = boot(file, { name: 'B', store: {}, account: acc2 }); await tick(3, [B], O); build(B); await tick(12, [B], O); acc2.kick('revoked'); build(B); await tick(20, [B], O); say(B.G.cloudIs == 'off' && !B.G.paused, 'access withdrawn: goes on here');
    const acc3 = account(), C = boot(file, { name: 'C', store: {}, account: acc3 }); await tick(3, [C], O); build(C); await tick(12, [C], O); acc3.kick('unavailable'); await tick(40, [C], O); say(C.G.cloudIs == 'ok', 'listener is set up again'); errs(B, C);
  },
  async 'closed in the middle of sending'() {
    const acc = account({ lag: 1 }), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); build(A); A.G.S.last = now(); const p = A.G.push(); for (let i = 0; i < 200 && !acc.town(); i++) await flush(1); A.kill(); await p.catch(() => {});
    const st = { ...A.store }; const s = JSON.parse(st.suanmueang2); delete s.rev; s.rev = 0; st.suanmueang2 = JSON.stringify({ ...s, trying: s.trying || [acc.town().tag] }); const B = boot(file, { name: 'A again', store: st, account: acc }); await tick(3, [B], O); say(!B.G.asking && open(B) == ':', 'own copy is recognised'); errs(B);
  },
  async 'a very big town'() {
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); const G = A.G, S = G.S; S.tier = 200;
    for (let i = 0; i < 190; i++) { const c = G.offers(); if (!c) break; const q = c[i % 3]; S.isles.push({ k: q.k, cx: q.cx, cy: q.cy, s: q.s, n: 'เกาะ' + i }); delete S.offer; G.chart(); }
    for (const [i, o] of G.GROUND) if (!S.tiles.has(i) && o !== G.ISL[0]) S.tiles.set(i, Math.random() < .7 ? { k: 'soil', c: ['melon', 'mango', 'tea', 'yam'][Math.random() * 4 | 0], t: now() - Math.random() * 1e6 | 0 } : { k: 'house', r: Math.random() * 4 | 0, f: Math.random() * 3 | 0, xp: Math.random() * 50 | 0 });
    G.derive(); G.done?.(); build(A); const t0 = performance.now(); const text = JSON.stringify(G.pack()).length; await tick(14, [A], O); const doc = acc.town(); say(doc && doc.tag == S.rev, `${S.isles.length} islands, ${S.tiles.size} tiles, ${text} chars, sent in ${doc?.n} part(s), zipped ${doc?.z}`);
    const B = boot(file, { name: 'B', store: {}, account: acc }); await tick(4, [B], O); for (let i = 0; i < 30 && B.G.waiting; i++) { await new Promise(r => setTimeout(r, 50)); await tick(1, [B], O); } console.log('     waited', B.G.waiting, B.G.cloudIs, open(B)); say(B.G.S.tiles.size == S.tiles.size && B.G.S.isles.length == S.isles.length, 'opens whole on the other device'); errs(A, B); console.log('     real time', Math.round(performance.now() - t0), 'ms');
    build(A); for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 50)); await tick(1, [A, B], O); } say(B.G.S.rev === A.G.S.rev && !A.G.S.unsent, 'and follows changes');
  },
  async 'only looking'() { // somebody opens the page and does nothing
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(120, [A], O); say(!A.G.paused && !A.G.S.unsent, 'two minutes of looking: unsent ' + A.G.S.unsent + ', clock ' + Math.round(A.G.S.clock)); say(!acc.town(), 'nothing is sent while looking');
    A.hide(); await tick(3, [A], O); A.kill(); say(!acc.town(), 'nor when leaving'); const A2 = boot(file, { name: 'A2', store: A.store, account: acc }); await tick(60, [A2], O); say(!acc.town(), 'nor on the second visit, unsent ' + A2.G.S.unsent + ', clock ' + Math.round(A2.G.S.clock)); A2.hide(); await tick(3, [A2], O); A2.kill();
    // the real town, on another computer, is then sent without a question
    const store = {}, o = boot(__dirname + '/base.html', { store, name: 'old' }); Object.assign(o.G.S, { tier: 3, pop: 90, sent: 40, money: 5000, clock: 3000 }); o.G.derive(); o.G.save(); const B = boot(file, { name: 'B', store, account: acc }); await tick(6, [B], O); say(acc.town()?.lv == 4, 'the real town arrives'); say(!B.G.asking, 'without a question ' + open(B));
    const A3 = boot(file, { name: 'A3', store: A2.store, account: acc }); await tick(4, [A3, B], O); say(A3.G.S.tier == 3 && !A3.G.asking, 'and replaces the town nobody played ' + open(A3)); errs(A, A2, A3, B);
  },
  async 'start over'() { // the button that begins a new town, with the account in reach
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); const p = build(A); await tick(12, [A], O); const B = boot(file, { name: 'B', store: {}, account: acc }); await tick(3, [A, B], O); say(B.G.S.tier == 2, 'both have the town');
    A.doc.byId.menu.onclick(); A.doc.byId.reset.onclick(); say(A.G.S.tier == 2, 'one tap only asks'); A.doc.byId.reset.onclick(); say(A.G.S.tier == 0 && A.G.S.clock < 20, 'second tap begins a new town'); await tick(14, [A, B], O);
    say(A.G.S.tier == 0 && !A.G.asking && acc.town().lv == 1, 'the new town stays and is sent, lv ' + acc.town().lv); say(B.G.S.tier == 0 && !B.G.asking && B.G.S.rev === A.G.S.rev, 'B shows the new town too ' + open(B));
    A.kill(); const A2 = boot(file, { name: 'A2', store: A.store, account: acc }); await tick(5, [A2, B], O); say(A2.G.S.tier == 0 && open(A2) == ':', 'still new after opening again ' + open(A2)); A2.doc.byId.menu.onclick(); say(!A2.doc.byId.undo.hidden, 'the old town can be brought back');
    A2.doc.byId.undo.onclick(); A2.doc.byId.undo.onclick(); await tick(14, [A2, B], O); say(A2.G.S.tier == 2 && A2.G.at(...p)?.k == 'well' && B.G.S.tier == 2, 'and is back on both'); errs(A, A2, B);
    // the same button without a connection
    acc.down = true; A2.doc.byId.menu.onclick(); A2.doc.byId.reset.onclick(); A2.doc.byId.reset.onclick(); await tick(20, [A2], O); say(A2.G.S.tier == 0, 'offline: a new town'); acc.down = false; await tick(320, [A2, B], O); say(A2.G.S.tier == 0 && B.G.S.tier == 0 && !A2.G.asking && !B.G.asking, 'online again: it stays on both ' + open(A2) + open(B)); errs(A2, B);
  },
  async 'page updated while open'() {
    const acc = account(), A = boot(file, { name: 'A', store: {}, account: acc }); await tick(3, [A], O); grown(A); const p = build(A), data = JSON.parse(JSON.stringify(A.snapshot())); A.kill();
    const B = boot(file, { name: 'A2', store: { ...A.store }, account: acc, data }); say(B.G.at(...p)?.k == 'well', 'carries over what was not saved yet'); await tick(12, [B], O); say(acc.town()?.tag == B.G.S.rev, 'and sends it');
    const o = boot(__dirname + '/base.html', { store: {}, name: 'old', data: {} }); Object.assign(o.G.S, { tier: 2, pop: 60, sent: 20, money: 7777, clock: 900 }); o.G.save(); const od = JSON.parse(JSON.stringify(o.snapshot())); const C = boot(file, { name: 'C', store: o.store, account: account(), data: od }); say(C.G.S.tier == 2 && C.G.S.money >= 7777, 'the live version updates into this one while it is open'); errs(B, C);
  },
};
(async () => { for (const k in T) { if (only && !k.includes(only)) continue; console.log('---', k); try { await T[k](); } catch (e) { bad++; console.log('CRASH', e.stack || e); } } console.log(bad ? bad + ' problems' : 'all fine'); process.exit(0); })();
