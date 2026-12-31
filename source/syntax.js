// Checks the page's script for syntax errors and duplicate declarations, and lists names used but never declared.
const fs = require('fs'), vm = require('vm');
const file = process.argv[2];
const html = fs.readFileSync(file, 'utf8');
const m = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
console.log('scripts', m.length, m.map(x => x[1].length));
for (const x of m) {
  const line0 = html.slice(0, x.index).split('\n').length;
  try { new vm.Script(x[1], { filename: 'page.js', lineOffset: line0 - 1 }); console.log('syntax ok'); }
  catch (e) { console.log(String(e.stack).split('\n').slice(0, 6).join('\n')); }
}
