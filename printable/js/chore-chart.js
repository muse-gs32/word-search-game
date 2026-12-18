// Chore chart / reward sticker chart generator logic (project 011).
// Pure functions so Node tests can verify presets and the weekly grid.
(function (root) {
  'use strict';

  function chore(id, icon, zh, en) { return { id: id, icon: icon, zh: zh, en: en }; }

  // Age bands follow common pediatric guidance: toddlers get simple
  // self-care jobs, older kids take on real household tasks. Parents can
  // untick anything that does not fit their child.
  var PRESETS = {
    '3-5': [
      chore('a-toys', '🧸', '收玩具', 'Put toys away'),
      chore('a-books', '📚', '把书放回书架', 'Books back on shelf'),
      chore('a-shoes', '👟', '鞋子摆整齐', 'Line up shoes'),
      chore('a-teeth', '🪥', '自己刷牙', 'Brush teeth'),
      chore('a-hands', '🧼', '饭前洗手', 'Wash hands before meals'),
      chore('a-plate', '🍽️', '把碗端到水槽', 'Carry plate to sink'),
      chore('a-clothes', '🧺', '脏衣服放进篮子', 'Dirty clothes in basket'),
      chore('a-plant', '🪴', '给小植物浇水', 'Water the plant')
    ],
    '6-8': [
      chore('b-bed', '🛏️', '整理床铺', 'Make the bed'),
      chore('b-table', '🍴', '摆餐具', 'Set the table'),
      chore('b-dishes', '🍽️', '收拾碗筷', 'Clear the table'),
      chore('b-trash', '🗑️', '倒小垃圾桶', 'Empty small trash bin'),
      chore('b-sweep', '🧹', '扫自己的房间', 'Sweep own room'),
      chore('b-bag', '🎒', '自己收拾书包', 'Pack school bag'),
      chore('b-pet', '🐾', '喂宠物/换水', 'Feed pet / fresh water'),
      chore('b-laundry', '👕', '叠自己的衣服', 'Fold own clothes')
    ],
    '9+': [
      chore('c-vacuum', '🌀', '吸尘客厅', 'Vacuum living room'),
      chore('c-bathroom', '🚿', '擦洗手台', 'Wipe bathroom sink'),
      chore('c-cook', '🍳', '帮忙做一顿饭', 'Help cook a meal'),
      chore('c-laundry', '🧺', '洗一机衣服', 'Run a laundry load'),
      chore('c-trash', '♻️', '垃圾分类带下楼', 'Sort trash, take it out'),
      chore('c-desk', '🗂️', '整理书桌', 'Tidy the desk'),
      chore('c-shop', '🛒', '列购物清单', 'Write shopping list'),
      chore('c-sibling', '🤝', '陪弟弟妹妹读书', 'Read to younger sibling')
    ]
  };

  var DAYS = [
    { zh: '周一', en: 'Mon' }, { zh: '周二', en: 'Tue' },
    { zh: '周三', en: 'Wed' }, { zh: '周四', en: 'Thu' },
    { zh: '周五', en: 'Fri' }, { zh: '周六', en: 'Sat' },
    { zh: '周日', en: 'Sun' }
  ];

  var MAX_CHORES = 10; // one printable page with 7 day columns

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || 24);
  }

  function presetFor(age) { return PRESETS[age] || PRESETS['6-8']; }

  function makeCustomChore(text, icon, id) {
    var name = cleanText(text, 24);
    if (!name) return null;
    return { id: id || ('c-' + name), icon: cleanText(icon, 4) || '⭐',
             zh: name, en: name, custom: true };
  }

  // selectedIds null = all preset chores; unknown/duplicate ids dropped,
  // order follows selectedIds, result capped at MAX_CHORES.
  function buildChart(age, selectedIds, customChores) {
    var preset = presetFor(age);
    var byId = {};
    preset.forEach(function (c) { byId[c.id] = c; });
    (customChores || []).forEach(function (c) {
      if (c && c.id) byId[c.id] = c;
    });
    var ids;
    if (selectedIds == null) {
      ids = preset.map(function (c) { return c.id; })
        .concat((customChores || []).filter(function (c) {
          return c && c.enabled !== false;
        }).map(function (c) { return c.id; }));
    } else {
      ids = selectedIds;
    }
    var seen = {}, out = [];
    ids.forEach(function (id) {
      if (byId[id] && !seen[id] && out.length < MAX_CHORES) {
        seen[id] = true;
        out.push(Object.assign({}, byId[id]));
      }
    });
    return out;
  }

  // Weekly grid model: one row per chore, 7 star cells (Mon..Sun).
  function weekGrid(chores) {
    return (chores || []).map(function (c) {
      return { chore: c, cells: DAYS.map(function (d) { return d.en; }) };
    });
  }

  function maxStars(chores) { return (chores || []).length * 7; }

  var api = { PRESETS: PRESETS, DAYS: DAYS, MAX_CHORES: MAX_CHORES,
    escapeHtml: escapeHtml, cleanText: cleanText, presetFor: presetFor,
    makeCustomChore: makeCustomChore, buildChart: buildChart,
    weekGrid: weekGrid, maxStars: maxStars };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ChoreChart = api;
})(typeof window !== 'undefined' ? window : globalThis);
