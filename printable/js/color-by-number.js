/* Color by sums — printable coloring pages where every cell holds an
   addition/subtraction problem instead of a plain number. Solve the sum,
   find the answer in the legend, color the cell that color.
   Difficulty = arithmetic range: within 10 / 20 / 50 / 100.
   Pure logic (no DOM) so it can be unit-tested in Node; buildSheet
   self-verifies and verifySheet re-checks every expression. */
(function () {
  'use strict';

  var PALETTE = {
    '.': { hex: '#dcefff', en: 'light blue', zh: '浅蓝' },
    'G': { hex: '#3da35d', en: 'green', zh: '绿色' },
    'D': { hex: '#1e6b3a', en: 'dark green', zh: '深绿' },
    'R': { hex: '#e63946', en: 'red', zh: '红色' },
    'Y': { hex: '#ffd23f', en: 'yellow', zh: '黄色' },
    'B': { hex: '#8b5a2b', en: 'brown', zh: '棕色' },
    'W': { hex: '#ffffff', en: 'white', zh: '白色' },
    'K': { hex: '#222222', en: 'black', zh: '黑色' },
    'O': { hex: '#f4842c', en: 'orange', zh: '橙色' },
    'P': { hex: '#f7a8c4', en: 'pink', zh: '粉色' },
    'S': { hex: '#b8dcf5', en: 'pale blue', zh: '淡蓝' }
  };

  /* easyMerge: similar shades merged at the within-10 level for young kids */
  var PATTERNS = {
    tree: { easyMerge: { D: 'G' }, rows: [
      '.......Y.......', '......GGD......', '......GDG......', '.....GDGGD.....',
      '.....RGGDG.....', '....DGGDGRD....', '....GGDGGDG....', '...GGDRGDGGD...',
      '...GDGGDGGRG...', '..GDRGDGGDGGD..', '..DGGDGGDGGDG..', '......YYY......',
      '......BBB......', '......BBB......', '......BBB......', '..WWWWWWWWWWW..'] },
    snowman: { easyMerge: { S: 'W' }, rows: [
      '......KKK......', '.....KKKKK.....', '.....WWWWW.....', '.....WKWKW.....',
      '.....WWOWW.....', '.....RRRRR.....', '.....WWWWR.....', '....WWWKWRW....',
      '...WWWWWWWWW...', '...WWWWKWWWW...', '...WWWWWWWWW...', '....WWWKWWW....',
      '.....WWWWW.....', '...............', '.SSSSSSSSSSSSS.', '...............'] },
    fireworks: { easyMerge: { P: 'R' }, rows: [
      '................', '.Y..R.........Y.', '..R.R.R.Y..Y....', '...RRR...Y.Y.Y..',
      '.RRRWRRR..YYY...', '...RRR..YYYWYYY.', '..R.R.R...YYY...', '....R..P.Y.Y.Y..',
      '.....P.P.P.Y....', '......PPP.......', '....PPPWPPP.....', '......PPP.......',
      '.....P.P.P...Y..', '..Y....P........', '................', 'DDDDDDDDDDDDDDDD'] },
    lantern: { easyMerge: { O: 'Y' }, rows: [
      '......YYY......', '.......Y.......', '.....YYYYY.....', '....RRRORRR....',
      '...RRRRORRRR...', '..RRRRRORRRRR..', '..RRRRRORRRRR..', '..RRRRRORRRRR..',
      '..RRRRRORRRRR..', '...RRRRORRRR...', '....RRRORRR....', '.....YYYYY.....',
      '.......Y.......', '......YYY......', '.......Y.......', '...............'] },
    cat: { easyMerge: { D: 'O', P: 'R' }, rows: [
      '.....O...O.....', '....OO...OO....', '...POOOOOOOP...', '..OOOOOOOOOOO..',
      '..OOOOODOOOOO..', '..OOOOODOOOOO..', '..OOKOOOOOKOO..', '.OOOOOOOOOOOOO.',
      '..OOOOOPOOOOO..', '..OOOKKOKKOOO..', '..OOOOOOOOOOO..', '...OOOOOOOOO...',
      '.....OOOOO.....', '...............'] },
    panda: { easyMerge: {}, rows: [
      '...............', '.KKK.......KKK.', '.KKK.WWWWW.KKK.', '.KKKWWWWWWWKKK.',
      '..WWWWWWWWWWW..', '..WKKKWWWKKKW..', '..WKWKWWWKWKW..', '.WWKKKWWWKKKWW.',
      '..WWWWWKWWWWW..', '..WWWWKWKWWWW..', '..WWWWWWWWWWW..', '...WWWWWWWWW...',
      '.....WWWWW.....', '...............'] }
  };

  var LEVELS = [10, 20, 50, 100];

  function mulberry(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function randInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }

  /* One expression with the given result, all numbers within [0, max].
     Mix of + and −; operands avoid trivial 0 when there is room. */
  function makeExpr(rng, result, max) {
    var canAdd = result >= 2;   /* addition with both operands >= 1 */
    var canSub = result <= max - 1;
    var op = (canAdd && canSub) ? (rng() < 0.5 ? '+' : '−') : (canAdd ? '+' : '−');
    var a, b;
    if (op === '+') {
      a = randInt(rng, 1, result - 1);
      b = result - a;
    } else {
      a = randInt(rng, result + 1, max);
      b = a - result;
    }
    return { a: a, op: op, b: b, result: result };
  }

  /* Legend answers: one distinct result per color, spread across the range
     so the four levels really feel different (10: small answers only). */
  function legendResults(rng, count, max) {
    var lo = Math.max(2, Math.floor(max * 0.08));
    /* stratified: one answer per band, so the top band (near max) is
       always represented and answers never bunch together */
    var out = [], span = max - lo + 1;
    for (var i = 0; i < count; i++) {
      var bandLo = lo + Math.floor(span * i / count);
      var bandHi = lo + Math.floor(span * (i + 1) / count) - 1;
      if (i === count - 1) bandLo = Math.max(bandLo, Math.floor(max * 0.8));
      out.push(randInt(rng, bandLo, Math.max(bandLo, bandHi)));
    }
    return out;
  }

  /* buildSheet(patternKey, max, seed) ->
     { pattern, max, legend: [{color, result}], rows: [[{color, expr}]] } */
  function buildSheet(patternKey, max, seed) {
    var pat = PATTERNS[patternKey];
    if (!pat) throw new Error('bad pattern ' + patternKey);
    if (LEVELS.indexOf(max) === -1) throw new Error('bad level ' + max);
    var rng = mulberry((seed >>> 0) || 1);
    /* similar shades always merged: a crayon box can't tell green from
       dark green, or light blue from pale blue */
    var merge = pat.easyMerge;
    var grid = pat.rows.map(function (r) {
      return r.split('').map(function (c) { return merge[c] || c; });
    });
    var used = [];
    grid.forEach(function (r) { r.forEach(function (c) {
      if (c !== '.' && used.indexOf(c) === -1) used.push(c);
    }); });
    used.sort();
    var results = legendResults(rng, used.length, max);
    /* shuffle which color gets which answer, so kids can't learn
       "background is always the smallest" across regenerations */
    var shuffled = shuffle(rng, used);
    var resultOf = {};
    shuffled.forEach(function (c, i) { resultOf[c] = results[i]; });
    var rows = grid.map(function (r) {
      return r.map(function (c) {
        /* background squares stay blank: no sum, nothing to color */
        if (c === '.') return { color: '.', expr: null };
        return { color: c, expr: makeExpr(rng, resultOf[c], max) };
      });
    });
    var sheet = {
      pattern: patternKey, max: max,
      legend: used.map(function (c) { return { color: c, result: resultOf[c] }; })
        .sort(function (x, y) { return x.result - y.result; }),
      rows: rows
    };
    if (!verifySheet(sheet)) throw new Error('sheet failed verification');
    return sheet;
  }

  /* Every expression correct, in range, and its result maps through the
     legend to exactly the cell's color. Legend results unique. */
  function verifySheet(sheet) {
    if (!sheet || LEVELS.indexOf(sheet.max) === -1) return false;
    var byResult = {}, seenColor = {};
    for (var i = 0; i < sheet.legend.length; i++) {
      var l = sheet.legend[i];
      if (!PALETTE[l.color] || seenColor[l.color]) return false;
      if (byResult[l.result]) return false;
      if (l.result < 0 || l.result > sheet.max) return false;
      byResult[l.result] = l.color;
      seenColor[l.color] = 1;
    }
    for (var r = 0; r < sheet.rows.length; r++) {
      for (var c = 0; c < sheet.rows[r].length; c++) {
        var cell = sheet.rows[r][c], e = cell.expr;
        if (cell.color === '.') { if (e !== null) return false; continue; }
        if (!e || (e.op !== '+' && e.op !== '−')) return false;
        var val = e.op === '+' ? e.a + e.b : e.a - e.b;
        if (val !== e.result) return false;
        if (e.a < 0 || e.b < 0 || e.result < 0) return false;
        if (e.a > sheet.max || e.b > sheet.max || e.result > sheet.max) return false;
        if (byResult[e.result] !== cell.color) return false;
      }
    }
    return true;
  }

  var api = { PALETTE: PALETTE, PATTERNS: PATTERNS, LEVELS: LEVELS,
    buildSheet: buildSheet, verifySheet: verifySheet };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ColorSums = api;
})();
