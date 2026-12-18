const assert = require('assert');
const NT = require('../printable/js/name-tracing.js');
let checked = 0;
// clean / case
assert.strictEqual(NT.cleanText('  Emma   Lopez '), 'Emma Lopez');
assert.strictEqual(NT.cleanText('x'.repeat(40)).length, NT.MAX_LEN);
assert.strictEqual(NT.applyCase('emma lopez', 'title'), 'Emma Lopez');
assert.strictEqual(NT.applyCase("mary-kate o'brien", 'title'), "Mary-Kate O'Brien");
assert.strictEqual(NT.applyCase('Emma', 'upper'), 'EMMA');
assert.strictEqual(NT.applyCase('EMMA', 'lower'), 'emma');
assert.strictEqual(NT.applyCase('McEmma', 'asis'), 'McEmma');
assert.strictEqual(NT.applyCase('糯糯', 'upper'), '糯糯');
checked += 8;
// width: CJK double
assert.strictEqual(NT.widthOf('Emma'), 4);
assert.strictEqual(NT.widthOf('糯糯'), 4);
assert.strictEqual(NT.widthOf('Ali 阿栗'), 8);
checked += 3;
// repeat across row fits cells, at least once, capped
for (const size of Object.keys(NT.CELLS)) {
  for (const name of ['A', 'Emma', 'Emma Lopez', '糯糯', 'Alexander Christopher', 'x'.repeat(24)]) {
    const line = NT.repeatAcross(name, size);
    assert(line.startsWith(name), size + ' ' + name);
    if (NT.widthOf(name) <= NT.CELLS[size]) {
      assert(NT.widthOf(line) <= NT.CELLS[size], size + ' overflow: ' + line);
    }
    assert(line.split('  ').length <= 6);
    checked++;
  }
}
assert.strictEqual(NT.repeatAcross('', 'large'), '');
assert.strictEqual(NT.repeatAcross('Emma', 'bogus'), NT.repeatAcross('Emma', 'medium'));
// rows: model + fading trace + blank; opacity strictly decreases
const rows = NT.buildRows('emma', { caseMode: 'title', size: 'large', traceRows: 4, blankRows: 2 });
assert.strictEqual(rows.length, 7);
assert.deepStrictEqual(rows.map(r => r.kind),
  ['model', 'trace', 'trace', 'trace', 'trace', 'blank', 'blank']);
assert(rows[0].text.startsWith('Emma'));
assert.strictEqual(rows[0].opacity, 1);
for (let i = 2; i <= 4; i++) assert(rows[i].opacity < rows[i - 1].opacity, 'fade ' + i);
assert.strictEqual(rows[5].text, '');
checked += 6;
// clamps + empty
assert.strictEqual(NT.buildRows('Emma', { traceRows: 99, blankRows: 99 }).length, 1 + 8 + 3);
assert.strictEqual(NT.buildRows('Emma', { traceRows: 0, blankRows: -1 }).length, 1 + 1 + 0);
assert.deepStrictEqual(NT.buildRows('   ', {}), []);
assert.strictEqual(NT.buildRows('Emma', {}).length, 1 + 4 + 1);
assert.strictEqual(NT.escapeHtml('<x>'), '&lt;x&gt;');
checked += 5;
// fade: at least 3 grey levels by default, lightest still printable
const fade = NT.buildRows('Emma', {}).filter(r => r.kind === 'trace').map(r => r.opacity);
assert(fade.length >= 3 && new Set(fade).size === fade.length);
assert(fade[fade.length - 1] >= 0.2, 'lightest trace too faint: ' + fade);
checked += 2;
// script detection: English vs Chinese vs mixed, manual override
assert.strictEqual(NT.detectScript('Emma Lopez'), 'en');
assert.strictEqual(NT.detectScript('王小明'), 'zh');
assert.strictEqual(NT.detectScript('糯糯'), 'zh');
assert.strictEqual(NT.detectScript('Ali 阿栗'), 'en');
assert.strictEqual(NT.detectScript(''), 'en');
assert.strictEqual(NT.resolveScript('王小明', 'en'), 'en');
assert.strictEqual(NT.resolveScript('Emma', 'zh'), 'zh');
assert.strictEqual(NT.resolveScript('王小明', 'auto'), 'zh');
checked += 8;
// roster: one name per line = one page each; blanks dropped, capped
assert.deepStrictEqual(NT.parseNames('Emma\n\n 糯糯 \nAli\r\n'), ['Emma', '糯糯', 'Ali']);
assert.deepStrictEqual(NT.parseNames('   \n\n'), []);
assert.deepStrictEqual(NT.parseNames(''), []);
assert.strictEqual(NT.parseNames(Array(40).fill('Emma').join('\n')).length, NT.MAX_NAMES);
assert.strictEqual(NT.parseNames('x'.repeat(40))[0].length, NT.MAX_LEN);
checked += 5;
// 田字格 cells: name repeated with a gap, exact row length
assert.deepStrictEqual(NT.cellChars('王小明', 8),
  ['王', '小', '明', '', '王', '小', '明', '']);
assert.deepStrictEqual(NT.cellChars('糯糯', 4), ['糯', '糯', '', '']);
assert.deepStrictEqual(NT.cellChars('王小明', 10),
  ['王', '小', '明', '', '王', '小', '明', '', '', '']); // no half name
assert.deepStrictEqual(NT.cellChars('', 8), []);
assert.deepStrictEqual(NT.cellChars('Emma', 0), []);
checked += 4;
// escaping: user input can never inject markup
assert.strictEqual(NT.escapeHtml('<img src=x onerror="1">'),
  '&lt;img src=x onerror=&quot;1&quot;&gt;');
assert.strictEqual(NT.escapeHtml("a'b&c"), 'a&#39;b&amp;c');
checked += 2;
// 田字格 rows: Chinese auto -> cells; model/trace/blank consistent
const zhRows = NT.buildRows('王小明', { size: 'large', traceRows: 2, blankRows: 1 });
assert(zhRows.every(r => r.script === 'zh'));
assert.deepStrictEqual(zhRows[0].cells, NT.cellChars('王小明', NT.TIAN_CELLS.large));
assert.strictEqual(zhRows[0].cellsPerRow, NT.TIAN_CELLS.large);
assert.deepStrictEqual(zhRows[1].cells, zhRows[0].cells);
assert(zhRows[3].cells.every(c => c === '') && zhRows[3].cells.length === NT.TIAN_CELLS.large);
checked += 5;
// English stays three-line (no cells); mixed Chinese-main -> 田字格
const enRows = NT.buildRows('Emma', {});
assert(enRows.every(r => r.script === 'en' && r.cells === undefined));
assert.strictEqual(NT.buildRows('王小明A', {})[0].script, 'zh');
assert.strictEqual(NT.buildRows('Ali 阿栗', {})[0].script, 'en');
checked += 3;
// manual override both ways
assert.strictEqual(NT.buildRows('王小明', { scriptMode: 'en' })[0].cells, undefined);
assert(NT.buildRows('Emma', { scriptMode: 'zh' })[0].cells.includes('E'));
assert.strictEqual(NT.buildRows('王小明', { scriptMode: 'bogus' })[0].script, 'zh');
checked += 3;
// long Chinese name never truncated: row widens to fit every char
const longZh = NT.buildRows('欧阳娜娜娜娜娜娜娜娜', { size: 'large' })[0];
assert.strictEqual(longZh.cellsPerRow, 10);
assert.strictEqual(longZh.cells.join(''), '欧阳娜娜娜娜娜娜娜娜');
checked += 2;
// page wiring: 田字格 styles, script switch, fresh nav-i18n version
const page = require('fs').readFileSync(
  require('path').join(__dirname, '../printable/name-tracing-generator.html'), 'utf8');
assert(page.includes('tian-cell') && page.includes('id="script-mode"'));
assert(page.includes('--cells:') && page.includes('100cqw')); // glyph scales with cell
const maxZh = NT.buildRows('王'.repeat(24), { size: 'large' })[0];
assert.strictEqual(maxZh.cellsPerRow, 24);
assert.strictEqual(maxZh.cells.join(''), '王'.repeat(24));
assert.strictEqual(NT.detectScript('𠮷田'), 'zh'); // ext-B char, not split
assert.deepStrictEqual(NT.cellChars('𠮷田', 3), ['𠮷', '田', '']);
checked += 5;
assert(page.includes('js/nav-i18n.js?v=20261218c'));
assert(!page.includes('js/nav-i18n.js?v=20261218b'));
checked += 3;
console.log('name-tracing.test.js OK,', checked, 'groups checked');
