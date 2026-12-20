/* Mini-games hall — shared daily challenge, streak, timer, share helpers.
   Pure date/seed/streak logic is exported for node tests. */
(function (root) {
  'use strict';

  function dateKey(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function shiftKey(key, deltaDays) {
    var p = key.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + deltaDays);
    return dateKey(d);
  }
  function hashSeed(str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffleSeeded(arr, seed) {
    var rand = rng(seed), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function dailySeed(game, key) { return 'games-' + game + '-' + (key || dateKey()); }
  // Weekday difficulty ramp, same idea as the word-search daily.
  function dailyLevel(d) {
    var day = (d || new Date()).getDay();
    return (day === 0 || day === 6) ? 'easy' : (day === 1 || day === 2) ? 'easy' : (day === 3 || day === 4 || day === 5) ? 'medium' : 'easy'; /* weekend family peak: never hard */
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  // Pure streak transition: given stored state and today's key, return new state.
  function nextStreak(st, today) {
    st = st || {};
    if (st.last === today) return { last: today, streak: st.streak || 1, best: Math.max(st.best || 0, st.streak || 1) };
    var streak = st.last === shiftKey(today, -1) ? (st.streak || 0) + 1 : 1;
    return { last: today, streak: streak, best: Math.max(st.best || 0, streak) };
  }

  var COMMON_I18N = {
    en: {
      brand: 'Puzzle Games', 'nav-hall': 'Games Hall', 'nav-sudoku': 'Sudoku',
      'nav-maze': 'Maze', 'nav-spot': 'Spot the Difference', 'nav-color': 'Color by Sums',
      'nav-scramble': 'Word Scramble', 'nav-printable': 'Printables', 'nav-wordsearch': 'Word Search',
      'nav-spot2': 'Spot the Difference 2',
      daily: '📅 Daily challenge', newgame: 'New game', share: 'Share result',
      easy: 'Easy', medium: 'Medium', hard: 'Hard', difficulty: 'Difficulty',
      'streak-line': '🔥 Daily streak <b>{n}</b> · Best <b>{best}</b>{done}',
      'streak-done': ' · ✓ Done today, come back tomorrow!',
      'streak-todo': ' · Finish today\'s daily to keep it going',
      'daily-mode': 'Daily challenge · {date} · {level}',
      'free-mode': 'Free play',
      win: '🎉 You did it!', 'win-time': 'Finished in {time}',
      'new-best': ' · 🏆 New best time!',
      'pack-h': 'Activities for the kids, too',
      'pack-p': 'The <strong>Nuonuo &amp; Ali Christmas Activity Pack</strong> has 54 printable pages — mazes, word searches, spot-the-difference and coloring — for kids ages 4–8.',
      'pack-btn': 'Get the 54-page pack — $2.49 (50% off, was $4.99)',
      'footer-line': 'Free mini games · Printables at',
      copied: 'Copied! Paste it anywhere to challenge friends.',
      'confirm-leave': 'You have progress in this game. Switch and lose it?',
      'hint-region': '💡 Look in the glowing area!', 'resumed': '↩ Progress restored — keep going!'
    },
    zh: {
      brand: '小游戏大厅', 'nav-hall': '游戏大厅', 'nav-sudoku': '数独',
      'nav-maze': '迷宫闯关', 'nav-spot': '找不同', 'nav-color': '按算式涂色',
      'nav-scramble': '单词乱序', 'nav-printable': '打印版', 'nav-wordsearch': '找词',
      'nav-spot2': '找不同2',
      daily: '📅 每日挑战', newgame: '新开一局', share: '分享成绩',
      easy: '简单', medium: '中等', hard: '困难', difficulty: '难度',
      'streak-line': '🔥 每日打卡 <b>{n}</b> 天 · 最佳 <b>{best}</b> 天{done}',
      'streak-done': ' · ✓ 今日已完成，明天再来！',
      'streak-todo': ' · 完成今日挑战续上打卡',
      'daily-mode': '每日挑战 · {date} · {level}',
      'free-mode': '自由练习',
      win: '🎉 完成了！', 'win-time': '用时 {time}',
      'new-best': ' · 🏆 新纪录！',
      'pack-h': '也有给孩子们的活动',
      'pack-p': '<strong>《糯糯和阿栗》圣诞亲子活动包</strong>共 54 页可打印内容：迷宫、找词、找不同、涂色，适合 4–8 岁孩子。',
      'pack-btn': '获取 54 页活动包 — $2.49（5折，原价 $4.99）',
      'footer-line': '免费小游戏 · 打印版在',
      copied: '已复制！粘贴到任何地方挑战朋友。',
      'confirm-leave': '这局已经有进度了，切换会丢掉，确定吗？',
      'hint-region': '💡 看发光的那一片区域！', 'resumed': '↩ 已恢复上次进度，继续！'
    }
  };
  function mergeI18N(page) {
    return {
      en: Object.assign({}, COMMON_I18N.en, (page && page.en) || {}),
      zh: Object.assign({}, COMMON_I18N.zh, (page && page.zh) || {})
    };
  }
  function fill(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return vars && vars[k] != null ? vars[k] : '';
    });
  }

  var api = {
    dateKey: dateKey, shiftKey: shiftKey, hashSeed: hashSeed, rng: rng,
    shuffleSeeded: shuffleSeeded, dailySeed: dailySeed, dailyLevel: dailyLevel,
    fmtTime: fmtTime, nextStreak: nextStreak, mergeI18N: mergeI18N, fill: fill,
    COMMON_I18N: COMMON_I18N
  };

  if (typeof document !== 'undefined') {
    function store(key, val) {
      try {
        if (val === undefined) return JSON.parse(localStorage.getItem(key)) || null;
        localStorage.setItem(key, JSON.stringify(val));
      } catch (e) { return null; }
    }
    api.streakState = function (game) { return store('games-daily-' + game) || {}; };
    api.dailyDone = function (game) { return api.streakState(game).last === dateKey(); };
    api.recordDaily = function (game) {
      var today = dateKey();
      var st = nextStreak(api.streakState(game), today);
      store('games-daily-' + game, st);
      var all = nextStreak(store('games-daily-all') || {}, today);
      store('games-daily-all', all);
      return st;
    };
    api.renderStreak = function (el, game) {
      if (!el || typeof window.t !== 'function') return;
      var st = api.streakState(game);
      el.innerHTML = fill(window.t('streak-line'), {
        n: st.streak || 0, best: st.best || 0,
        done: st.last === dateKey() ? window.t('streak-done') : window.t('streak-todo')
      });
    };
    api.bestTime = function (game, level, sec) {
      var key = 'games-best-' + game + '-' + level;
      var prev = null;
      try { prev = +localStorage.getItem(key) || null; } catch (e) {}
      if (sec != null && (prev == null || sec < prev)) {
        try { localStorage.setItem(key, String(sec)); } catch (e) {}
        return { best: sec, isNew: prev != null };
      }
      return { best: prev, isNew: false };
    };
    api.makeTimer = function (el) {
      var start = 0, iv = null, elapsed = 0, armed = false, interacted = false;
      function tick() { elapsed = (Date.now() - start) / 1000; if (el) el.textContent = '⏱ ' + fmtTime(elapsed); }
      function begin() { start = Date.now(); elapsed = 0; tick(); iv = setInterval(tick, 500); }
      function onFirst(e) {
        if (e.target.closest && e.target.closest('.topnav,.lang-toggle')) return;
        interacted = true;
        document.removeEventListener('pointerdown', onFirst, true);
        document.removeEventListener('keydown', onFirst, true);
        if (armed && !iv) { armed = false; begin(); }
      }
      document.addEventListener('pointerdown', onFirst, true);
      document.addEventListener('keydown', onFirst, true);
      return {
        start: function () { this.stop(); elapsed = 0; if (el) el.textContent = '⏱ ' + fmtTime(0);
          if (interacted) begin(); else armed = true; },
        stop: function () { armed = false; if (iv) clearInterval(iv); iv = null; return elapsed; },
        seconds: function () { return iv ? (Date.now() - start) / 1000 : elapsed; }
      };
    };
    api.buzz = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
    api.confirmLeave = function (hasProgress) {
      if (!hasProgress) return true;
      return window.confirm(typeof window.t === 'function' ? window.t('confirm-leave') : 'Switch and lose progress?');
    };
    api.saveProgress = function (game, data) { store('games-progress-' + game, Object.assign({ at: Date.now() }, data)); };
    api.loadProgress = function (game) {
      var d = store('games-progress-' + game);
      if (!d || Date.now() - (d.at || 0) > 86400000) return null;
      return d;
    };
    api.clearProgress = function (game) { try { localStorage.removeItem('games-progress-' + game); } catch (e) {} };
    api.celebrate = function () {
      api.buzz([60, 40, 60, 40, 120]);
      var wb = document.getElementById('winBox');
      if (wb && !wb.hidden) setTimeout(function () {
        wb.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 350);
      var colors = ['#b3402a', '#2e6b4f', '#ffd23f', '#f7a8c4', '#7ec8e3'];
      for (var i = 0; i < 56; i++) {
        var s = document.createElement('span');
        s.className = 'confetti';
        s.style.left = Math.random() * 100 + 'vw';
        s.style.background = colors[i % colors.length];
        s.style.animationDelay = (Math.random() * 0.4) + 's';
        document.body.appendChild(s);
        (function (el) { setTimeout(function () { el.remove(); }, 2600); })(s);
      }
    };
    api.share = function (text, doneMsg) {
      var url = location.href.split('#')[0];
      var full = text + ' ' + url;
      if (navigator.share) { navigator.share({ text: full, url: url }).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(function () { if (doneMsg) doneMsg(); });
      } else { window.prompt('Copy your result:', full); }
    };
    document.addEventListener('DOMContentLoaded', function () {
      var btn = document.getElementById('dailyBtn');
      var map = { 'sudoku.html':'sudoku','maze.html':'maze','spot-difference.html':'spot',
        'spot-difference-2.html':'spot2','color-by-number.html':'color','word-scramble.html':'scramble' };
      var g = map[location.pathname.split('/').pop()];
      if (btn && g && !api.dailyDone(g)) btn.classList.add('daily-glow');
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Games = api;
})(typeof window !== 'undefined' ? window : globalThis);
