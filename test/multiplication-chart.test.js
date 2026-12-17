const assert = require('assert');
const MC = require('../printable/js/multiplication-chart.js');

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let checked = 0;
// Multiplication grids 9/10/12: every cell = row*col, keys unique.
for (const size of [9, 10, 12]) {
  const rows = MC.buildMultiplication(size);
  assert.strictEqual(rows.length, size);
  const keys = new Set();
  rows.forEach((row, r) => {
    assert.strictEqual(row.length, size);
    row.forEach((c, col) => {
      assert.strictEqual(c.a, r + 1); assert.strictEqual(c.b, col + 1);
      assert.strictEqual(c.value, (r + 1) * (col + 1));
      assert(!keys.has(c.key)); keys.add(c.key);
      checked++;
    });
  });
}
// Hundred charts: consecutive, rows of 10, exact ends.
for (const [start, end] of [[1, 100], [0, 99], [1, 120]]) {
  const cells = MC.flatten(MC.buildHundred(start, end));
  assert.strictEqual(cells.length, end - start + 1);
  cells.forEach((c, i) => { assert.strictEqual(c.value, start + i); checked++; });
  MC.buildHundred(start, end).forEach(row => assert.strictEqual(row.length, 10));
}
// 九九口诀: 45 facts, spot-check exact traditional phrases.
const koujue = MC.flatten(MC.buildKoujue());
assert.strictEqual(koujue.length, 45);
koujue.forEach(c => { assert.strictEqual(c.value, c.a * c.b); assert(c.b >= c.a); checked++; });
const phrase = Object.fromEntries(koujue.map(c => [c.a + 'x' + c.b, c.phrase]));
assert.strictEqual(phrase['1x1'], '一一得一');
assert.strictEqual(phrase['1x9'], '一九得九');
assert.strictEqual(phrase['2x5'], '二五十');
assert.strictEqual(phrase['3x4'], '三四十二');
assert.strictEqual(phrase['4x5'], '四五二十');
assert.strictEqual(phrase['7x8'], '七八五十六');
assert.strictEqual(phrase['9x9'], '九九八十一');
// Hidden selection: exact counts, distinct, subset, deterministic per seed.
for (const total of [45, 81, 100, 120, 144]) {
  const keys = Array.from({ length: total }, (_, i) => 'k' + i);
  for (const pct of [0, 25, 50, 75, 100]) {
    for (let trial = 0; trial < 50; trial++) {
      const hidden = MC.chooseHidden(keys, pct, mulberry32(trial + total));
      const list = Object.keys(hidden);
      assert.strictEqual(list.length, Math.round(total * pct / 100));
      assert.strictEqual(new Set(list).size, list.length);
      list.forEach(k => assert(keys.includes(k)));
      checked += list.length;
    }
  }
}
console.log(`multiplication-chart: ${checked} cells/facts verified OK`);
