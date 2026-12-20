/* Crossword generator core: parse word|clue lines, auto-layout with crossings.
   Pure functions, no DOM. Works in browser (window.Crossword) and Node (tests). */
(function (root) {
  'use strict';

  function normalizeWord(w) {
    return String(w || '').toUpperCase().replace(/[\s\-'’._]/g, '');
  }

  // One entry per line: "WORD | clue", "WORD - clue", "WORD: clue" or just "WORD".
  function parseEntries(text) {
    var seen = {}, out = [];
    String(text || '').split(/\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      var m = line.match(/^([^|:\t]+?)(?:\s*[|:\t]\s*|\s+-\s+)(.*)$/);
      var rawWord = m ? m[1] : line;
      var clue = m ? m[2].trim() : '';
      var word = normalizeWord(rawWord);
      if (word.length < 2 || seen[word]) return;
      seen[word] = 1;
      out.push({ word: word, clue: clue });
    });
    return out;
  }

  function shuffle(a, rng) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Try to place one word crossing the existing grid. Returns best placement or null.
  function bestPlacement(cells, word, rng) {
    var best = null;
    Object.keys(cells).forEach(function (key) {
      var parts = key.split(','), r = +parts[0], c = +parts[1];
      var ch = cells[key];
      for (var i = 0; i < word.length; i++) {
        if (word[i] !== ch) continue;
        ['A', 'D'].forEach(function (dir) {
          var sr = dir === 'A' ? r : r - i;
          var sc = dir === 'A' ? c - i : c;
          var dr = dir === 'A' ? 0 : 1, dc = dir === 'A' ? 1 : 0;
          var isCJK = /[^\x00-\x7F]/.test(word);
          var penalty = 0;
          // cells just before/after the word must be empty (English);
          // CJK dense grids allow it but prefer clear ends
          if (cells[(sr - dr) + ',' + (sc - dc)] || cells[(sr + dr * word.length) + ',' + (sc + dc * word.length)]) {
            if (!isCJK) return;
            penalty += 6;
          }
          var crossings = 0, ok = true, prevExisting = false;
          for (var k = 0; k < word.length; k++) {
            var rr = sr + dr * k, cc = sc + dc * k;
            var existing = cells[rr + ',' + cc];
            if (existing) {
              if (existing !== word[k]) { ok = false; break; }
              if (prevExisting) { ok = false; break; } crossings++; prevExisting = true;
            } else {
              // perpendicular neighbours of a fresh cell must be empty,
              // otherwise we'd create accidental side-by-side words.
              // (CJK crosswords use dense grids: allowed, but penalized.)
              prevExisting = false; var pr = dc, pc = dr;
              var side = (cells[(rr + pr) + ',' + (cc + pc)] ? 1 : 0) +
                         (cells[(rr - pr) + ',' + (cc - pc)] ? 1 : 0);
              if (side && !isCJK) { ok = false; break; }
              penalty += side * 1.5;
            }
          }
          if (!ok || crossings === 0) return;
          // prefer more crossings and placements near the centre of mass
          var score = crossings * 10 - penalty - (Math.abs(sr) + Math.abs(sc)) * 0.05 + rng() * 2;
          if (!best || score > best.score) best = { row: sr, col: sc, dir: dir, crossings: crossings, score: score };
        });
      }
    });
    return best;
  }

  function layoutOnce(entries, rng) {
    var order = shuffle(entries, rng).sort(function (a, b) { return b.word.length - a.word.length; });
    var cells = {}, placed = [], remaining = order.slice();
    var first = remaining.shift();
    for (var i = 0; i < first.word.length; i++) cells['0,' + i] = first.word[i];
    placed.push({ word: first.word, clue: first.clue, row: 0, col: 0, dir: 'A' });
    while (remaining.length) {
      var bestIdx = -1, bestP = null;
      remaining.forEach(function (entry, idx) {
        var p = bestPlacement(cells, entry.word, rng);
        if (p && (!bestP || p.score > bestP.score)) { bestP = p; bestIdx = idx; }
      });
      if (bestIdx < 0) break;
      var entry = remaining.splice(bestIdx, 1)[0];
      var dr = bestP.dir === 'A' ? 0 : 1, dc = bestP.dir === 'A' ? 1 : 0;
      for (var k = 0; k < entry.word.length; k++) {
        cells[(bestP.row + dr * k) + ',' + (bestP.col + dc * k)] = entry.word[k];
      }
      placed.push({ word: entry.word, clue: entry.clue, row: bestP.row, col: bestP.col, dir: bestP.dir });
    }
    return { cells: cells, placed: placed, unplaced: remaining };
  }

  function finalize(layout) {
    var keys = Object.keys(layout.cells);
    var minR = 1e9, maxR = -1e9, minC = 1e9, maxC = -1e9;
    keys.forEach(function (key) {
      var p = key.split(','), r = +p[0], c = +p[1];
      if (r < minR) minR = r; if (r > maxR) maxR = r;
      if (c < minC) minC = c; if (c > maxC) maxC = c;
    });
    var rows = maxR - minR + 1, cols = maxC - minC + 1;
    var grid = [];
    for (var r = 0; r < rows; r++) {
      var row = [];
      for (var c = 0; c < cols; c++) row.push(layout.cells[(r + minR) + ',' + (c + minC)] || null);
      grid.push(row);
    }
    var placed = layout.placed.map(function (p) {
      return { word: p.word, clue: p.clue, row: p.row - minR, col: p.col - minC, dir: p.dir, number: 0 };
    });
    // standard crossword numbering: scan row-major, number cells that start a word
    var n = 0;
    for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
      var startsHere = placed.some(function (p) { return p.row === rr && p.col === cc; });
      if (startsHere) {
        n++;
        placed.forEach(function (p) { if (p.row === rr && p.col === cc) p.number = n; });
      }
    }
    placed.sort(function (a, b) { return a.number - b.number || (a.dir < b.dir ? -1 : 1); });
    return { rows: rows, cols: cols, grid: grid, placed: placed, unplaced: layout.unplaced };
  }

  function generateCrossword(entries, rng) {
    rng = rng || Math.random;
    if (!entries.length) return { rows: 0, cols: 0, grid: [], placed: [], unplaced: [] };
    var best = null;
    for (var attempt = 0; attempt < 60; attempt++) {
      var result = finalize(layoutOnce(entries, rng));
      var score = result.placed.length * 1000 - result.rows * result.cols;
      if (!best || score > best.score) best = { result: result, score: score };
      if (result.unplaced.length === 0 && attempt >= 30) break;
    }
    return best.result;
  }

  function verifyCrossword(result) {
    for (var i = 0; i < result.placed.length; i++) {
      var p = result.placed[i];
      if (!p.number) return false;
      var dr = p.dir === 'A' ? 0 : 1, dc = p.dir === 'A' ? 1 : 0;
      for (var k = 0; k < p.word.length; k++) {
        if (result.grid[p.row + dr * k][p.col + dc * k] !== p.word[k]) return false;
      }
    }
    return true;
  }

  var api = {
    normalizeWord: normalizeWord, parseEntries: parseEntries,
    generateCrossword: generateCrossword, verifyCrossword: verifyCrossword
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Crossword = api;
})(typeof window !== 'undefined' ? window : globalThis);
