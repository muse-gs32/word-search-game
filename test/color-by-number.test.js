const assert = require('assert');
const fs = require('fs');
const path = require('path');
const C = require('../printable/js/color-by-number.js');

assert.deepStrictEqual(C.LEVELS, [10, 20, 50, 100], 'four levels easy to hard');

// every pattern x level x many seeds: expressions correct, in range,
// legend answers unique and mapping back to exactly the cell color
for (const pat of Object.keys(C.PATTERNS)) {
  for (const max of C.LEVELS) {
    for (let seed = 1; seed <= 60; seed++) {
      const sheet = C.buildSheet(pat, max, seed * 104729);
      assert(C.verifySheet(sheet), `${pat} within ${max} seed ${seed} verifies`);
      const results = sheet.legend.map(l => l.result);
      assert.strictEqual(new Set(results).size, results.length, 'legend answers unique');
      assert(Math.max(...results) > max * 0.7,
        `${pat} within ${max}: top legend answer reaches the hard end`);
      let plus = 0, minus = 0;
      for (const row of sheet.rows) for (const cell of row) {
        if (cell.color === '.') { assert.strictEqual(cell.expr, null, 'background blank'); continue; }
        if (cell.expr.op === '+') plus++; else minus++;
        assert(cell.expr.a <= max && cell.expr.b <= max && cell.expr.result <= max,
          'all numbers within level range');
        assert(cell.expr.result >= 0, 'no negative answers');
      }
      assert(plus > 0 && minus > 0, `${pat} within ${max} mixes + and −`);
    }
  }
}
// no zero operands; color->answer assignment varies across seeds
const greenAnswers = new Set();
for (let seed = 1; seed <= 40; seed++) {
  const sheet = C.buildSheet('tree', 10, seed * 97);
  greenAnswers.add(sheet.legend.find(l => l.color === 'G').result);
  assert(!sheet.legend.some(l => l.color === '.'), 'background not in legend');
  for (const row of sheet.rows) for (const cell of row) {
    if (!cell.expr) continue;
    assert(cell.expr.a >= 1 && cell.expr.b >= 1, 'no zero operands');
    assert(cell.expr.result >= 2, 'legend answers avoid 1');
  }
}
assert(greenAnswers.size > 1, 'color->answer assignment is shuffled, not fixed');
// similar shades merged at every level (green/dark-green, light/pale blue)
for (const max of C.LEVELS) {
  const tree = C.buildSheet('tree', max, 5);
  assert(!tree.legend.some(l => l.color === 'D'), `tree within ${max}: no dark green`);
  const snow = C.buildSheet('snowman', max, 5);
  assert(!snow.legend.some(l => l.color === 'S'), `snowman within ${max}: no pale blue`);
}

// page wiring: four level options, no plain-number mode left
const page = fs.readFileSync(
  path.join(__dirname, '..', 'printable', 'color-by-number-generator.html'), 'utf8');
for (const v of ['value="10"', 'value="20"', 'value="50"', 'value="100"'])
  assert(page.includes(v), `page offers level ${v}`);
assert(page.includes('js/color-by-number.js'), 'page loads sums logic');
assert(!page.includes('value="easy"') && !page.includes('value="hard"'),
  'old easy/medium/hard options gone');
for (const code of [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]))
  new Function(code); // syntax check

console.log('COLOR-BY-SUMS TESTS PASSED');
