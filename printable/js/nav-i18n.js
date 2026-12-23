// Keeps the top navigation (and brand) in sync with each page's
// Chinese/English toggle. Pages signal the current language through
// <html lang="en|zh-CN">, which their applyLang() already updates.
(function () {
  var NAV = {
    'word-search-generator.html': ['Word Search', '找词'],
    'maze-generator.html': ['Maze', '迷宫'],
    'sudoku-generator.html': ['Sudoku', '数独'],
    'bingo-generator.html': ['Bingo', 'Bingo'],
    'crossword-generator.html': ['Crossword', '填字'],
    'word-scramble-generator.html': ['Word Scramble', '单词乱序'],
    'scavenger-hunt-generator.html': ['Treasure Hunt', '寻宝'],
    'party-invitation-generator.html': ['Invitations', '邀请卡'],
    'color-by-number-generator.html': ['Color by Sums', '按算式涂色'],
    'lunchbox-notes-generator.html': ['Lunchbox Notes', '午餐盒纸条'],
    'spot-difference-generator.html': ['Spot the Difference', '找不同'],
    'math-worksheet-generator.html': ['Math Worksheets', '四则运算'],
    'multiplication-chart-generator.html': ['Times Table', '乘法表/百数表'],
    'clock-worksheet-generator.html': ['Telling Time', '认时钟'],
    'pinyin-practice-generator.html': ['Pinyin Practice', '拼音练习'],
    'scissor-skills-generator.html': ['Scissor Skills', '剪刀剪贴'],
    'routine-chart-generator.html': ['Routine Chart', '作息流程图'],
    'birthday-decorations-generator.html': ['Birthday Decor', '生日装饰'],
    'travel-activity-pack-generator.html': ['Travel Pack', '旅行活动包'],
    'chore-chart-generator.html': ['Chore Chart', '家务奖励表'],
    'name-tracing-generator.html': ['Name Tracing', '姓名描红'],
    'name-coloring-generator.html': ['Name Coloring', '姓名涂色'],
    'flashcard-generator.html': ['Flashcards', '单词闪卡'],
    'certificate-generator.html': ['Certificates', '奖状'],
    'bookmark-generator.html': ['Bookmarks', '书签'],
    'reading-log-generator.html': ['Reading Log', '阅读记录'],
    'photo-coloring-generator.html': ['Photo Coloring', '照片涂色'],
    'calendar': ['Calendar', '日历'],
    'games': ['🎮 Games', '🎮 小游戏'],
    'christmas-printables.html': ['Christmas', '圣诞']
  };
  var BRAND = ['Printable Puzzle Generator', '可打印谜题生成器'];
  var KEY = 'play-lang';

  function isZh() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  }

  function keyFor(href) {
    var path = (href || '').split(/[?#]/)[0].replace(/\/+$/, '');
    var base = path.split('/').pop();
    if (base === '' || base === '.' || base === '..') return 'calendar';
    return base;
  }

  function applyNav() {
    var i = isZh() ? 1 : 0;
    document.querySelectorAll('header.site nav a').forEach(function (a) {
      var label = NAV[keyFor(a.getAttribute('href'))];
      if (label) a.textContent = label[i];
    });
    var brand = document.querySelector('header.site .brand');
    if (brand) brand.textContent = BRAND[i];
    if (document.getElementById('lang-toggle')) {
      try { localStorage.setItem(KEY, i ? 'zh' : 'en'); } catch (e) {}
    }
  }

  function init() {
    var saved = null;
    try { saved = (localStorage.getItem(KEY)||localStorage.getItem('printable-lang')); } catch (e) {}
    applyNav();
    new MutationObserver(applyNav).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
    // Restore the visitor's language on pages that have a toggle.
    var toggle = document.getElementById('lang-toggle');
    if (toggle && saved === 'zh' && !isZh()) toggle.click();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
