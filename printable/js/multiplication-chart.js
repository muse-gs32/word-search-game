// Multiplication chart + hundred chart generator logic (project 023).
// Pure functions so Node tests can verify every number on the sheet.
(function (root) {
  'use strict';

  // Multiplication grid: rows/cols 1..size, cell = row * col.
  function buildMultiplication(size) {
    size = Math.max(2, Math.min(20, size | 0 || 9));
    var rows = [];
    for (var r = 1; r <= size; r++) {
      var row = [];
      for (var c = 1; c <= size; c++) {
        row.push({ key: 'm' + r + 'x' + c, a: r, b: c, value: r * c });
      }
      rows.push(row);
    }
    return rows;
  }

  // Hundred chart: start..end in rows of 10 (1-100, 0-99, 1-120).
  function buildHundred(start, end) {
    start = start | 0; end = end | 0;
    if (end <= start) { start = 1; end = 100; }
    var rows = [], row = [];
    for (var n = start; n <= end; n++) {
      row.push({ key: 'h' + n, value: n });
      if (row.length === 10) { rows.push(row); row = []; }
    }
    if (row.length) rows.push(row);
    return rows;
  }

  var CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function cnNumber(n) {
    if (n < 10) return CN[n];
    var tens = Math.floor(n / 10), ones = n % 10;
    var s = (tens === 1 ? '' : CN[tens]) + '十';
    if (ones) s += CN[ones];
    return s;
  }

  // Traditional 九九口诀, triangular: row a holds a×a .. a×9.
  // Product < 10 takes 得 (一一得一); >= 10 does not (三四十二).
  function koujuePhrase(a, b) {
    var p = a * b;
    return CN[a] + CN[b] + (p < 10 ? '得' : '') + cnNumber(p);
  }
  function buildKoujue() {
    var rows = [];
    for (var a = 1; a <= 9; a++) {
      var row = [];
      for (var b = a; b <= 9; b++) {
        row.push({ key: 'k' + a + 'x' + b, a: a, b: b, value: a * b,
                   phrase: koujuePhrase(a, b) });
      }
      rows.push(row);
    }
    return rows;
  }

  // Pick exactly round(total * percent/100) distinct cell keys to hide.
  function chooseHidden(keys, percent, rng) {
    rng = rng || Math.random;
    percent = Math.max(0, Math.min(100, percent || 0));
    var count = Math.round(keys.length * percent / 100);
    var pool = keys.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var hidden = {};
    for (var k = 0; k < count; k++) hidden[pool[k]] = true;
    return hidden;
  }

  function flatten(rows) {
    var out = [];
    rows.forEach(function (row) { row.forEach(function (c) { out.push(c); }); });
    return out;
  }

  var api = { buildMultiplication: buildMultiplication,
              buildHundred: buildHundred, buildKoujue: buildKoujue,
              koujuePhrase: koujuePhrase, cnNumber: cnNumber,
              chooseHidden: chooseHidden, flatten: flatten };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MultiplicationChart = api;
})(typeof window !== 'undefined' ? window : this);
