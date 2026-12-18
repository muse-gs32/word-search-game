// Name tracing worksheet logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var MAX_LEN = 24;
  var MAX_NAMES = 30; // class roster cap: one printed page per name
  // Approx. character cells that fit one printed row at each size.
  var CELLS = { large: 14, medium: 20, small: 28 };
  // 田字格 cells per row at each size (square cells, fewer than letters).
  var TIAN_CELLS = { large: 8, medium: 10, small: 14 };

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || MAX_LEN);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function applyCase(name, mode) {
    var s = cleanText(name);
    if (mode === 'upper') return s.toUpperCase();
    if (mode === 'lower') return s.toLowerCase();
    if (mode === 'title') {
      return s.toLowerCase().replace(/(^|[\s\-'])(\S)/g, function (m, sep, ch) {
        return sep + ch.toUpperCase();
      });
    }
    return s; // asis
  }
  // Display width: CJK / full-width chars count double.
  function widthOf(s) {
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      w += /[　-鿿豈-﫿＀-￯]/.test(s[i]) ? 2 : 1;
    }
    return w;
  }
  // Repeat the name across a row (two spaces between) without overflowing.
  function repeatAcross(name, size) {
    var s = cleanText(name);
    if (!s) return '';
    var cells = CELLS[size] || CELLS.medium;
    var w = widthOf(s);
    var count = Math.max(1, Math.min(6, Math.floor((cells + 2) / (w + 2))));
    var parts = [];
    for (var i = 0; i < count; i++) parts.push(s);
    return parts.join('  ');
  }
  function clampInt(v, lo, hi, dflt) {
    var n = parseInt(v, 10);
    if (isNaN(n)) return dflt;
    return Math.max(lo, Math.min(hi, n));
  }
  // Rows: 1 solid model row, traceRows fading rows, blankRows empty rows.
  function buildRows(name, opts) {
    opts = opts || {};
    var text = applyCase(name, opts.caseMode || 'asis');
    if (!text) return [];
    var size = CELLS[opts.size] ? opts.size : 'medium';
    var traceRows = clampInt(opts.traceRows, 1, 8, 4);
    var blankRows = clampInt(opts.blankRows, 0, 3, 1);
    var line = repeatAcross(text, size);
    var script = resolveScript(text, opts.scriptMode || 'auto');
    // 田字格: one char per cell; widen the row rather than truncate a
    // long name, so every character of the name always appears.
    var charCount = Array.from(text.replace(/\s+/g, '')).length;
    var cellsPerRow = Math.max(TIAN_CELLS[size], Math.min(charCount, MAX_LEN));
    function decorate(row) {
      row.script = script;
      if (script === 'zh') {
        row.cellsPerRow = cellsPerRow;
        row.cells = row.kind === 'blank'
          ? Array(cellsPerRow).fill('')
          : cellChars(text, cellsPerRow);
      }
      return row;
    }
    var rows = [decorate({ kind: 'model', text: line, opacity: 1 })];
    for (var i = 0; i < traceRows; i++) {
      var t = traceRows === 1 ? 0 : i / (traceRows - 1);
      rows.push(decorate({ kind: 'trace', text: line, opacity: +(0.6 - 0.38 * t).toFixed(2) }));
    }
    for (var j = 0; j < blankRows; j++) {
      rows.push(decorate({ kind: 'blank', text: '', opacity: 0 }));
    }
    return rows;
  }

  // 'zh' when the name is mostly CJK (田字格), else 'en' (three-line).
  function detectScript(name) {
    var s = cleanText(name);
    var cjk = 0, other = 0;
    Array.from(s).forEach(function (ch) {
      if (/[　-鿿豈-﫿\u{20000}-\u{2FA1F}]/u.test(ch)) cjk++;
      else if (/\S/.test(ch)) other++;
    });
    return cjk > 0 && cjk >= other ? 'zh' : 'en';
  }
  function resolveScript(name, mode) {
    return mode === 'en' || mode === 'zh' ? mode : detectScript(name);
  }
  // One name per line (class roster). Blank lines dropped, capped.
  function parseNames(text) {
    return String(text == null ? '' : text).split(/\r?\n/)
      .map(function (line) { return cleanText(line); })
      .filter(function (line) { return line.length > 0; })
      .slice(0, MAX_NAMES);
  }
  // Characters laid into 田字格 cells, repeated to fill the row.
  function cellChars(name, cellsPerRow) {
    var chars = Array.from(cleanText(name).replace(/\s+/g, ''));
    if (!chars.length || !(cellsPerRow > 0)) return [];
    var out = [];
    // Whole repeats only: never end a row with half a name.
    while (out.length + chars.length <= cellsPerRow) {
      for (var i = 0; i < chars.length; i++) out.push(chars[i]);
      if (out.length < cellsPerRow) out.push(''); // gap between repeats
    }
    if (!out.length) out = chars.slice(0, cellsPerRow); // name wider than row
    while (out.length < cellsPerRow) out.push('');
    return out;
  }

  var api = { MAX_LEN: MAX_LEN, MAX_NAMES: MAX_NAMES, CELLS: CELLS,
    TIAN_CELLS: TIAN_CELLS,
    cleanText: cleanText, escapeHtml: escapeHtml, applyCase: applyCase,
    widthOf: widthOf, repeatAcross: repeatAcross, buildRows: buildRows,
    detectScript: detectScript, resolveScript: resolveScript,
    parseNames: parseNames, cellChars: cellChars };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NameTracing = api;
})(typeof window !== 'undefined' ? window : globalThis);
