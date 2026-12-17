const assert = require('assert');
const SS = require('../printable/js/scissor-skills.js');

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let checked = 0;
const ALL = [...SS.LEVELS.easy, ...SS.LEVELS.medium, ...SS.LEVELS.hard];

function assertInBounds(pts, width, height) {
  pts.filter(Boolean).forEach(p => {
    assert(p.x >= 0 && p.x <= width, `x out of bounds: ${p.x}`);
    assert(p.y >= 0 && p.y <= height, `y out of bounds: ${p.y}`);
    checked++;
  });
}

// Every kind, varied params incl. extremes: sampled points in the strip,
// path string well-formed and starting with M.
const paramSets = [
  {}, { amplitude: 999, radius: 999, teeth: 99, cycles: 99, phase: 3.1 },
  { amplitude: 1, radius: 1, teeth: 1, cycles: 1, cy: 20 },
  { cy: 100, flip: true, phase: 6.2, turns: 5, length: 200 },
  { cy: 60, amplitude: 40, radius: 48, teeth: 8, cycles: 4 }
];
for (const kind of ALL) {
  for (const params of paramSets) {
    const pts = SS.pointsFor(kind, params, SS.WIDTH);
    assert(pts.filter(Boolean).length >= 2, kind);
    assertInBounds(pts, SS.WIDTH, SS.BAND);
    const d = SS.pathFor(kind, params, SS.WIDTH);
    assert(/^M[\d.]+ [\d.]+/.test(d), kind + ' d: ' + d.slice(0, 40));
    assert(!/NaN|Infinity/.test(d), kind);
    checked++;
  }
}

// Waves: y stays within cy ± amplitude (before any clamping need).
for (const kind of ['wave-big', 'wave-small']) {
  for (const [amp, cycles, phase] of [[40, 3, 0], [20, 9, 1.7], [48, 2, 5.9]]) {
    const pts = SS.pointsFor(kind, { amplitude: amp, cycles, phase, cy: 60 }, SS.WIDTH);
    pts.forEach(p => {
      assert(Math.abs(p.y - 60) <= amp + 0.01, `${kind} y=${p.y} amp=${amp}`);
      checked++;
    });
    // A real wave actually reaches near both extremes.
    const ys = pts.map(p => p.y);
    assert(Math.max(...ys) > 60 + amp * 0.9 && Math.min(...ys) < 60 - amp * 0.9);
  }
}

// Closed shapes: first point === last point exactly.
for (const kind of ['circle', 'square', 'triangle', 'star', 'heart', 'flower']) {
  assert(SS.isClosed(kind));
  for (const params of paramSets) {
    const pts = SS.pointsFor(kind, params, SS.WIDTH).filter(Boolean);
    assert.deepStrictEqual(pts[0], pts[pts.length - 1], kind + ' not closed');
    checked++;
  }
}
// Circle/square points sit at the expected radius/half-side.
SS.pointsFor('circle', { radius: 45, cy: 60 }, SS.WIDTH).forEach(p => {
  assert(Math.abs(Math.hypot(p.x - 400, p.y - 60) - 45) < 0.05); checked++;
});

// Spiral: radius from centre strictly increases along the path.
for (const turns of [2.5, 3, 4]) {
  const pts = SS.pointsFor('spiral', { radius: 46, cy: 60, turns, phase: 1 }, SS.WIDTH);
  let prev = -1;
  pts.forEach(p => {
    const r = Math.hypot(p.x - 400, p.y - 60);
    assert(r > prev, `spiral radius not increasing: ${r} after ${prev}`);
    prev = r; checked++;
  });
  assert(prev > 40, 'spiral should reach near its outer radius');
}

// Snip strip: several separate short segments (pen-up breaks between).
const snip = SS.pointsFor('snip', { teeth: 7 }, SS.WIDTH);
assert.strictEqual(snip.filter(p => p === null).length, 6);
assert.strictEqual((SS.pathFor('snip', { teeth: 7 }, SS.WIDTH).match(/M/g) || []).length, 7);
checked += 2;

// buildSheet: exact counts, kinds belong to the level, start/end match
// the sampled points, deterministic per seed, varies across seeds.
for (const level of ['easy', 'medium', 'hard']) {
  for (const count of [4, 6, 8]) {
    const sheet = SS.buildSheet(level, count, mulberry32(42));
    assert.strictEqual(sheet.length, count);
    sheet.forEach(item => {
      assert(SS.LEVELS[level].includes(item.kind), `${item.kind} not in ${level}`);
      const solid = item.points.filter(Boolean);
      assert.deepStrictEqual(item.start, solid[0]);
      assert.deepStrictEqual(item.end, solid[solid.length - 1]);
      assert.strictEqual(item.closed, SS.isClosed(item.kind));
      assertInBounds(item.points, item.width, item.height);
    });
  }
}
const a = SS.buildSheet('hard', 8, mulberry32(7)).map(i => i.d).join('|');
const b = SS.buildSheet('hard', 8, mulberry32(7)).map(i => i.d).join('|');
const c = SS.buildSheet('hard', 8, mulberry32(8)).map(i => i.d).join('|');
assert.strictEqual(a, b, 'same seed must reproduce');
assert.notStrictEqual(a, c, 'different seed must vary (new set)');
checked += 2;

// 1000 random sheets across levels/counts: nothing ever leaves the strip.
const rng = mulberry32(20261218);
for (let trial = 0; trial < 1000; trial++) {
  const level = ['easy', 'medium', 'hard'][trial % 3];
  const count = [4, 6, 8][trial % 3];
  const sheet = SS.buildSheet(level, count, rng);
  assert.strictEqual(sheet.length, count);
  sheet.forEach(item => {
    assert(SS.LEVELS[level].includes(item.kind));
    assertInBounds(item.points, SS.WIDTH, SS.BAND);
    assert(!/NaN|Infinity/.test(item.d));
  });
}

console.log(`scissor-skills: ${checked} points/assertions verified OK`);
