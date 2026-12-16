const assert = require('assert');
const WS = require('../js/puzzle.js');

for (const [key, theme] of Object.entries(WS.THEMES)) {
  assert(theme.words.length >= 40, `${key} pool >= 40, got ${theme.words.length}`);
  assert.strictEqual(new Set(theme.words).size, theme.words.length, `${key} no dup words`);
  for (const w of theme.words) assert(/^[A-Z]{3,}$/.test(w), `${key} word ${w} A-Z`);
}
for (const theme of Object.keys(WS.THEMES)) {
  for (const level of Object.keys(WS.LEVELS)) {
    for (let s = 0; s < 30; s++) {
      const p = WS.generate(theme, level, `test-${theme}-${level}-${s}`);
      assert.strictEqual(p.words.length, WS.LEVELS[level].count, `${theme}/${level} placed count`);
      assert(WS.verify(p), `${theme}/${level} seed ${s} solvable`);
      for (const row of p.grid) for (const ch of row) assert(/^[A-Z]$/.test(ch));
    }
    // daily determinism
    const a = WS.generate(theme, level, 'daily-2026-12-25');
    const b = WS.generate(theme, level, 'daily-2026-12-25');
    assert.deepStrictEqual(a.grid, b.grid, 'daily seed deterministic');
  }
}
console.log('ALL TESTS PASSED');
