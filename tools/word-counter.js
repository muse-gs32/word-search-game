// Word counter logic (project 056). Pure functions, runs fully locally —
// text never leaves the browser. Node tests verify the counting rules.
(function (root) {
  'use strict';

  var STOPWORDS = {};
  ('the a an and or but if then else of at by for with about into through ' +
   'after over between out against during without before under around among ' +
   'is are was were be been being have has had do does did will would shall ' +
   'should can could may might must i you he she it we they this that these ' +
   'those my your his her its our their me him us them as to in on not no ' +
   'so too very just').split(' ').forEach(function (w) { STOPWORDS[w] = true; });

  // Latin/digit word tokens (apostrophes inside a word stay one token).
  function latinWords(text) {
    return String(text || '').match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) || [];
  }

  // CJK characters count one per character, the usual convention for
  // Chinese/Japanese/Korean word counts.
  function cjkCount(text) {
    var m = String(text || '').match(/[㐀-鿿豈-﫿぀-ヿ가-힯]/g);
    return m ? m.length : 0;
  }

  function analyze(text) {
    var s = String(text == null ? '' : text);
    var words = latinWords(s);
    var cjk = cjkCount(s);
    var sentences = s.split(/[.!?。！？…]+/)
      .filter(function (p) { return /[A-Za-z0-9㐀-鿿]/.test(p); }).length;
    var paragraphs = s.split(/\n\s*\n/)
      .filter(function (p) { return p.trim().length > 0; }).length;
    // Reading-speed estimates, labeled as estimates in the UI:
    // ~200 English words/min, ~400 CJK characters/min.
    var minutes = words.length / 200 + cjk / 400;
    return {
      characters: Array.from(s).length,
      charactersNoSpaces: Array.from(s.replace(/\s/g, '')).length,
      words: words.length + cjk,
      latinWords: words.length,
      cjkCharacters: cjk,
      sentences: sentences,
      paragraphs: paragraphs,
      readingMinutes: minutes,
      speakingMinutes: words.length / 130 + cjk / 240
    };
  }

  // Top keywords among Latin words of 3+ letters, stopwords removed.
  function keywords(text, limit) {
    var counts = {}, total = 0;
    latinWords(text).forEach(function (w) {
      var k = w.toLowerCase();
      if (k.length < 3 || STOPWORDS[k] || /^[0-9]+$/.test(k)) return;
      counts[k] = (counts[k] || 0) + 1;
      total++;
    });
    return Object.keys(counts)
      .map(function (k) {
        return { word: k, count: counts[k],
                 percent: total ? (counts[k] / total) * 100 : 0 };
      })
      .sort(function (a, b) {
        return b.count - a.count || (a.word < b.word ? -1 : 1);
      })
      .slice(0, limit || 10);
  }

  var api = { analyze: analyze, keywords: keywords,
    latinWords: latinWords, cjkCount: cjkCount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WordCounter = api;
})(typeof window !== 'undefined' ? window : globalThis);
