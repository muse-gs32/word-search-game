const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Spot2 = require('../games/js/spot2.js');

// 30 scenes, 11 levels with the promised difference counts
assert.strictEqual(Object.keys(Spot2.SCENES).length, 30, '30 scenes');
const counts = [null, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 18];
for (let lv = 1; lv <= 11; lv++) {
  assert.strictEqual(Spot2.LEVELS[lv].diffs, counts[lv], `level ${lv} diff count`);
  for (const scene of Object.keys(Spot2.SCENES)) {
    for (const seed of [1, 42, 987654]) {
      const p = Spot2.buildPuzzle(lv, scene, seed);
      assert.strictEqual(p.diffs.length, counts[lv], `lv${lv} ${scene} diffs`);
      const idx = new Set(p.diffs.map(d => d.index));
      assert.strictEqual(idx.size, p.diffs.length, 'diff objects distinct');
      for (const d of p.diffs) {
        assert(JSON.stringify(d.before) !== JSON.stringify(d.after),
          `lv${lv} ${scene} ${d.type} actually changes something`);
      }
    }
  }
}
// levels 5-6: no invisible flip on symmetric shapes (no decoration yet)
const SYMMETRIC = ['star','flower','ball','gift','mushroom','heart','kite','cupcake','sun','butterfly'];
for (const lv of [5, 6]) for (let seed = 1; seed <= 3000; seed++) {
  const p = Spot2.buildPuzzle(lv, 'market', seed * 31);
  for (const d of p.diffs)
    assert(!(d.type === 'flip' && SYMMETRIC.includes(d.before.shape)),
      `lv${lv} seed ${seed}: invisible flip on ${d.before.shape}`);
}
// scene images exist on disk (paths are relative to games/)
for (const [key, sc] of Object.entries(Spot2.SCENES)) {
  const file = path.join(__dirname, '..', 'games', sc.img);
  assert(fs.existsSync(file), `scene image ${key}: ${sc.img}`);
}
// drawPicture rings: only the found subset is circled
function fakeCanvas() {
  const calls = { arcs: 0 };
  const ctx = new Proxy({}, {
    get(t, prop) {
      if (prop === 'arc') return () => { calls.arcs++; };
      if (prop === 'createLinearGradient') return () => ({ addColorStop() {} });
      return typeof prop === 'string' ? () => {} : undefined;
    },
    set() { return true; }
  });
  return { width: 1000, height: 750, getContext: () => ctx, calls };
}
// Path2D is a browser global; stub it for node
global.Path2D = class { ellipse() {} arc() {} rect() {} moveTo() {} lineTo() {} closePath() {} quadraticCurveTo() {} bezierCurveTo() {} };
const puzzle = Spot2.buildPuzzle(5, 'market', 123);
const c1 = fakeCanvas();
Spot2.drawPicture(c1, null, puzzle, true, [puzzle.diffs[0].index]);
const c2 = fakeCanvas();
Spot2.drawPicture(c2, null, puzzle, true, true);
assert(c2.calls.arcs > c1.calls.arcs, 'ring subset draws fewer rings than all');

// online page wiring + printable section carries no Spot 2 entry
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'games', 'spot-difference-2.html'), 'utf8');
for (const needle of ['js/spot2.js', 'site-sound.js', 'id="lang-toggle"', 'dailyBtn',
    'hintBtn', 'picWrap1', 'picWrap2', 'rel="canonical"'])
  assert(page.includes(needle), `spot2 page has ${needle}`);
assert(!/window\.print|Print \/ Save/.test(page), 'spot2 page has no print玩法');
for (const code of [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]))
  new Function(code); // syntax check

const printableDir = path.join(root, 'printable');
for (const f of fs.readdirSync(printableDir)) {
  if (!f.endsWith('.html') || f === 'spot-difference-2-generator.html') continue;
  const html = fs.readFileSync(path.join(printableDir, f), 'utf8');
  assert(!html.includes('spot-difference-2'), `printable/${f} has no Spot 2 entry`);
}
const stub = fs.readFileSync(path.join(printableDir, 'spot-difference-2-generator.html'), 'utf8');
assert(stub.includes("../games/spot-difference-2.html' + location.search"),
  'old printable URL redirects preserving ?level=11&lang=zh');
assert(!fs.existsSync(path.join(printableDir, 'js', 'spot2.js')), 'spot2.js moved out of printable');

console.log('SPOT2 TESTS PASSED');
