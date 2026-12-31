// how fast levels go by: several plays of the bot for each page at once, only the last lines
//   node pace.js LEVEL STYLE PLAYS FILE [FILE...]
const { execFile } = require('child_process');
const [, , level, style, plays, ...files] = process.argv;
for (const f of files) Promise.all(Array.from({ length: +plays }, () => new Promise(r => execFile('node', ['t4.js', f, level, style], { cwd: __dirname, timeout: 100000, maxBuffer: 1e8 }, (e, out, err) => r((out + err).split('\n').filter(l => /^reached|rror/.test(l)).join('\n').slice(0, 260) || 'no end'))))).then(a => console.log(f + '\n' + a.join('\n')));
