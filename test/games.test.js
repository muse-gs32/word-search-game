const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Games = require('../games/js/games-common.js');
const Puzzles = require('../printable/js/puzzles.js');

// date keys + streak transitions
assert.strictEqual(Games.dateKey(new Date(2026, 11, 17)), '2026-12-17');
assert.strictEqual(Games.shiftKey('2026-12-17', -1), '2026-12-16');
assert.strictEqual(Games.shiftKey('2027-01-01', -1), '2026-12-31');
assert.deepStrictEqual(Games.nextStreak({}, '2026-12-17'), { last: '2026-12-17', streak: 1, best: 1 });
assert.deepStrictEqual(
  Games.nextStreak({ last: '2026-12-16', streak: 4, best: 6 }, '2026-12-17'),
  { last: '2026-12-17', streak: 5, best: 6 });
assert.deepStrictEqual(
  Games.nextStreak({ last: '2026-12-17', streak: 5, best: 6 }, '2026-12-17'),
  { last: '2026-12-17', streak: 5, best: 6 });
assert.deepStrictEqual(
  Games.nextStreak({ last: '2026-12-10', streak: 9, best: 9 }, '2026-12-17'),
  { last: '2026-12-17', streak: 1, best: 9 });
assert.strictEqual(Games.fmtTime(125), '2:05');
assert.strictEqual(Games.dailyLevel(new Date(2026, 11, 14)), 'easy');   // Monday
assert.strictEqual(Games.dailyLevel(new Date(2026, 11, 19)), 'hard');   // Saturday

// seeded shuffle deterministic + is a permutation
const a = Games.shuffleSeeded([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'daily-x');
const b = Games.shuffleSeeded([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'daily-x');
assert.deepStrictEqual(a, b);
assert.deepStrictEqual(a.slice().sort((x, y) => x - y), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

// daily sudoku/maze: same seed -> same puzzle, and verifiably solvable
for (const level of ['easy', 'medium', 'hard']) {
  const s1 = Puzzles.generateSudoku(level, Games.dailySeed('sudoku', '2026-12-17'));
  const s2 = Puzzles.generateSudoku(level, Games.dailySeed('sudoku', '2026-12-17'));
  assert.deepStrictEqual(s1.puzzle, s2.puzzle, `sudoku ${level} daily deterministic`);
  assert(Puzzles.verifySudoku(s1), `sudoku ${level} unique solution`);
  const m1 = Puzzles.generateMaze(14, 16, Games.dailySeed('maze', '2026-12-17'));
  const m2 = Puzzles.generateMaze(14, 16, Games.dailySeed('maze', '2026-12-17'));
  assert.deepStrictEqual(m1.path, m2.path, 'maze daily deterministic');
  assert(Puzzles.verifyMaze(m1), 'maze solvable');
}

// every game page: exists, daily+streak wiring, lang toggle, printable interlink
const pages = {
  'index.html': '../printable/',
  'sudoku.html': '../printable/sudoku-generator.html',
  'maze.html': '../printable/maze-generator.html',
  'spot-difference.html': '../printable/spot-difference-generator.html',
  'spot-difference-2.html': '../printable/',
  'color-by-number.html': '../printable/color-by-number-generator.html',
  'word-scramble.html': '../printable/word-scramble-generator.html'
};
for (const [file, printLink] of Object.entries(pages)) {
  const html = fs.readFileSync(path.join(__dirname, '..', 'games', file), 'utf8');
  assert(html.includes('id="lang-toggle"'), `${file} lang toggle`);
  assert(html.includes('games-common.js'), `${file} common js`);
  assert(html.includes(printLink), `${file} printable interlink`);
  assert(html.includes('rel="canonical"'), `${file} canonical`);
  if (file !== 'index.html') {
    assert(html.includes('dailySeed') || html.includes('dailyBtn'), `${file} daily challenge`);
    assert(html.includes('recordDaily'), `${file} streak recording`);
    assert(html.includes('renderStreak'), `${file} streak display`);
  }
  // inline scripts parse
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert(scripts.length >= 2, `${file} inline scripts`);
  for (const code of scripts) new Function(code); // syntax check only
}
// spot scenes / color patterns / scramble presets present in pages
const spot = fs.readFileSync(path.join(__dirname, '..', 'games', 'spot-difference.html'), 'utf8');
for (const scene of ['christmas', 'garden', 'beach', 'farm'])
  assert(spot.includes(scene + ': { img:'), `spot scene ${scene}`);
const color = fs.readFileSync(path.join(__dirname, '..', 'games', 'color-by-number.html'), 'utf8');
for (const pat of ['tree', 'snowman', 'fireworks', 'lantern', 'cat', 'panda'])
  assert(color.includes(pat + ': { easy:'), `color pattern ${pat}`);
const scramble = fs.readFileSync(path.join(__dirname, '..', 'games', 'word-scramble.html'), 'utf8');
for (const theme of ['christmas', 'newyear', 'classroom'])
  assert(scramble.includes(theme + ': [['), `scramble theme ${theme}`);

console.log('GAMES TESTS PASSED');
