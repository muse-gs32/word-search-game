// Name coloring page logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var MAX_LEN = 20;
  var THEMES = {
    stars: ['☆', '✧', '○', '✩'],
    hearts: ['♡', '○', '♡', '✧'],
    christmas: ['☆', '✧', '♡', '○'],
    birthday: ['☆', '♡', '○', '✧'],
    none: []
  };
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
      return s.replace(/(^|[\s\-'])(\S)/g, function (m, sep, ch) {
        return sep + ch.toUpperCase();
      });
    }
    return s;
  }
  function widthOf(s) {
    var w = 0;
    Array.from(String(s)).forEach(function (ch) {
      if (/[　-鿿豈-﫿＀-￯]/.test(ch)) w += 2;
      else if (/[WMwm@%]/.test(ch)) w += 1.55;
      else if (/[iljI.,'!| ]/.test(ch)) w += 0.5;
      else w += 1;
    });
    return w;
  }
  // layout: 'wrap' one word per line when long, 'line' single line,
  // 'stack' one character per line (door-sign style).
  function splitLines(name, layout) {
    var s = cleanText(name);
    if (!s) return [];
    if (layout === 'stack') return Array.from(s.replace(/\s+/g, ''));
    if (layout === 'line') return [s];
    var words = s.split(' ');
    if (words.length === 1) return [s];
    return words;
  }
  // Font size in container-query units so the longest line fills width.
  function fontCqw(lines) {
    if (!lines.length) return 20;
    var maxW = Math.max.apply(null, lines.map(widthOf));
    var byWidth = 138 / Math.max(maxW, 1); // weighted width, safety margin
    var byHeight = 76 / lines.length;
    return Math.max(2.5, Math.min(48, Math.min(byWidth, byHeight)));
  }
  function borderRow(theme, count) {
    var set = THEMES[theme] || [];
    if (!set.length) return '';
    var n = Math.max(4, Math.min(24, count || 14));
    var out = [];
    for (var i = 0; i < n; i++) out.push(set[i % set.length]);
    return out.join(' ');
  }
  function strokePx(mode) {
    return { thin: 2, medium: 3.5, thick: 5.5 }[mode] || 3.5;
  }
  // Stroke as em so it scales with the giant letters.
  function strokeEm(mode) {
    return { thin: 0.012, medium: 0.02, thick: 0.032 }[mode] || 0.02;
  }
  var api = { MAX_LEN: MAX_LEN, THEMES: THEMES, cleanText: cleanText,
    escapeHtml: escapeHtml, applyCase: applyCase, widthOf: widthOf,
    splitLines: splitLines, fontCqw: fontCqw, borderRow: borderRow,
    strokePx: strokePx, strokeEm: strokeEm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NameColoring = api;
})(typeof window !== 'undefined' ? window : globalThis);
