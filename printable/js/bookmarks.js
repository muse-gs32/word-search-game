// Printable name bookmark logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var MAX_NAMES = 40;
  var MAX_NAME = 40;
  var MAX_LINE = 80;
  var PER_PAGE = 4;
  // Theme symbols: filled for the color style, hollow for coloring style.
  var THEMES = {
    stars: { filled: '★', hollow: '☆' },
    hearts: { filled: '♥', hollow: '♡' },
    snow: { filled: '❄', hollow: '❄' },
    books: { filled: '✦', hollow: '✧' },
    plain: { filled: '•', hollow: '○' }
  };
  var DEFAULT_MESSAGE = {
    en: 'Reading is my superpower',
    zh: '爱读书，读好书'
  };
  function clean(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || MAX_LINE);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // One name per line. Blank lines skipped, duplicates kept (two kids can
  // share a name), capped at MAX_NAMES. Empty list = blank bookmarks.
  function parseNames(text) {
    return String(text == null ? '' : text).split(/\r?\n/)
      .map(function (s) { return clean(s, MAX_NAME); })
      .filter(function (s) { return s.length > 0; })
      .slice(0, MAX_NAMES);
  }
  // Repeat each name `copies` times (1, 2 or 4). No names -> one blank
  // sheet of PER_PAGE bookmarks to fill in by hand.
  function expand(names, copies) {
    var c = [1, 2, 4].indexOf(copies) >= 0 ? copies : 1;
    if (!names.length) return [null, null, null, null];
    var out = [];
    names.forEach(function (n) { for (var i = 0; i < c; i++) out.push(n); });
    return out;
  }
  // Split a flat bookmark list into print sheets of PER_PAGE.
  function chunkPages(list) {
    var pages = [];
    for (var i = 0; i < list.length; i += PER_PAGE) {
      pages.push(list.slice(i, i + PER_PAGE));
    }
    return pages.length ? pages : [[null, null, null, null]];
  }
  // Display width units: CJK/fullwidth chars count double.
  function widthUnits(s) {
    var w = 0;
    String(s).split('').forEach(function (ch) {
      w += /[　-鿿豈-﫿＀-￯]/.test(ch) ? 2 : 1;
    });
    return w;
  }
  // Bigger names get smaller type so they stay inside the bookmark.
  function nameSizeClass(name) {
    var w = widthUnits(name || '');
    if (w <= 6) return 'bm-name-xl';
    if (w <= 10) return 'bm-name-lg';
    if (w <= 16) return 'bm-name-md';
    return 'bm-name-sm';
  }
  function symbol(theme, style) {
    var t = THEMES[theme] || THEMES.stars;
    return style === 'coloring' ? t.hollow : t.filled;
  }
  var api = {
    MAX_NAMES: MAX_NAMES, MAX_NAME: MAX_NAME, MAX_LINE: MAX_LINE,
    PER_PAGE: PER_PAGE, THEMES: THEMES, DEFAULT_MESSAGE: DEFAULT_MESSAGE,
    clean: clean, escapeHtml: escapeHtml, parseNames: parseNames,
    expand: expand, chunkPages: chunkPages, widthUnits: widthUnits,
    nameSizeClass: nameSizeClass, symbol: symbol
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Bookmarks = api;
})(typeof window !== 'undefined' ? window : globalThis);
