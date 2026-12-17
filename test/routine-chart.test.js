const assert = require('assert');
const RC = require('../printable/js/routine-chart.js');

let checked = 0;
// Presets: both routines, ~8 steps, bilingual names + emoji, no dup names/ids.
for (const key of ['morning', 'bedtime']) {
  const steps = RC.PRESETS[key];
  assert(steps.length >= 7 && steps.length <= 10, key + ' step count');
  const ids = new Set(), zh = new Set(), en = new Set();
  steps.forEach(s => {
    assert(s.id && !ids.has(s.id)); ids.add(s.id);
    assert(s.icon && s.icon.trim(), key + ' icon');
    assert(s.zh && s.zh.trim() && !zh.has(s.zh), key + ' zh ' + s.zh); zh.add(s.zh);
    assert(s.en && s.en.trim() && !en.has(s.en), key + ' en ' + s.en); en.add(s.en);
    checked++;
  });
}
// Spot-check the expected first/last steps of each routine.
assert.strictEqual(RC.PRESETS.morning[0].zh, '起床');
assert.strictEqual(RC.PRESETS.morning[RC.PRESETS.morning.length - 1].zh, '穿鞋出门');
assert.strictEqual(RC.PRESETS.bedtime[0].zh, '收玩具');
assert.strictEqual(RC.PRESETS.bedtime[RC.PRESETS.bedtime.length - 1].zh, '睡觉');

// buildChart: null selection = all preset steps; unknown preset falls back.
assert.strictEqual(RC.buildChart('morning', null, []).length, RC.PRESETS.morning.length);
assert.strictEqual(RC.buildChart('nope', null, []).length, RC.PRESETS.morning.length);
// Selection filtering keeps the given order, drops unknown/duplicate ids.
const picked = RC.buildChart('morning', ['m-brush', 'm-wake', 'm-brush', 'bogus'], []);
assert.deepStrictEqual(picked.map(s => s.id), ['m-brush', 'm-wake']);
assert.strictEqual(RC.buildChart('morning', [], []).length, 0);
checked += 4;
// Custom steps: interleaved by id order; disabled dropped on null selection.
const c1 = RC.makeCustomStep('喂小猫', '🐱', 'c-cat');
const c2 = RC.makeCustomStep('  ', '⭐', 'c-empty');
assert.strictEqual(c2, null);
assert.strictEqual(RC.makeCustomStep('读书').icon, '⭐'); // default icon
const mixed = RC.buildChart('bedtime', ['b-bath', 'c-cat', 'b-story'], [c1]);
assert.deepStrictEqual(mixed.map(s => s.id), ['b-bath', 'c-cat', 'b-story']);
assert.strictEqual(mixed[1].zh, '喂小猫');
const off = Object.assign({}, c1, { enabled: false });
assert(!RC.buildChart('bedtime', null, [off]).some(s => s.id === 'c-cat'));
assert(RC.buildChart('bedtime', null, [c1]).some(s => s.id === 'c-cat'));
checked += 6;
// Returned steps are copies: mutating them must not touch the presets.
picked[0].zh = '改掉';
assert.strictEqual(RC.PRESETS.morning[2].zh, '刷牙');

// moveStep: normal swaps, boundary/invalid moves unchanged, input untouched.
const list = ['a', 'b', 'c', 'd'];
assert.deepStrictEqual(RC.moveStep(list, 1, -1), ['b', 'a', 'c', 'd']);
assert.deepStrictEqual(RC.moveStep(list, 1, 'down'), ['a', 'c', 'b', 'd']);
assert.deepStrictEqual(RC.moveStep(list, 0, -1), list);   // first up: no-op
assert.deepStrictEqual(RC.moveStep(list, 3, 1), list);    // last down: no-op
assert.deepStrictEqual(RC.moveStep(list, 9, -1), list);   // out of range
assert.deepStrictEqual(RC.moveStep(list, 1, 0), list);    // bad direction
assert.deepStrictEqual(list, ['a', 'b', 'c', 'd']);       // not mutated
checked += 7;

// weekGrid: rows = steps, cells = steps x 7, Mon..Sun labels present.
for (const key of ['morning', 'bedtime']) {
  const steps = RC.buildChart(key, null, []);
  const grid = RC.weekGrid(steps);
  assert.strictEqual(grid.length, steps.length);
  let cells = 0;
  grid.forEach((row, r) => {
    assert.strictEqual(row.step.id, steps[r].id);
    assert.strictEqual(row.cells.length, 7);
    row.cells.forEach((c, d) => {
      assert.strictEqual(c.day, d);
      assert.strictEqual(c.zh, RC.DAYS[d].zh);
      assert.strictEqual(c.en, RC.DAYS[d].en);
      assert.strictEqual(c.checked, false);
      cells++;
    });
  });
  assert.strictEqual(cells, steps.length * 7);
  checked += cells;
}
assert.strictEqual(RC.weekGrid([]).length, 0);
assert.deepStrictEqual(RC.DAYS.map(d => d.en),
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

// escapeHtml + text cleaning/truncation (custom input safety).
assert.strictEqual(RC.escapeHtml('<script>alert("x")</script>'),
  '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
assert.strictEqual(RC.escapeHtml("a & b's"), 'a &amp; b&#39;s');
assert.strictEqual(RC.escapeHtml(null), '');
const long = RC.makeCustomStep('长'.repeat(60), '⭐', 'c-long');
assert.strictEqual(Array.from(long.zh).length, RC.MAX_TEXT);
assert.strictEqual(RC.cleanText('  刷牙  '), '刷牙');
checked += 5;

console.log(`routine-chart: ${checked} steps/cells/checks verified OK`);
