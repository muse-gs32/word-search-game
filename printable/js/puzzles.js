/* Printable Puzzle Generator — pure logic, shared by browser + node tests.
   Word-search placement/verify adapted from word-search-game/js/puzzle.js;
   maze generation + BFS solution ported from christmas-pack/src/puzzles.py. */
(function (root) {
  'use strict';

  function hashSeed(str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------- Word search ---------- */
  var WS_DIRS = {
    easy:   [[0,1],[1,0],[1,1]],
    medium: [[0,1],[1,0],[1,1],[1,-1]],
    hard:   [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,1],[-1,-1]]
  };

  function normalizeWords(words) {
    var seen = {}, out = [];
    (words || []).forEach(function (w) {
      var n = String(w).toUpperCase().replace(/[^A-Z]/g, '');
      if (n.length >= 2 && !seen[n]) { seen[n] = 1; out.push(n); }
    });
    return out;
  }

  function generateWordSearch(words, size, level, seed) {
    var dirs = WS_DIRS[level] || WS_DIRS.easy;
    var rand = rng(seed == null ? Date.now() : seed);
    var list = normalizeWords(words).filter(function (w) { return w.length <= size; });
    var tooLong = normalizeWords(words).filter(function (w) { return w.length > size; });
    var sorted = list.slice().sort(function (a, b) { return b.length - a.length; });

    for (var restart = 0; restart < 60; restart++) {
      var grid = [], r, c;
      for (r = 0; r < size; r++) grid.push(new Array(size).fill(''));
      var placed = [], failed = [];
      sorted.forEach(function (word) {
        var done = false;
        for (var attempt = 0; attempt < 400 && !done; attempt++) {
          var dir = dirs[Math.floor(rand() * dirs.length)];
          var sr = Math.floor(rand() * size), sc = Math.floor(rand() * size);
          var er = sr + dir[0] * (word.length - 1), ec = sc + dir[1] * (word.length - 1);
          if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
          var ok = true;
          for (var k = 0; k < word.length; k++) {
            var cell = grid[sr + dir[0] * k][sc + dir[1] * k];
            if (cell !== '' && cell !== word[k]) { ok = false; break; }
          }
          if (!ok) continue;
          var cells = [];
          for (k = 0; k < word.length; k++) {
            var rr = sr + dir[0] * k, cc = sc + dir[1] * k;
            grid[rr][cc] = word[k]; cells.push([rr, cc]);
          }
          placed.push({ word: word, cells: cells });
          done = true;
        }
        if (!done) failed.push(word);
      });
      if (failed.length && restart < 59) continue;
      var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (r = 0; r < size; r++) for (c = 0; c < size; c++) {
        if (!grid[r][c]) grid[r][c] = letters[Math.floor(rand() * 26)];
      }
      placed.sort(function (a, b) { return a.word.localeCompare(b.word); });
      return { size: size, grid: grid, placed: placed, skipped: tooLong.concat(failed) };
    }
  }

  /* Independent check: scan the finished grid in all 8 directions. */
  function findWord(grid, word) {
    var size = grid.length, dirs = WS_DIRS.hard;
    for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
      for (var d = 0; d < dirs.length; d++) {
        var dr = dirs[d][0], dc = dirs[d][1], ok = true;
        for (var k = 0; k < word.length; k++) {
          var rr = r + dr * k, cc = c + dc * k;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size || grid[rr][cc] !== word[k]) { ok = false; break; }
        }
        if (ok) return true;
      }
    }
    return false;
  }
  function verifyWordSearch(p) {
    if (!p || !p.placed.length) return false;
    return p.placed.every(function (pl) {
      return pl.cells.length === pl.word.length &&
        pl.cells.every(function (cell, k) { return p.grid[cell[0]][cell[1]] === pl.word[k]; }) &&
        findWord(p.grid, pl.word);
    });
  }

  /* ---------- Maze (ported from christmas-pack puzzles.py gen_maze) ---------- */
  function generateMaze(cols, rows, seed) {
    var rand = rng(seed == null ? Date.now() : seed);
    var right = [], down = [], seen = [], x, y;
    for (x = 0; x < cols; x++) {
      right.push(new Array(rows).fill(true));
      down.push(new Array(rows).fill(true));
      seen.push(new Array(rows).fill(false));
    }
    var stack = [[0, 0]]; seen[0][0] = true;
    while (stack.length) {
      var cur = stack[stack.length - 1]; x = cur[0]; y = cur[1];
      var nbrs = [];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
        var nx = x + d[0], ny = y + d[1];
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !seen[nx][ny]) nbrs.push([nx, ny, d[0], d[1]]);
      });
      if (!nbrs.length) { stack.pop(); continue; }
      var pick = nbrs[Math.floor(rand() * nbrs.length)];
      var nx2 = pick[0], ny2 = pick[1], dx = pick[2], dy = pick[3];
      if (dx === 1) right[x][y] = false;
      if (dx === -1) right[nx2][ny2] = false;
      if (dy === 1) down[x][y] = false;
      if (dy === -1) down[nx2][ny2] = false;
      seen[nx2][ny2] = true; stack.push([nx2, ny2]);
    }
    // BFS solution (0,0) -> (cols-1,rows-1)
    var prev = {}; prev['0,0'] = null;
    var q = [[0, 0]];
    while (q.length) {
      var c0 = q.shift(); x = c0[0]; y = c0[1];
      if (x === cols - 1 && y === rows - 1) break;
      var moves = [];
      if (x + 1 < cols && !right[x][y]) moves.push([x + 1, y]);
      if (x - 1 >= 0 && !right[x - 1][y]) moves.push([x - 1, y]);
      if (y + 1 < rows && !down[x][y]) moves.push([x, y + 1]);
      if (y - 1 >= 0 && !down[x][y - 1]) moves.push([x, y - 1]);
      moves.forEach(function (m) {
        var key = m[0] + ',' + m[1];
        if (!(key in prev)) { prev[key] = [x, y]; q.push(m); }
      });
    }
    var endKey = (cols - 1) + ',' + (rows - 1);
    if (!(endKey in prev)) throw new Error('maze unsolvable');
    var path = [], node = [cols - 1, rows - 1];
    while (node) { path.push(node); node = prev[node[0] + ',' + node[1]]; }
    path.reverse();
    return { cols: cols, rows: rows, right: right, down: down, path: path };
  }

  function verifyMaze(m) {
    if (!m || !m.path.length) return false;
    var p = m.path;
    if (p[0][0] !== 0 || p[0][1] !== 0) return false;
    if (p[p.length - 1][0] !== m.cols - 1 || p[p.length - 1][1] !== m.rows - 1) return false;
    for (var i = 1; i < p.length; i++) {
      var x = p[i - 1][0], y = p[i - 1][1], nx = p[i][0], ny = p[i][1];
      if (Math.abs(nx - x) + Math.abs(ny - y) !== 1) return false;
      if (nx === x + 1 && m.right[x][y]) return false;
      if (nx === x - 1 && m.right[nx][ny]) return false;
      if (ny === y + 1 && m.down[x][y]) return false;
      if (ny === y - 1 && m.down[nx][ny]) return false;
    }
    return true;
  }

  /* ---------- Sudoku ---------- */
  var SUDOKU_REMOVE = { easy: 36, medium: 46, hard: 54 };

  function sudokuCandidates(grid, r, c) {
    var used = {};
    for (var i = 0; i < 9; i++) { used[grid[r][i]] = 1; used[grid[i][c]] = 1; }
    var br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (var dr = 0; dr < 3; dr++) for (var dc = 0; dc < 3; dc++) used[grid[br + dr][bc + dc]] = 1;
    var out = [];
    for (var n = 1; n <= 9; n++) if (!used[n]) out.push(n);
    return out;
  }
  function fillSudoku(grid, rand) {
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        var cands = shuffle(sudokuCandidates(grid, r, c), rand);
        for (var i = 0; i < cands.length; i++) {
          grid[r][c] = cands[i];
          if (fillSudoku(grid, rand)) return true;
          grid[r][c] = 0;
        }
        return false;
      }
    }
    return true;
  }
  function countSolutions(grid, cap) {
    var best = null, bestCands = null;
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        var cands = sudokuCandidates(grid, r, c);
        if (!cands.length) return 0;
        if (!bestCands || cands.length < bestCands.length) { best = [r, c]; bestCands = cands; }
      }
    }
    if (!best) return 1;
    var total = 0;
    for (var i = 0; i < bestCands.length && total < cap; i++) {
      grid[best[0]][best[1]] = bestCands[i];
      total += countSolutions(grid, cap - total);
      grid[best[0]][best[1]] = 0;
    }
    return total;
  }
  function generateSudoku(level, seed) {
    var rand = rng(seed == null ? Date.now() : seed);
    var solution = [];
    for (var r = 0; r < 9; r++) solution.push(new Array(9).fill(0));
    fillSudoku(solution, rand);
    var puzzle = solution.map(function (row) { return row.slice(); });
    var cells = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }), rand);
    var target = SUDOKU_REMOVE[level] || SUDOKU_REMOVE.easy;
    var removed = 0;
    for (var i = 0; i < cells.length && removed < target; i++) {
      var rr = Math.floor(cells[i] / 9), cc = cells[i] % 9, backup = puzzle[rr][cc];
      puzzle[rr][cc] = 0;
      var copy = puzzle.map(function (row) { return row.slice(); });
      if (countSolutions(copy, 2) !== 1) puzzle[rr][cc] = backup;
      else removed++;
    }
    return { puzzle: puzzle, solution: solution, removed: removed, level: level || 'easy' };
  }
  function verifySudoku(s) {
    if (!s) return false;
    function isPermutation(vals) {
      var seen = {};
      return vals.every(function (v) { if (v < 1 || v > 9 || seen[v]) return false; seen[v] = 1; return true; });
    }
    for (var i = 0; i < 9; i++) {
      if (!isPermutation(s.solution[i])) return false;
      if (!isPermutation(s.solution.map(function (row) { return row[i]; }))) return false;
      var box = [], br = Math.floor(i / 3) * 3, bc = (i % 3) * 3;
      for (var dr = 0; dr < 3; dr++) for (var dc = 0; dc < 3; dc++) box.push(s.solution[br + dr][bc + dc]);
      if (!isPermutation(box)) return false;
    }
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
      if (s.puzzle[r][c] !== 0 && s.puzzle[r][c] !== s.solution[r][c]) return false;
    }
    var copy = s.puzzle.map(function (row) { return row.slice(); });
    return countSolutions(copy, 2) === 1;
  }

  var api = {
    WS_DIRS: WS_DIRS, normalizeWords: normalizeWords,
    generateWordSearch: generateWordSearch, findWord: findWord, verifyWordSearch: verifyWordSearch,
    generateMaze: generateMaze, verifyMaze: verifyMaze,
    generateSudoku: generateSudoku, verifySudoku: verifySudoku, countSolutions: countSolutions,
    hashSeed: hashSeed
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Puzzles = api;
})(typeof window !== 'undefined' ? window : globalThis);
