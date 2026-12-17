const assert = require('assert');
const CW = require('../printable/js/clock-worksheet.js');

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let checked = 0;
// Hand angles: named cases, then every h/m against the formula.
assert.deepStrictEqual(CW.handAngles(12, 0), { hour: 0, minute: 0 });
assert.deepStrictEqual(CW.handAngles(3, 0), { hour: 90, minute: 0 });
assert.deepStrictEqual(CW.handAngles(6, 30), { hour: 195, minute: 180 });
assert.deepStrictEqual(CW.handAngles(12, 30), { hour: 15, minute: 180 });
assert.deepStrictEqual(CW.handAngles(9, 45), { hour: 292.5, minute: 270 });
checked += 5;
for (let h = 1; h <= 12; h++) {
  for (let m = 0; m < 60; m++) {
    const a = CW.handAngles(h, m);
    assert.strictEqual(a.minute, m * 6);
    assert.strictEqual(a.hour, (h % 12) * 30 + m * 0.5);
    checked++;
  }
}

// generateTimes: 1000 seeded runs per level — minute set, h range, no repeats.
const EXPECTED = {
  hour: [0],
  half: [0, 30],
  quarter: [0, 15, 30, 45],
  five: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
  one: Array.from({ length: 60 }, (_, i) => i),
};
for (const level of Object.keys(EXPECTED)) {
  assert.deepStrictEqual(CW.LEVELS[level], EXPECTED[level]);
  for (let trial = 0; trial < 1000; trial++) {
    const count = [6, 9, 12][trial % 3];
    const times = CW.generateTimes(level, count, mulberry32(trial * 7 + level.length));
    assert.strictEqual(times.length, count);
    const seen = new Set();
    times.forEach(({ h, m }) => {
      assert(h >= 1 && h <= 12, `h out of range: ${h}`);
      assert(EXPECTED[level].includes(m), `${level} minute not allowed: ${m}`);
      const key = h + ':' + m;
      assert(!seen.has(key), `duplicate time ${key}`);
      seen.add(key);
      checked++;
    });
  }
  // Same seed, same sheet.
  assert.deepStrictEqual(
    CW.generateTimes(level, 12, mulberry32(42)),
    CW.generateTimes(level, 12, mulberry32(42)));
  checked++;
}

// formatTime spot checks.
assert.strictEqual(CW.formatTime(3, 30, 'en'), '3:30');
assert.strictEqual(CW.formatTime(12, 0, 'en'), '12:00');
assert.strictEqual(CW.formatTime(7, 5, 'en'), '7:05');
assert.strictEqual(CW.formatTime(3, 30, 'zh'), '3时30分');
assert.strictEqual(CW.formatTime(12, 0, 'zh'), '12时整');
assert.strictEqual(CW.formatTime(7, 5, 'zh'), '7时5分');
checked += 6;

// SVG structure: 12 numbers, 60 ticks (12 major + 48 minor), hands on/off.
function count(svg, needle) { return svg.split(needle).length - 1; }
for (const [h, m] of [[12, 0], [3, 30], [6, 45], [11, 59]]) {
  const svg = CW.clockSvg(h, m, {});
  assert.strictEqual(count(svg, 'class="clock-num"'), 12);
  assert.strictEqual(count(svg, 'class="tick '), 60);
  assert.strictEqual(count(svg, 'tick-major'), 12);
  assert.strictEqual(count(svg, 'tick-minor'), 48);
  for (let n = 1; n <= 12; n++) assert(svg.includes('>' + n + '</text>'), 'missing number ' + n);
  assert.strictEqual(count(svg, 'class="hand '), 2);
  const blank = CW.clockSvg(h, m, { showHands: false });
  assert.strictEqual(count(blank, 'class="hand '), 0);
  assert.strictEqual(count(blank, 'class="clock-num"'), 12);
  assert.strictEqual(count(blank, 'class="tick '), 60);
  checked += 10;
}

// Hand endpoints match trig: x = 100 + r*sin(a), y = 100 - r*cos(a),
// hour hand r=50, minute hand r=74 (SVG coords rounded to 2 decimals).
function handEndpoint(svg, cls) {
  const match = svg.match(new RegExp('class="hand ' + cls + '"[^>]*x2="([\\d.-]+)" y2="([\\d.-]+)"'));
  assert(match, 'hand not found: ' + cls);
  return { x: parseFloat(match[1]), y: parseFloat(match[2]) };
}
for (const [h, m] of [[12, 0], [3, 0], [6, 30], [9, 15], [1, 7], [11, 59], [4, 38]]) {
  const svg = CW.clockSvg(h, m, {});
  const a = CW.handAngles(h, m);
  const hp = handEndpoint(svg, 'hand-hour');
  const mp = handEndpoint(svg, 'hand-minute');
  const near = (got, want) => assert(Math.abs(got - want) <= 0.01, `${got} != ${want}`);
  near(hp.x, 100 + 50 * Math.sin(a.hour * Math.PI / 180));
  near(hp.y, 100 - 50 * Math.cos(a.hour * Math.PI / 180));
  near(mp.x, 100 + 74 * Math.sin(a.minute * Math.PI / 180));
  near(mp.y, 100 - 74 * Math.cos(a.minute * Math.PI / 180));
  // Hour hand shorter than minute hand.
  assert(Math.hypot(hp.x - 100, hp.y - 100) < Math.hypot(mp.x - 100, mp.y - 100));
  checked += 5;
}
// 12 sits at the top, 3 at the right (number positions).
{
  const svg = CW.clockSvg(12, 0, {});
  const pos = n => {
    const match = svg.match(new RegExp('class="clock-num" x="([\\d.-]+)" y="([\\d.-]+)"[^>]*>' + n + '</text>'));
    assert(match, 'number not found: ' + n);
    return { x: parseFloat(match[1]), y: parseFloat(match[2]) };
  };
  assert.strictEqual(pos(12).x, 100); assert(pos(12).y < 100);
  assert.strictEqual(pos(3).y, 100); assert(pos(3).x > 100);
  assert.strictEqual(pos(6).x, 100); assert(pos(6).y > 100);
  assert.strictEqual(pos(9).y, 100); assert(pos(9).x < 100);
  checked += 8;
}
// Black & white option drops the color palette.
assert(!CW.clockSvg(3, 30, { bw: true }).includes('#b3402a'));
assert(CW.clockSvg(3, 30, {}).includes('#b3402a'));
checked += 2;

console.log(`clock-worksheet: ${checked} angles/times/svg checks verified OK`);
