// Printable kids reading log logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var ROW_OPTIONS = [10, 15, 20, 30];
  var MAX_NAME = 40;
  var MAX_LINE = 80;
  // Row heights (mm) chosen so header + rows + footer fit one portrait
  // page (238mm printable height at 10mm margins on A4 / US Letter).
  var ROW_HEIGHT_MM = { 10: 14, 15: 10, 20: 7.8, 30: 5.4 };
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function clean(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || MAX_LINE);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clampRows(rows) {
    return ROW_OPTIONS.indexOf(rows) >= 0 ? rows : 20;
  }
  function rowHeightMm(rows) {
    return ROW_HEIGHT_MM[clampRows(rows)];
  }
  // Parse a YYYY-MM-DD date-input value. Returns {y, m, d} for a real
  // calendar date, null for empty/invalid input (e.g. Feb 30).
  function parseDateInput(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s == null ? '' : s).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return null;
    }
    return { y: y, m: mo, d: d };
  }
  function formatDate(y, m, d, lang) {
    if (lang === 'zh') return m + '月' + d + '日';
    return MONTHS_EN[m - 1] + ' ' + d;
  }
  // One date label per row starting at startStr, rolling over month and
  // year ends. Invalid/empty start = all blank (write dates by hand).
  function dateSequence(startStr, rows, lang) {
    var n = clampRows(rows);
    var start = parseDateInput(startStr);
    var out = [];
    for (var i = 0; i < n; i++) {
      if (!start) { out.push(''); continue; }
      var dt = new Date(Date.UTC(start.y, start.m - 1, start.d + i));
      out.push(formatDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), lang));
    }
    return out;
  }
  function stars() { return '☆☆☆☆☆'; }
  function titleFor(name, lang) {
    var n = clean(name, MAX_NAME);
    if (lang === 'zh') return n ? n + '的阅读记录' : '我的阅读记录';
    return n ? n + '’s Reading Log' : 'My Reading Log';
  }
  var api = {
    ROW_OPTIONS: ROW_OPTIONS, MAX_NAME: MAX_NAME, MAX_LINE: MAX_LINE,
    ROW_HEIGHT_MM: ROW_HEIGHT_MM, MONTHS_EN: MONTHS_EN,
    clean: clean, escapeHtml: escapeHtml, clampRows: clampRows,
    rowHeightMm: rowHeightMm, parseDateInput: parseDateInput,
    formatDate: formatDate, dateSequence: dateSequence,
    stars: stars, titleFor: titleFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ReadingLog = api;
})(typeof window !== 'undefined' ? window : globalThis);
