// Printable flashcard logic: pure functions, testable in Node.
(function (root) {
  'use strict';
  var MAX_CARDS = 96;
  var MAX_FRONT = 60;
  var MAX_BACK = 120;
  // Preset decks: front = English word, back = Chinese meaning.
  var DECKS = {
    animals: [
      ['cat', '猫'], ['dog', '狗'], ['bird', '鸟'], ['fish', '鱼'],
      ['horse', '马'], ['cow', '牛'], ['pig', '猪'], ['sheep', '羊'],
      ['duck', '鸭子'], ['rabbit', '兔子'], ['bear', '熊'], ['lion', '狮子'],
      ['tiger', '老虎'], ['elephant', '大象'], ['monkey', '猴子'], ['frog', '青蛙']
    ],
    colors: [
      ['red', '红色'], ['blue', '蓝色'], ['green', '绿色'], ['yellow', '黄色'],
      ['orange', '橙色'], ['purple', '紫色'], ['pink', '粉色'], ['brown', '棕色'],
      ['black', '黑色'], ['white', '白色'], ['gray', '灰色'], ['gold', '金色']
    ],
    numbers: [
      ['one', '一'], ['two', '二'], ['three', '三'], ['four', '四'],
      ['five', '五'], ['six', '六'], ['seven', '七'], ['eight', '八'],
      ['nine', '九'], ['ten', '十'], ['eleven', '十一'], ['twelve', '十二']
    ],
    christmas: [
      ['Santa', '圣诞老人'], ['reindeer', '驯鹿'], ['snowman', '雪人'],
      ['Christmas tree', '圣诞树'], ['gift', '礼物'], ['star', '星星'],
      ['bell', '铃铛'], ['candle', '蜡烛'], ['snowflake', '雪花'],
      ['stocking', '圣诞袜'], ['angel', '天使'], ['sled', '雪橇']
    ],
    sight: [
      ['the', '这；那'], ['and', '和'], ['is', '是'], ['you', '你'],
      ['that', '那个'], ['it', '它'], ['he', '他'], ['she', '她'],
      ['we', '我们'], ['they', '他们'], ['my', '我的'], ['your', '你的'],
      ['here', '这里'], ['there', '那里'], ['where', '哪里'], ['what', '什么']
    ]
  };
  function clean(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // One card per line: "front | back" (also = , tab, full-width colon).
  // A line with no separator is a front-only card. Blank lines skipped.
  function parseCards(text) {
    var cards = [];
    String(text == null ? '' : text).split(/\r?\n/).forEach(function (line) {
      var m = line.split(/\s*(?:\||=|\t|：)\s*/);
      var front = clean(m[0], MAX_FRONT);
      if (!front) return;
      var back = clean(m.slice(1).join(' | '), MAX_BACK);
      cards.push({ front: front, back: back });
    });
    return cards.slice(0, MAX_CARDS);
  }
  function deckText(name) {
    var deck = DECKS[name] || [];
    return deck.map(function (p) { return p[0] + ' | ' + p[1]; }).join('\n');
  }
  function shuffle(cards, rand) {
    var a = cards.slice();
    var r = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // Split into print sheets of perPage cards (2 columns).
  function sheets(cards, perPage) {
    var per = [4, 6, 8, 12].indexOf(perPage) >= 0 ? perPage : 8;
    var out = [];
    for (var i = 0; i < cards.length; i += per) out.push(cards.slice(i, i + per));
    return out;
  }
  // Back sheet for double-sided (long-edge flip): mirror each row of 2
  // so every answer lands behind its own front. Pads short rows.
  function mirrorBacks(sheet) {
    var out = [];
    for (var i = 0; i < sheet.length; i += 2) {
      var left = sheet[i], right = sheet[i + 1] || null;
      out.push(right, left);
    }
    return out;
  }
  // Font size class by text length so long words still fit the card.
  function sizeClass(text) {
    var len = Array.from(String(text || '')).length;
    if (len <= 8) return 'fc-xl';
    if (len <= 16) return 'fc-lg';
    if (len <= 32) return 'fc-md';
    return 'fc-sm';
  }
  var api = {
    MAX_CARDS: MAX_CARDS, DECKS: DECKS, clean: clean, escapeHtml: escapeHtml,
    parseCards: parseCards, deckText: deckText, shuffle: shuffle,
    sheets: sheets, mirrorBacks: mirrorBacks, sizeClass: sizeClass
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Flashcards = api;
})(typeof window !== 'undefined' ? window : globalThis);
