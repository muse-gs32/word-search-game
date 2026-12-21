// Printable certificate logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var MAX_NAMES = 40;
  var MAX_NAME = 60;
  var MAX_LINE = 160;
  // Preset awards. title/reason per language; reason is the "for ..." line.
  var PRESETS = {
    achievement: {
      en: { title: 'Certificate of Achievement', reason: 'for outstanding achievement and hard work' },
      zh: { title: '成就奖状', reason: '表彰其出色的成绩与不懈的努力' }
    },
    star: {
      en: { title: 'Star Student', reason: 'for shining bright in class this week' },
      zh: { title: '明星学员', reason: '表彰其本周在课堂上的出色表现' }
    },
    reading: {
      en: { title: 'Reading Champion', reason: 'for reading lots of wonderful books' },
      zh: { title: '阅读之星', reason: '表彰其热爱阅读、读了许多好书' }
    },
    math: {
      en: { title: 'Math Whiz', reason: 'for excellent work in mathematics' },
      zh: { title: '数学之星', reason: '表彰其在数学学习中的优异表现' }
    },
    kindness: {
      en: { title: 'Kindness Award', reason: 'for being kind and helpful to everyone' },
      zh: { title: '友善奖', reason: '表彰其乐于助人、友善待人' }
    },
    attendance: {
      en: { title: 'Perfect Attendance', reason: 'for coming to school every single day' },
      zh: { title: '全勤奖', reason: '表彰其每天准时到校、从不缺席' }
    },
    improved: {
      en: { title: 'Most Improved', reason: 'for making wonderful progress this term' },
      zh: { title: '进步奖', reason: '表彰其本学期取得了了不起的进步' }
    },
    participation: {
      en: { title: 'Certificate of Participation', reason: 'for taking part with enthusiasm' },
      zh: { title: '参与奖状', reason: '表彰其积极热情地参与活动' }
    },
    custom: {
      en: { title: 'Certificate of Achievement', reason: '' },
      zh: { title: '奖状', reason: '' }
    }
  };
  var PRESENTED = {
    en: 'This certificate is proudly presented to',
    zh: '兹授予'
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
  // share a name), capped at MAX_NAMES. Empty list = one blank certificate.
  function parseNames(text) {
    var names = [];
    String(text == null ? '' : text).split(/\r?\n/).forEach(function (line) {
      var name = clean(line, MAX_NAME);
      if (name) names.push(name);
    });
    return names.slice(0, MAX_NAMES);
  }
  function preset(key, lang) {
    var p = PRESETS[key] || PRESETS.achievement;
    return p[lang === 'zh' ? 'zh' : 'en'];
  }
  // Display width units: CJK chars count double.
  function widthUnits(s) {
    var w = 0;
    String(s).split('').forEach(function (ch) {
      w += /[　-〿㐀-鿿豈-﫿＀-￯]/.test(ch) ? 2 : 1;
    });
    return w;
  }
  // Name font-size class so long names still fit one line.
  function nameSizeClass(name) {
    var w = widthUnits(name || '');
    if (w <= 14) return 'cert-name-xl';
    if (w <= 22) return 'cert-name-lg';
    if (w <= 32) return 'cert-name-md';
    return 'cert-name-sm';
  }
  function titleSizeClass(title) {
    var w = widthUnits(title || '');
    if (w <= 30) return 'cert-title-lg';
    if (w <= 44) return 'cert-title-md';
    return 'cert-title-sm';
  }
  var api = {
    MAX_NAMES: MAX_NAMES, MAX_NAME: MAX_NAME, MAX_LINE: MAX_LINE,
    PRESETS: PRESETS, PRESENTED: PRESENTED,
    clean: clean, escapeHtml: escapeHtml, parseNames: parseNames,
    preset: preset, widthUnits: widthUnits,
    nameSizeClass: nameSizeClass, titleSizeClass: titleSizeClass
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Certificates = api;
})(typeof window !== 'undefined' ? window : globalThis);
