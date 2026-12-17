const assert = require('assert');
const { generateProblems } = require('../printable/js/math-worksheet.js');

// Seeded RNG for reproducibility
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let checked = 0;
for (const op of ['add', 'subtract', 'multiply', 'divide', 'mixed']) {
  for (const range of ['10', '20', '100']) {
    for (let trial = 0; trial < 200; trial++) {
      const ps = generateProblems({ op, range, count: 24, rng: mulberry32(trial * 7 + op.length) });
      assert.strictEqual(ps.length, 24, `${op}/${range} count`);
      const seen = new Set();
      for (const p of ps) {
        const key = `${p.a}${p.op}${p.b}`;
        assert(!seen.has(key), `duplicate ${key}`);
        seen.add(key);
        const expect = { add: p.a + p.b, subtract: p.a - p.b,
                         multiply: p.a * p.b, divide: p.a / p.b }[p.op];
        assert.strictEqual(p.answer, expect, `${key} answer`);
        assert(p.answer >= 0, `negative ${key}`);
        if (p.op === 'divide') assert.strictEqual(p.a % p.b, 0, `not exact ${key}`);
        if (range === '10' && (p.op === 'add')) assert(p.answer <= 10);
        if (range === '20' && (p.op === 'add')) assert(p.answer <= 20);
        if (op !== 'mixed') assert.strictEqual(p.op, op);
        checked++;
      }
      if (op === 'mixed') {
        const kinds = new Set(ps.map(p => p.op));
        assert.strictEqual(kinds.size, 4, 'mixed covers all four ops');
      }
    }
  }
}
// Count clamping
assert.strictEqual(generateProblems({ op: 'add', range: '10', count: 3 }).length, 6);
assert.strictEqual(generateProblems({ op: 'add', range: '100', count: 999 }).length, 60);
console.log(`math-worksheet: ${checked} problems verified OK`);
