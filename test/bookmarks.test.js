// Tests for printable/js/bookmarks.js — run: node test/bookmarks.test.js
'use strict';
const assert = require('assert');
const BM = require('../printable/js/bookmarks.js');
let n = 0;
function eq(a, b, msg) { assert.deepStrictEqual(a, b, msg); n++; }

// parseNames: blanks skipped, dupes kept, whitespace collapsed, capped
eq(BM.parseNames('Emma Wilson\n\nLiam Chen\n王小明\n'), ['Emma Wilson', 'Liam Chen', '王小明']);
eq(BM.parseNames('  A   B  \r\nA B'), ['A B', 'A B']);
eq(BM.parseNames(''), []);
eq(BM.parseNames(null), []);
eq(BM.parseNames(Array.from({length: 50}, (_, i) => 'Kid' + i).join('\n')).length, 40);
eq(BM.parseNames('x'.repeat(60))[0].length, 40);

// expand: copies 1/2/4, invalid falls back to 1, empty = blank sheet
eq(BM.expand(['A', 'B'], 1), ['A', 'B']);
eq(BM.expand(['A', 'B'], 2), ['A', 'A', 'B', 'B']);
eq(BM.expand(['A'], 4), ['A', 'A', 'A', 'A']);
eq(BM.expand(['A'], 3), ['A']);
eq(BM.expand([], 4), [null, null, null, null]);
eq(BM.expand([], 1), [null, null, null, null]);

// chunkPages: 4 per sheet, last sheet partial, empty safe
eq(BM.chunkPages([1, 2, 3, 4, 5]).map(p => p.length), [4, 1]);
eq(BM.chunkPages(Array.from({length: 40}, (_, i) => i)).length, 10);
eq(BM.chunkPages([]), [[null, null, null, null]]);
// every expanded list paginates without loss
for (const names of [1, 3, 7, 40]) {
  for (const copies of [1, 2, 4]) {
    const list = BM.expand(Array.from({length: names}, (_, i) => 'N' + i), copies);
    const flat = BM.chunkPages(list).flat();
    eq(flat, list);
  }
}

// widthUnits: CJK double
eq(BM.widthUnits('Emma'), 4);
eq(BM.widthUnits('王小明'), 6);
eq(BM.widthUnits('Li 李'), 5);
eq(BM.widthUnits(''), 0);

// nameSizeClass: monotonic shrink with width
const order = ['bm-name-xl', 'bm-name-lg', 'bm-name-md', 'bm-name-sm'];
let prev = 0;
for (let w = 1; w <= 40; w++) {
  const idx = order.indexOf(BM.nameSizeClass('a'.repeat(w)));
  assert(idx >= prev, 'size class must not grow at width ' + w); n++;
  prev = idx;
}
eq(BM.nameSizeClass('王小明'), 'bm-name-xl');
eq(BM.nameSizeClass('Alexander Hamilton'), 'bm-name-sm');

// symbol: filled vs hollow, unknown theme falls back
eq(BM.symbol('stars', 'color'), '★');
eq(BM.symbol('stars', 'coloring'), '☆');
eq(BM.symbol('hearts', 'coloring'), '♡');
eq(BM.symbol('nope', 'color'), '★');
for (const t of Object.keys(BM.THEMES)) {
  assert(BM.symbol(t, 'color') && BM.symbol(t, 'coloring'), t); n++;
}

// escapeHtml / clean
eq(BM.escapeHtml('<b>"A"&\'B\'</b>'), '&lt;b&gt;&quot;A&quot;&amp;&#39;B&#39;&lt;/b&gt;');
eq(BM.clean('  a\n b\tc ', 80), 'a b c');
eq(BM.clean(null), '');

// default messages present both languages
assert(BM.DEFAULT_MESSAGE.en && BM.DEFAULT_MESSAGE.zh); n++;

console.log('bookmarks.test.js: ' + n + ' checks passed');
