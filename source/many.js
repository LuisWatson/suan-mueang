// runs one case of a script many times at once and shows only what failed
const { execFile } = require('child_process');
const [, , script, file, part, n = '8'] = process.argv;
Promise.all(Array.from({ length: +n }, () => new Promise(r => execFile('node', [script, file, part], { cwd: __dirname, timeout: 110000, maxBuffer: 1e8 }, (e, out, err) => r(out + err))))).then(a => { a.forEach((o, i) => { const l = o.split('\n'); const bad = l.findIndex(x => x.startsWith('FAIL')); console.log('run', i, l.filter(x => / ok \d+ FAIL/.test(x)).join(' ')); if (bad >= 0) console.log(l.slice(bad, bad + 32).join('\n')); }); });
