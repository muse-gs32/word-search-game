const assert = require('assert');
const CT = require('../printable/js/certificates.js');
let n = 0;
function eq(a, b, m) { assert.deepStrictEqual(a, b, m); n++; }
// parsing: blank lines skipped, trimming, duplicates kept, cap
eq(CT.parseNames('Emma Wilson\n\n  Liam Chen  \n王小明\n'), ['Emma Wilson', 'Liam Chen', '王小明']);
eq(CT.parseNames(''), []);
eq(CT.parseNames('  \n\n'), []);
eq(CT.parseNames('Sam\nSam'), ['Sam', 'Sam']);
eq(CT.parseNames(Array(100).fill('Kid').join('\n')).length, CT.MAX_NAMES);
eq(CT.parseNames('x'.repeat(200))[0].length, CT.MAX_NAME);
eq(CT.parseNames('a\r\nb'), ['a', 'b']);
// presets: every preset has en+zh title; non-custom has a reason
for (const [key, p] of Object.entries(CT.PRESETS)) {
  assert(p.en.title && p.zh.title, key); n++;
  if (key !== 'custom') { assert(p.en.reason && p.zh.reason, key); n++; }
}
eq(CT.preset('star', 'zh').title, '明星学员');
eq(CT.preset('bogus', 'en'), CT.PRESETS.achievement.en);
eq(CT.preset('reading', 'fr'), CT.PRESETS.reading.en);
// width units: CJK double
eq(CT.widthUnits('abc'), 3);
eq(CT.widthUnits('王小明'), 6);
eq(CT.widthUnits('Li 王'), 5);
eq(CT.widthUnits(''), 0);
// name size shrinks as names grow, never grows back
const sizes = ['cert-name-xl', 'cert-name-lg', 'cert-name-md', 'cert-name-sm'];
let last = 0;
for (let len = 1; len <= 60; len++) {
  const idx = sizes.indexOf(CT.nameSizeClass('a'.repeat(len)));
  assert(idx >= last, 'monotonic at ' + len); n++;
  last = idx;
}
eq(CT.nameSizeClass('王小明'), 'cert-name-xl');
eq(CT.nameSizeClass(''), 'cert-name-xl');
// title size
eq(CT.titleSizeClass('Star Student'), 'cert-title-lg');
eq(CT.titleSizeClass('Certificate of Participation'), 'cert-title-lg');
eq(CT.titleSizeClass('x'.repeat(60)), 'cert-title-sm');
// escaping
eq(CT.escapeHtml('<img src=x onerror="1">'), '&lt;img src=x onerror=&quot;1&quot;&gt;');
eq(CT.escapeHtml("a'b&c"), 'a&#39;b&amp;c');
// clean collapses whitespace and caps
eq(CT.clean('  a   b\n c ', 160), 'a b c');
eq(CT.clean(null), '');
console.log('certificates.test.js: ' + n + ' checks passed');
