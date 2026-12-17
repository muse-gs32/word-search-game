// Pinyin 四线三格 practice sheet logic (project 040).
// Pure functions so Node tests can verify every syllable on the sheet.
// Tables follow the standard 汉语拼音方案 lists:
// 23 声母 (initials), 24 韵母 (finals), 16 整体认读音节.
(function (root) {
  'use strict';

  var SHENGMU = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h',
                 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];

  var YUNMU = {
    single:     ['a', 'o', 'e', 'i', 'u', 'ü'],                                  // 单韵母 6
    compound:   ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er'],          // 复韵母 9
    frontNasal: ['an', 'en', 'in', 'un', 'ün'],                                  // 前鼻韵母 5
    backNasal:  ['ang', 'eng', 'ing', 'ong']                                     // 后鼻韵母 4
  };
  var YUNMU_GROUPS = ['single', 'compound', 'frontNasal', 'backNasal'];

  var ZHENGTI = ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi',
                 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'];

  // Four tones on each single final: ā á ǎ à style.
  var TONES = {
    a: ['ā', 'á', 'ǎ', 'à'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    'ü': ['ǖ', 'ǘ', 'ǚ', 'ǜ']
  };

  // 四线三格占位 (小学语文通行教法), one entry per pinyin letter (ü, no v):
  //   upper-middle 上中格: b d f h i k l t ü  (i / ü dots sit in the upper grid)
  //   middle       中格:   a c e m n o r s u w x z
  //   middle-lower 中下格: g p q y
  //   all          三格:   j  (dot in the upper grid, hook in the lower grid)
  var CELL = {
    a: 'middle',       b: 'upper-middle', c: 'middle',       d: 'upper-middle',
    e: 'middle',       f: 'upper-middle', g: 'middle-lower', h: 'upper-middle',
    i: 'upper-middle', j: 'all',          k: 'upper-middle', l: 'upper-middle',
    m: 'middle',       n: 'middle',       o: 'middle',       p: 'middle-lower',
    q: 'middle-lower', r: 'middle',       s: 'middle',       t: 'upper-middle',
    u: 'middle',       'ü': 'upper-middle', w: 'middle',     x: 'middle',
    y: 'middle-lower', z: 'middle'
  };

  // Toned vowels count as their base letter for 占位.
  var BASE = {};
  Object.keys(TONES).forEach(function (base) {
    TONES[base].forEach(function (toned) { BASE[toned] = base; });
  });

  // 占位 of a letter or a whole syllable: the union of its letters' grids.
  // e.g. cellOf('b') = 'upper-middle', cellOf('ang') = 'middle-lower',
  // cellOf('ying') = 'all' (y reaches down, i dot reaches up).
  function cellOf(text) {
    var upper = false, lower = false;
    String(text || '').toLowerCase().split('').forEach(function (ch) {
      var cell = CELL[BASE[ch] || ch];
      if (cell === 'upper-middle' || cell === 'all') upper = true;
      if (cell === 'middle-lower' || cell === 'all') lower = true;
    });
    if (upper && lower) return 'all';
    if (upper) return 'upper-middle';
    if (lower) return 'middle-lower';
    return 'middle';
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Custom syllables: whitespace separated; keep only pinyin letters and
  // tone-marked vowels, drop everything else. Max 40 syllables, 8 chars each.
  var KEEP = /[^a-züāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]/g;
  function parseCustom(custom) {
    return String(custom || '').toLowerCase().split(/\s+/)
      .map(function (token) { return token.replace(KEEP, '').slice(0, 8); })
      .filter(function (token) { return token.length > 0; })
      .slice(0, 40);
  }

  function toRows(list) {
    return list.map(function (text) { return { text: text, cell: cellOf(text) }; });
  }

  function yunmuAll() {
    var out = [];
    YUNMU_GROUPS.forEach(function (g) { out = out.concat(YUNMU[g]); });
    return out;
  }

  function tonesAll() {
    var out = [];
    YUNMU.single.forEach(function (base) { out = out.concat(TONES[base]); });
    return out;
  }

  // Practice rows: one syllable per row.
  // type: shengmu | yunmu | zhengti | tones | custom
  function buildRows(type, custom) {
    if (type === 'yunmu') return toRows(yunmuAll());
    if (type === 'zhengti') return toRows(ZHENGTI);
    if (type === 'tones') return toRows(tonesAll());
    if (type === 'custom') return toRows(parseCustom(custom));
    return toRows(SHENGMU);
  }

  // Reference-chart sections: [{key, items:[{text, cell}]}].
  // type: table-shengmu | table-yunmu | table-zhengti
  function buildTable(type) {
    if (type === 'table-yunmu') {
      return YUNMU_GROUPS.map(function (g) {
        return { key: g, items: toRows(YUNMU[g]) };
      });
    }
    if (type === 'table-zhengti') return [{ key: 'zhengti', items: toRows(ZHENGTI) }];
    return [{ key: 'shengmu', items: toRows(SHENGMU) }];
  }

  var api = { SHENGMU: SHENGMU, YUNMU: YUNMU, YUNMU_GROUPS: YUNMU_GROUPS,
              ZHENGTI: ZHENGTI, TONES: TONES, CELL: CELL,
              cellOf: cellOf, escapeHtml: escapeHtml, parseCustom: parseCustom,
              buildRows: buildRows, buildTable: buildTable };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PinyinPractice = api;
})(typeof window !== 'undefined' ? window : this);
