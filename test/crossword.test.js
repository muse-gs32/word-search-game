// Crossword core tests: node test/crossword.test.js
const C = require('../printable/js/crossword.js');
const fs = require('fs');
let fail = 0;
const html = fs.readFileSync(__dirname + '/../printable/crossword-generator.html', 'utf8');
const PRESETS = eval('(' + html.match(/var PRESETS = (\{[\s\S]*?\n  \});/)[1] + ')');
for (const theme of Object.keys(PRESETS)) for (const lang of ['en', 'zh']) {
  const entries = PRESETS[theme][lang].map(p => ({ word: C.normalizeWord(p[0]), clue: p[1] }));
  let best = 0;
  for (let i = 0; i < 10; i++) {
    const r = C.generateCrossword(entries);
    if (!C.verifyCrossword(r)) { console.log('VERIFY FAIL', theme, lang); fail++; }
    best = Math.max(best, r.placed.length);
  }
  console.log(theme, lang, 'words', entries.length, 'best placed', best);
  if (best < entries.length * 0.75) { console.log('LOW PLACEMENT', theme, lang); fail++; }
}
const e = C.parseEntries('SANTA | clue\ntree - green\nBELL: jingles\nJUSTWORD\nSANTA | dup\nA | short');
if (e.length !== 4) { console.log('PARSE FAIL', e); fail++; }
console.log(fail ? 'FAIL ' + fail : 'ALL OK');
process.exit(fail ? 1 : 0);
