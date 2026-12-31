// everything the live version knows must exist in the new one with the same numbers
const { boot } = require('./rig.js');
const a = boot(__dirname + '/base.html', { name: 'base' }).G, b = boot(process.argv[2], { name: 'next' }).G;
for (const t of ['CROPS', 'GOODS', 'FISH', 'ALL', 'BUILD', 'DECOR', 'JOB', 'EVO', 'FACT']) {
  const x = a[t], y = b[t]; let n = 0;
  for (const k in x) { n++; if (!(k in y)) { console.log(t, 'missing', k); continue; } if (t == 'FACT') { for (const r of x[k]) if (!y[k].some(q => JSON.stringify(q) == JSON.stringify(r))) console.log('recipe differs', k, r); continue; } if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) console.log(t, k, 'changed', JSON.stringify(x[k]), JSON.stringify(y[k])); }
  console.log(t, 'old', n, 'new', Object.keys(y).length, 'added', Object.keys(y).filter(k => !(k in x)).join(' '));
}
console.log(Object.keys(a.DECOR).join(' ')); console.log(Object.entries(a.FACT).map(([k, v]) => k + ':' + v.map(r => r[0])).join(' | '));
for (const c in b.CROPS) if (b.CROPS[c].isle && b.TYPE[b.CROPS[c].isle].crop != c) console.log('crop and island disagree', c);
for (const c in b.GOODS) if (b.GOODS[c].isle && b.TYPE[b.GOODS[c].isle].good != c) console.log('good and island disagree', c);
for (const c in b.GOODS) if (!Object.values(b.FACT).flat().some(r => r[0] == c) && !['egg', 'milk', 'wood', 'wool'].includes(c)) console.log('nobody makes', c);
for (const k in b.FACT) for (const [g, w, s] of b.FACT[k]) { const v = Object.entries(w).reduce((n, [c, m]) => n + m * (b.CROPS[c]?.sell || b.GOODS[c]?.v), 0); console.log(k, g, 'inputs worth', v, 'sells', b.GOODS[g].v, 'x' + (b.GOODS[g].v / v).toFixed(2), s + 's', 'gain a second', ((b.GOODS[g].v - v) / s).toFixed(1)); }
