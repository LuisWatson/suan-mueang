// Runs the real page script in Node: a stub page, a fake clock shared by any number of devices, and a fake account store.
const fs = require('fs'), vm = require('vm');
let clock = 1.8e12, jobs = [], jid = 1;
const now = () => clock;
const EXPORTS = 'S D crew sim stepCrew derive put at mine land bridge gate syncCrew cost price held CROPS GOODS FISH FACT BUILD DECOR ALL LAND TIERS EVO JOB TYPE KINDS B extras fresh formOf canEvo levelOf save load fillOrders has take payOf DO VIEW P show render act tool pick setTool settle offers due levelUp canRise setGoal askFor shape outline island ISL GROUND BRIDGE SPANS OWN chart K KX KY pack unpack plan rnd RISE earn spend growth ripe leftOf fits carry lift setDown letDown route pass think price worth bonus rank brings styled hallLook hallH nextStep pending cloudIs known asking waiting paused remote sending push beat leave back heard decide adopt choose desk moveIn home hallAt tidy cam open need plainOnes BOOK bookDone toast wildTree away unsaved newOrder makes promote floats bits tileOf fly evolve gain EV rotate turn trading newDay slots stackOf stallPrice roomOn layOut spare flow buyers buyAt market shopper serve stepBuyers dealFor trade awayMarket boatOpen docked boatNeed cargo harbour board boatDone boatAt visitPort dayNo rate waresOf NEWS view toScreen boatHit trend FORMS wanted batch forSale makeTime recipeOf VER asked brew cooking dishIn dishFor cookNext takeFood cooked awayCook awayWork headed planOf shortage advise plannedAt DUTY onDuty maySend mayLoad canGet stuck deliver inspect errand learn canMake collect readyQ held add sowFor nameAt doing hasSite QUAY PERK perk perkOf lookOf starsOf crewOf blockOf unitOf capOf tallOf titleOf tells tellsOf readyIn evolveAll turnInto swapCost standing sayReady growing panelOf BIG4 BLOCKS readyNow groupsOf highOf highOf2 more formIcon thing bigThing SP BLOCK FORM STARS WORK WARES lit EV WAS QUEUED BORN evoDraw survey plain stand zeal goalOf readyA starCount reach whereIs tip'.split(' ');

function dom(dev) {
  const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient|createPattern/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: [0, 0, 0, 0] }) : () => {}), set: (o, k, v) => (o[k] = v, true) });
  const el = id => {
    const on = {}, c = ctx();
    const e = { id, style: { setProperty() {} }, dataset: {}, children: [], classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, textContent: '', innerHTML: '', hidden: false, open: false, width: 100, height: 100, clientWidth: 100, clientHeight: 60, offsetWidth: 100, offsetHeight: 30, offsetLeft: 0, scrollLeft: 0, scrollTop: 0 };
    Object.assign(e, { on, addEventListener(k, f) { (on[k] ??= []).push(f); }, setAttribute() {}, getAttribute: () => null, append() {}, appendChild() {}, remove() {}, focus() {}, blur() {}, showModal() { e.open = true; }, close() { if (!e.open) return; e.open = false; dev.later(() => { for (const f of on.close || []) f({}); }, 0); }, getContext: () => c, querySelector: () => null, querySelectorAll: () => [], closest: () => null, contains: () => false, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 }) });
    return e;
  };
  const byId = {}, on = {};
  const document = { byId, on, getElementById: i => byId[i] ??= el(i), createElement: t => el(t), querySelector: q => q === 'dialog[open]' ? Object.values(byId).find(e => e.open) || null : null, querySelectorAll: () => [], addEventListener(k, f) { (on[k] ??= []).push(f); }, hidden: false, body: el('body'), documentElement: el('html'), activeElement: null };
  return document;
}

function boot(file, { store = {}, account = null, name = 'dev', data = undefined, width = 1200, height = 800, noHot = false } = {}) {
  const src = fs.readFileSync(file, 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
  const dev = { name, store, dead: false, errors: [], toasts: [], frames: null };
  dev.later = (f, ms = 0, every = 0) => { const id = jid++; jobs.push({ id, at: clock + Math.max(0, ms), f, every, dev }); return id; };
  const box = {
    console, Math, JSON, Promise, Blob, Response, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, Uint8Array, Uint8ClampedArray, Int16Array, Int32Array, Float32Array, atob, btoa, queueMicrotask,
    document: dom(dev), innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    performance: { now: () => clock - 1.8e12 }, on: {},
    addEventListener(k, f) { (box.on[k] ??= []).push(f); },
    requestAnimationFrame: f => { dev.frames = f; return 0; }, cancelAnimationFrame() {},
    setTimeout: (f, ms) => dev.later(f, ms), clearTimeout: id => { jobs = jobs.filter(j => j.id !== id); },
    setInterval: (f, ms) => dev.later(f, ms, ms), clearInterval: id => { jobs = jobs.filter(j => j.id !== id); },
    Path2D: class { moveTo() {} lineTo() {} quadraticCurveTo() {} arc() {} ellipse() {} closePath() {} rect() {} addPath() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    reportError: e => dev.errors.push(e),
  };
  box.window = box; box.globalThis = box; box.self = box;
  if (account) box.claude = { use: n => account.use(n, dev) };
  if (data !== undefined || !noHot && account) (box.claude ??= {}).hot = { ready: f => f(data ?? {}), snapshot: f => { dev.snapshot = f; } };
  vm.createContext(box);
  const cut = src.lastIndexOf('}');
  const g = EXPORTS.map(k => `get ${k}(){return typeof ${k}=='undefined'?undefined:${k}},set ${k}(v){${k}=v}`).join(',\n');
  vm.runInContext('Date.now=()=>__now();', Object.assign(box, { __now: now }));
  vm.runInContext(src.slice(0, cut) + `\nglobalThis.G={${g.replace(/,?set (\w+)\(v\)\{\1=v\}/g, (m, k) => ['S', 'crew', 'P', 'tool', 'paused', 'cloudIs', 'lastSim', 'tax', 'carry', 'FORM', 'STARS', 'WORK', 'WARES', 'lit'].includes(k) ? `,set ${k}(v){${k}=v}` : '').replace(/,\s*,/g, ',')}};\n` + src.slice(cut), box, { filename: name + '.js' });
  dev.G = box.G; dev.box = box; dev.doc = box.document;
  dev.hide = () => { box.document.hidden = true; for (const f of box.document.on.visibilitychange || []) f({}); };
  dev.showUp = () => { box.document.hidden = false; for (const f of box.document.on.visibilitychange || []) f({}); };
  dev.due = () => { const l = jobs.filter(j => j.at <= clock && !j.every && j.dev === dev); if (l.length) { jobs = jobs.filter(j => !l.includes(j)); for (const j of l) j.f(); } }; // what setTimeout has waiting
  dev.kill = () => { dev.dead = true; jobs = jobs.filter(j => j.dev !== dev); account?.drop(dev); };
  return dev;
}
const flush = async (n = 40) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
// moves time on, running every device's timers; workers walk in steps of a tenth of a second
async function tick(sec, devs = [], { step = 100, crew = true } = {}) {
  const end = clock + sec * 1000;
  while (clock < end) {
    clock = Math.min(end, clock + step);
    if (crew) for (const d of devs) if (!d.dead && !d.G.paused) { d.G.stepCrew(step / 1000); d.G.stepBuyers?.(step / 1000); }
    for (let guard = 0; guard < 500; guard++) {
      const j = jobs.filter(j => j.at <= clock).sort((a, b) => a.at - b.at)[0]; if (!j) break;
      if (j.every) j.at = clock + j.every; else jobs = jobs.filter(q => q !== j);
      try { j.f(); } catch (e) { j.dev.errors.push(e); }
    }
    if (devs.some(d => d.box.claude?.use)) await flush(3);
  }
}
// moves time on without promises, much faster
function run(sec, dev, step = 100) {
  const n = Math.round(sec * 1000 / step), sim = Math.round(500 / step);
  for (let i = 0; i < n; i++) {
    clock += step; dev.G.stepCrew(step / 1000); dev.G.stepBuyers?.(step / 1000); if (i % sim == sim - 1) dev.G.sim();
    if (i % 20 == 19) { const due = jobs.filter(j => j.at <= clock && !j.every && j.dev === dev); if (due.length) { jobs = jobs.filter(j => !due.includes(j)); for (const j of due) j.f(); } }
  }
}

// the account's store: documents by path, each with listeners
function account({ lag = 1 } = {}) {
  const docs = new Map(), subs = new Set(), a = { docs, down: false, fail: null, sets: 0, gets: 0, noUser: false, noDb: false, mute: false, never: false, log: [] };
  const wait = async () => { for (let i = 0; i < lag; i++) await new Promise(r => setImmediate(r)); };
  const snapOf = (p, extra = {}) => { const v = docs.get(p); return Object.freeze({ id: p.split('/').pop(), exists: v !== undefined, data: () => v === undefined ? undefined : JSON.parse(v), metadata: { fromCache: false, hasPendingWrites: false, ...extra } }); };
  const tell = (p, from) => { for (const s of subs) if (s.p === p && !s.dev.dead && !a.mute) (async () => { if (s.dev === from) s.next(snapOf(p, { hasPendingWrites: true })); await wait(); if (subs.has(s) && !s.dev.dead) s.next(snapOf(p)); })(); };
  const ref = (p, dev) => ({
    path: p, id: p.split('/').pop(),
    async get() { a.gets++; await wait(); if (a.down) throw { code: 'unavailable', message: '' }; return snapOf(p); },
    async set(v) {
      a.sets++; a.log.push([dev.name, p.split('/').slice(3).join('/'), v.tag]); await wait();
      if (a.fail) { const f = a.fail; if (f.once) a.fail = null; if (f.after) { docs.set(p, JSON.stringify(v)); } throw { code: f.code, message: '' }; }
      if (a.down) throw { code: 'unavailable', message: '' };
      const s = JSON.stringify(v); if (Buffer.byteLength(s) > 256 * 1024) throw { code: 'invalid_argument', message: 'too big ' + s.length };
      docs.set(p, s); tell(p, dev);
    },
    onSnapshot(next, error) {
      const s = { p, next, error, dev }; subs.add(s);
      (async () => { await wait(); if (a.down || a.never) { s.waiting = true; return; } if (subs.has(s) && !dev.dead) { next(snapOf(p, { fromCache: true })); next(snapOf(p)); } })();
      return () => subs.delete(s);
    },
    collection: q => col(p + '/' + q, dev),
  });
  const col = (p, dev) => { if (p.split('/').length % 2 == 0) throw new TypeError('collection path ' + p); return { path: p, doc: id => { const q = p + '/' + id; if (q.split('/').length % 2) throw new TypeError('doc path ' + q); if (!q.split('/').every(s => /^[\w\-.~:@+]+$/.test(s))) throw new TypeError('bad path ' + q); return ref(q, dev); } }; };
  a.up = () => { a.down = false; a.never = false; for (const s of subs) if (s.waiting) { s.waiting = false; s.next(snapOf(s.p)); } };
  a.drop = dev => { for (const s of [...subs]) if (s.dev === dev) subs.delete(s); };
  a.kick = code => { for (const s of [...subs]) { subs.delete(s); s.error({ code }); } };
  a.use = async (n, dev) => { await wait(); if (n == 'user') return a.noUser ? null : { id: async () => 'u_1' }; if (n == 'db') return a.noDb ? null : { collection: p => col(p, dev), doc: p => ref(p, dev) }; return null; };
  a.town = () => { const v = docs.get('data/users/u_1/town'); return v && JSON.parse(v); };
  return a;
}
module.exports = { boot, tick, run, flush, account, now, skip: s => { clock += s * 1000; } };
