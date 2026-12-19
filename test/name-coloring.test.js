const assert = require('assert');
const NC = require('../printable/js/name-coloring.js');
let n = 0;
function eq(a, b, m) { assert.deepStrictEqual(a, b, m); n++; }
// case modes
eq(NC.applyCase('emma rose', 'title'), 'Emma Rose');
eq(NC.applyCase("mary-jane o'neil", 'title'), "Mary-Jane O'Neil");
eq(NC.applyCase('Emma', 'upper'), 'EMMA');
eq(NC.applyCase('EMMA', 'lower'), 'emma');
eq(NC.applyCase('糯糯', 'upper'), '糯糯');
eq(NC.applyCase('  a   b  ', 'asis'), 'a b');
eq(NC.cleanText('x'.repeat(40)).length, 20);
// width: CJK double
eq(NC.widthOf('Emma'), 5.1); assert(NC.widthOf('WWW')>4.5); n++; eq(NC.applyCase('McDonald','title'),'McDonald'); eq(NC.widthOf('糯糯'), 4); eq(NC.widthOf('A糯'), 3);
// splitLines
eq(NC.splitLines('', 'wrap'), []);
eq(NC.splitLines('Emma', 'wrap'), ['Emma']);
eq(NC.splitLines('Emma Rose', 'wrap'), ['Emma', 'Rose']);
eq(NC.splitLines('Emma Rose', 'line'), ['Emma Rose']);
eq(NC.splitLines('Emma Rose', 'stack'), ['E', 'm', 'm', 'a', 'R', 'o', 's', 'e']);
eq(NC.splitLines('糯糯', 'stack'), ['糯', '糯']);
eq(NC.splitLines('Alexandrina', 'wrap'), ['Alexandrina']);
// font sizing: shorter name => bigger; always in range
assert(NC.fontCqw(['Al']) > NC.fontCqw(['Alexandra'])); n++;
for (const s of ['A', 'Emma', 'Alexandrina', '糯糯糯糯糯糯糯糯']) {
  const f = NC.fontCqw(NC.splitLines(s, 'wrap'));
  assert(f >= 2.5 && f <= 48, s + ' ' + f); n++;
}
assert(NC.fontCqw(['E', 'm', 'm', 'a']) <= 76 / 4 + 0.001); assert(NC.fontCqw(Array(20).fill('字'))*20*1.12 < 110); n++; assert(NC.fontCqw(['WWW'])*NC.widthOf('WWW')*0.62 < 100); n++; n++;
// borders
eq(NC.borderRow('none', 14), '');
eq(NC.borderRow('bogus', 14), '');
for (const t of ['stars', 'hearts', 'christmas', 'birthday']) {
  const row = NC.borderRow(t, 14).split(' ');
  eq(row.length, 14);
  row.forEach((g) => assert(NC.THEMES[t].includes(g))); n++;
}
eq(NC.borderRow('stars', 100).split(' ').length, 24);
eq(NC.borderRow('stars', 1).split(' ').length, 4);
// stroke + escaping
eq(NC.strokeEm('thick'), 0.032); eq(NC.strokePx('thin'), 2); eq(NC.strokePx('thick'), 5.5); eq(NC.strokePx('x'), 3.5);
eq(NC.escapeHtml('<img src=x onerror="1">'),
  '&lt;img src=x onerror=&quot;1&quot;&gt;');
const html = require('fs').readFileSync(__dirname + '/../printable/name-coloring-generator.html', 'utf8');
assert(html.includes('NC.strokeEm')); n++;
assert(!html.includes('NC.strokePx')); n++;
assert(html.includes('clamp(1.2px')); n++;
console.log('name-coloring: ' + n + ' checks passed');
