// Birthday party decorations generator logic (project 042).
// Pure functions so Node tests can verify banner flags, ordinals and tags.
(function (root) {
  'use strict';

  var THEMES = {
    rainbow: { zh: '彩虹', en: 'Rainbow',
      colors: ['#e05252', '#e08a3c', '#d9a92b', '#5da564', '#5b8fd6', '#9a6fc0'],
      icons: ['🎈', '🎂', '🎁', '⭐', '🎉', '🧁'] },
    pastel: { zh: '粉彩', en: 'Pastel pink',
      colors: ['#e58bb1', '#f2b8c6', '#c9a0dc', '#f6c177', '#a8d8c8', '#e58bb1'],
      icons: ['🌸', '🧁', '🎀', '🦄', '💖', '🎈'] },
    ocean: { zh: '海洋', en: 'Ocean',
      colors: ['#2e7fb8', '#4fa8a0', '#7fc8bc', '#f2b84b', '#e4704f', '#5b8fd6'],
      icons: ['🐙', '🐠', '🦀', '🐚', '⚓', '🌊'] },
    jungle: { zh: '丛林', en: 'Jungle',
      colors: ['#5da564', '#8fbc5a', '#d9a92b', '#e08a3c', '#7a5c3e', '#4fa8a0'],
      icons: ['🦁', '🐵', '🦒', '🐘', '🌿', '🍌'] }
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || 16);
  }

  // Age: integer 1..99, anything else -> null (age line simply omitted).
  function cleanAge(v) {
    var n = parseInt(v, 10);
    if (!isFinite(n) || n < 1 || n > 99) return null;
    return n;
  }

  function ordinal(n) {
    var v = n % 100;
    if (v >= 11 && v <= 13) return n + 'th';
    switch (n % 10) {
      case 1: return n + 'st';
      case 2: return n + 'nd';
      case 3: return n + 'rd';
      default: return n + 'th';
    }
  }

  // One flag per character; spaces become a blank spacer flag so words
  // stay readable on the string. CJK names get one flag per character too.
  function bannerFlags(text, colors) {
    var chars = Array.from(cleanText(text, 24).toUpperCase());
    if (!chars.length) chars = ['★'];
    var list = (colors && colors.length) ? colors : THEMES.rainbow.colors;
    return chars.map(function (ch, i) {
      return { ch: ch === ' ' ? '' : ch, spacer: ch === ' ',
               color: list[i % list.length] };
    });
  }

  function bannerLines(name, lang) {
    var who = cleanText(name, 16);
    if (lang === 'zh') return ['生日快乐', who || '小寿星'];
    return ['HAPPY BIRTHDAY', who ? who.toUpperCase() : '★'];
  }

  function ageLine(name, age, lang) {
    var a = cleanAge(age);
    if (!a) return '';
    var who = cleanText(name, 16);
    if (lang === 'zh') return (who || '小寿星') + ' ' + a + ' 岁啦！';
    return (who || 'Our star') + ' is turning ' + a + '!';
  }

  // Cupcake toppers: 12 circles cycling icons, every 3rd shows the age
  // (or a star when no age given) so the set reads as one party.
  function toppers(themeKey, age, count) {
    var theme = THEMES[themeKey] || THEMES.rainbow;
    var a = cleanAge(age);
    var n = count || 12;
    var out = [];
    for (var i = 0; i < n; i++) {
      var isAge = i % 3 === 2;
      out.push({
        label: isAge ? (a ? String(a) : '★') : theme.icons[i % theme.icons.length],
        isAge: isAge,
        color: theme.colors[i % theme.colors.length]
      });
    }
    return out;
  }

  function thankTags(name, themeKey, lang, count) {
    var theme = THEMES[themeKey] || THEMES.rainbow;
    var who = cleanText(name, 16);
    var n = count || 8;
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push({
        icon: theme.icons[i % theme.icons.length],
        color: theme.colors[i % theme.colors.length],
        title: lang === 'zh' ? '谢谢你来！' : 'Thank you!',
        sub: lang === 'zh'
          ? (who ? '—— ' + who + ' 的生日派对' : '—— 生日派对')
          : (who ? '— ' + who + "'s birthday party" : '— birthday party')
      });
    }
    return out;
  }

  var api = { THEMES: THEMES, escapeHtml: escapeHtml, cleanText: cleanText,
    cleanAge: cleanAge, ordinal: ordinal, bannerFlags: bannerFlags,
    bannerLines: bannerLines, ageLine: ageLine, toppers: toppers,
    thankTags: thankTags };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BirthdayDecor = api;
})(typeof window !== 'undefined' ? window : globalThis);
