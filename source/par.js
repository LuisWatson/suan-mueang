// runs a test script once per case, all at the same time, and prints the results in order
const { execFile } = require('child_process');
const [, , script, file, ...cases] = process.argv, t0 = Date.now();
Promise.all(cases.map(c => new Promise(r => execFile('node', [script, file, ...c.split('|')], { cwd: __dirname, timeout: 110000, maxBuffer: 1e8 }, (e, out, err) => r(out + err + (e && e.killed ? '\nTIMED OUT ' + c : '')))))).then(a => { console.log(a.join('')); console.log('took', ((Date.now() - t0) / 1000).toFixed(1), 's'); });
