// first smoke test: starts a new town, checks shapes, lets it run
const { boot, run, tick } = require('./rig.js');
const file = process.argv[2];
(async () => {
  const d = boot(file, { name: 'a' }), G = d.G;
  console.log('fresh', G.S.tiles.size, 'tiles', G.S.money, 'money', 'tier', G.S.tier, 'islands', G.ISL.length);
  let bad = 0, min = 999, max = 0;
  for (let s = 0; s < 4000; s++) {
    const m = G.shape(s * 7919 + 13), n = m.flat().reduce((a, b) => a + b, 0), o = G.outline((x, y) => x >= 0 && y >= 0 && x < 12 && y < 12 && !!m[y][x], 0, 0, 12, 12);
    min = Math.min(min, n); max = Math.max(max, n); if (!o.loop) bad++;
  }
  console.log('shapes: broken outlines', bad, 'land', min, 'to', max);
  run(120, d);
  console.log('after 2 min', G.S.money, 'pop', G.S.pop, 'errors', d.errors.length);
  await tick(3, [d]);
  if (d.errors.length) console.log(d.errors[0].stack);
})().catch(e => console.log(e.stack));
