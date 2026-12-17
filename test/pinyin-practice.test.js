const assert = require('assert');
const PP = require('../printable/js/pinyin-practice.js');

let checked = 0;
function eqList(actual, expected, label) {
  assert.deepStrictEqual(actual, expected, label);
  assert.strictEqual(new Set(actual).size, actual.length, label + ' has duplicates');
  checked += actual.length;
}

// 声母 23, exact standard order.
eqList(PP.SHENGMU,
  'b p m f d t n l g k h j q x zh ch sh r z c s y w'.split(' '), 'shengmu');
assert.strictEqual(PP.SHENGMU.length, 23);

// 韵母 24 = 单 6 + 复 9 + 前鼻 5 + 后鼻 4, exact standard order.
eqList(PP.YUNMU.single, 'a o e i u ü'.split(' '), 'yunmu single');
eqList(PP.YUNMU.compound, 'ai ei ui ao ou iu ie üe er'.split(' '), 'yunmu compound');
eqList(PP.YUNMU.frontNasal, 'an en in un ün'.split(' '), 'yunmu frontNasal');
eqList(PP.YUNMU.backNasal, 'ang eng ing ong'.split(' '), 'yunmu backNasal');
assert.deepStrictEqual(
  PP.YUNMU_GROUPS.map(g => PP.YUNMU[g].length), [6, 9, 5, 4]);
const yunmuRows = PP.buildRows('yunmu');
assert.strictEqual(yunmuRows.length, 24);
eqList(yunmuRows.map(r => r.text),
  [].concat(PP.YUNMU.single, PP.YUNMU.compound,
            PP.YUNMU.frontNasal, PP.YUNMU.backNasal), 'yunmu all');

// 整体认读音节 16, exact standard order.
eqList(PP.ZHENGTI,
  'zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying'.split(' '), 'zhengti');
assert.strictEqual(PP.ZHENGTI.length, 16);

// 声调: four tones on each single final, exact marks.
assert.deepStrictEqual(PP.TONES.a, ['ā', 'á', 'ǎ', 'à']);
assert.deepStrictEqual(PP.TONES.o, ['ō', 'ó', 'ǒ', 'ò']);
assert.deepStrictEqual(PP.TONES.e, ['ē', 'é', 'ě', 'è']);
assert.deepStrictEqual(PP.TONES.i, ['ī', 'í', 'ǐ', 'ì']);
assert.deepStrictEqual(PP.TONES.u, ['ū', 'ú', 'ǔ', 'ù']);
assert.deepStrictEqual(PP.TONES['ü'], ['ǖ', 'ǘ', 'ǚ', 'ǜ']);
const toneRows = PP.buildRows('tones');
assert.strictEqual(toneRows.length, 24);
assert.strictEqual(new Set(toneRows.map(r => r.text)).size, 24);
checked += toneRows.length;

// 四线三格占位: every pinyin letter (ü, no v), full classification.
const EXPECTED_CELL = {};
'b d f h i k l t ü'.split(' ').forEach(c => { EXPECTED_CELL[c] = 'upper-middle'; });
'a c e m n o r s u w x z'.split(' ').forEach(c => { EXPECTED_CELL[c] = 'middle'; });
'g p q y'.split(' ').forEach(c => { EXPECTED_CELL[c] = 'middle-lower'; });
EXPECTED_CELL.j = 'all';
assert.strictEqual(Object.keys(EXPECTED_CELL).length, 26);
assert.deepStrictEqual(PP.CELL, EXPECTED_CELL);
Object.keys(EXPECTED_CELL).forEach(c => {
  assert.strictEqual(PP.cellOf(c), EXPECTED_CELL[c], 'cellOf ' + c);
  checked++;
});
// Spot checks named in the spec, plus syllable unions.
assert.strictEqual(PP.cellOf('b'), 'upper-middle');
assert.strictEqual(PP.cellOf('f'), 'upper-middle');
assert.strictEqual(PP.cellOf('p'), 'middle-lower');
assert.strictEqual(PP.cellOf('j'), 'all');
assert.strictEqual(PP.cellOf('a'), 'middle');
assert.strictEqual(PP.cellOf('zh'), 'upper-middle');   // z 中格 + h 上中格
assert.strictEqual(PP.cellOf('ang'), 'middle-lower');  // g reaches down
assert.strictEqual(PP.cellOf('ying'), 'all');          // y/g down, i dot up
assert.strictEqual(PP.cellOf('ā'), 'middle');          // toned vowel = base
assert.strictEqual(PP.cellOf('ǜ'), 'upper-middle');
assert.strictEqual(PP.cellOf(''), 'middle');
checked += 11;

// Practice rows carry text + cell, counts follow the tables.
assert.strictEqual(PP.buildRows('shengmu').length, 23);
assert.strictEqual(PP.buildRows('zhengti').length, 16);
PP.buildRows('shengmu').concat(yunmuRows, PP.buildRows('zhengti'), toneRows)
  .forEach(r => { assert.strictEqual(r.cell, PP.cellOf(r.text)); checked++; });

// Reference tables: sections and totals.
const tShengmu = PP.buildTable('table-shengmu');
assert.strictEqual(tShengmu.length, 1);
assert.strictEqual(tShengmu[0].items.length, 23);
const tYunmu = PP.buildTable('table-yunmu');
assert.deepStrictEqual(tYunmu.map(s => s.key),
  ['single', 'compound', 'frontNasal', 'backNasal']);
assert.deepStrictEqual(tYunmu.map(s => s.items.length), [6, 9, 5, 4]);
const tZhengti = PP.buildTable('table-zhengti');
assert.strictEqual(tZhengti[0].items.length, 16);
checked += 23 + 24 + 16;

// Custom input: whitespace split, letters + tone marks only, junk dropped.
assert.deepStrictEqual(PP.parseCustom('ma mā  ni3 hao!'), ['ma', 'mā', 'ni', 'hao']);
assert.deepStrictEqual(PP.parseCustom('<script>alert(1)</script>'),
  ['scriptal']);  // punctuation/digits dropped, capped at 8 chars
assert.deepStrictEqual(PP.parseCustom('  LÜ  ǜ '), ['lü', 'ǜ']);
assert.deepStrictEqual(PP.parseCustom(''), []);
assert.deepStrictEqual(PP.parseCustom(null), []);
assert.strictEqual(PP.parseCustom('a '.repeat(60)).length, 40);
assert.strictEqual(PP.parseCustom('abcdefghij')[0], 'abcdefgh');
const customRows = PP.buildRows('custom', 'ba pa ma');
assert.deepStrictEqual(customRows.map(r => r.text), ['ba', 'pa', 'ma']);
checked += 8;

// XSS escaping.
assert.strictEqual(PP.escapeHtml('<a href="x">&\'</a>'),
  '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
assert.strictEqual(PP.escapeHtml('mā'), 'mā');
checked += 2;

console.log(`pinyin-practice: ${checked} syllables/cells verified OK`);
