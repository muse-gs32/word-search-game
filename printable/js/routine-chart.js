// Morning / bedtime routine chart generator logic (project 024).
// Pure functions so Node tests can verify presets, ordering and grids.
(function (root) {
  'use strict';

  var MAX_TEXT = 24;   // custom step name cap (characters)
  var MAX_STEPS = 10;  // keep the chart to one printable page

  var PRESETS = {
    morning: [
      { id: 'm-wake',      icon: '🛏️', zh: '起床',     en: 'Wake up' },
      { id: 'm-toilet',    icon: '🚽', zh: '上厕所',   en: 'Use the toilet' },
      { id: 'm-brush',     icon: '🪥', zh: '刷牙',     en: 'Brush teeth' },
      { id: 'm-wash-face', icon: '💧', zh: '洗脸',     en: 'Wash face' },
      { id: 'm-dress',     icon: '👕', zh: '穿衣服',   en: 'Get dressed' },
      { id: 'm-breakfast', icon: '🥣', zh: '吃早餐',   en: 'Eat breakfast' },
      { id: 'm-backpack',  icon: '🎒', zh: '收拾书包', en: 'Pack school bag' },
      { id: 'm-shoes',     icon: '👟', zh: '穿鞋出门', en: 'Shoes on, out the door' }
    ],
    bedtime: [
      { id: 'b-tidy',    icon: '🧸', zh: '收玩具', en: 'Tidy up toys' },
      { id: 'b-bath',    icon: '🛁', zh: '洗澡',   en: 'Take a bath' },
      { id: 'b-pajamas', icon: '👚', zh: '换睡衣', en: 'Put on pajamas' },
      { id: 'b-brush',   icon: '🪥', zh: '刷牙',   en: 'Brush teeth' },
      { id: 'b-toilet',  icon: '🚽', zh: '上厕所', en: 'Use the toilet' },
      { id: 'b-story',   icon: '📖', zh: '读故事', en: 'Read a story' },
      { id: 'b-lights',  icon: '💡', zh: '关灯',   en: 'Lights out' },
      { id: 'b-sleep',   icon: '😴', zh: '睡觉',   en: 'Go to sleep' }
    ]
  };

  var DAYS = [
    { zh: '周一', en: 'Mon' }, { zh: '周二', en: 'Tue' },
    { zh: '周三', en: 'Wed' }, { zh: '周四', en: 'Thu' },
    { zh: '周五', en: 'Fri' }, { zh: '周六', en: 'Sat' },
    { zh: '周日', en: 'Sun' }
  ];

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Trim + cap length by code points so emoji/CJK are not split.
  function cleanText(s, max) {
    var t = String(s == null ? '' : s).trim();
    var chars = Array.from(t);
    if (chars.length > (max || MAX_TEXT)) t = chars.slice(0, max || MAX_TEXT).join('').trim();
    return t;
  }

  var customSeq = 0;
  // Normalize a user-added step; returns null when the text is empty.
  function makeCustomStep(text, icon, id) {
    var name = cleanText(text);
    if (!name) return null;
    var ic = cleanText(icon, 4) || '⭐';
    return { id: id || ('c' + (++customSeq)), icon: ic,
             zh: name, en: name, custom: true };
  }

  function copyStep(s) {
    var out = { id: s.id, icon: s.icon || '⭐', zh: s.zh, en: s.en };
    if (s.custom) out.custom = true;
    return out;
  }

  // Build the printable step list.
  // preset: 'morning' | 'bedtime' (unknown falls back to morning).
  // selectedIds: ids in display order (preset or custom ids); null/undefined
  //   means every preset step followed by every custom step.
  // custom: array of custom step objects (see makeCustomStep); entries with
  //   enabled === false are dropped when selectedIds is null.
  function buildChart(preset, selectedIds, custom) {
    var base = PRESETS[preset] || PRESETS.morning;
    var customs = (custom || []).map(function (c) {
      var o = typeof c === 'string' ? makeCustomStep(c) : c;
      if (!o || !cleanText(o.zh || o.en)) return null;
      var s = copyStep(o);
      s.zh = cleanText(s.zh || s.en); s.en = cleanText(s.en || s.zh);
      s.custom = true;
      s.enabled = o.enabled !== false;
      return s;
    }).filter(Boolean);
    if (selectedIds == null) {
      return base.map(copyStep).concat(
        customs.filter(function (c) { return c.enabled; }).map(copyStep));
    }
    var pool = {};
    base.concat(customs).forEach(function (s) { pool[s.id] = s; });
    var seen = {}, out = [];
    selectedIds.forEach(function (id) {
      if (pool[id] && !seen[id]) { seen[id] = true; out.push(copyStep(pool[id])); }
    });
    return out;
  }

  // Move list[i] one place up (dir -1 / 'up') or down (dir 1 / 'down').
  // Returns a new array; boundary or invalid moves return an unchanged copy.
  function moveStep(list, i, dir) {
    var out = (list || []).slice();
    var d = (dir === 'up' || dir === -1) ? -1
          : (dir === 'down' || dir === 1) ? 1 : 0;
    var j = i + d;
    if (!d || i < 0 || i >= out.length || j < 0 || j >= out.length) return out;
    var t = out[i]; out[i] = out[j]; out[j] = t;
    return out;
  }

  // Weekly check-off grid: one row per step, 7 day cells per row.
  function weekGrid(steps) {
    return (steps || []).map(function (step) {
      return { step: step, cells: DAYS.map(function (day, i) {
        return { day: i, zh: day.zh, en: day.en, checked: false };
      }) };
    });
  }

  var api = { PRESETS: PRESETS, DAYS: DAYS, MAX_TEXT: MAX_TEXT,
              MAX_STEPS: MAX_STEPS, escapeHtml: escapeHtml,
              cleanText: cleanText, makeCustomStep: makeCustomStep,
              buildChart: buildChart, moveStep: moveStep, weekGrid: weekGrid };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RoutineChart = api;
})(typeof window !== 'undefined' ? window : this);
