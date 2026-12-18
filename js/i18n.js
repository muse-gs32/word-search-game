/* Chinese / English UI toggle for the word search game.
   Default: ?lang=zh|en, then saved choice, then browser language.
   The puzzle words stay English; Chinese mode adds a gloss to each word. */
(function () {
  'use strict';

  var GLOSS = {
    SANTA:'圣诞老人',CLAUS:'克劳斯',REINDEER:'驯鹿',RUDOLPH:'鲁道夫',SLEIGH:'雪橇',STOCKING:'圣诞袜',
    MISTLETOE:'槲寄生',HOLLY:'冬青',WREATH:'花环',ORNAMENT:'装饰品',TINSEL:'金属丝',GARLAND:'花彩',
    SNOWFLAKE:'雪花',SNOWMAN:'雪人',GINGERBREAD:'姜饼',CANDYCANE:'拐杖糖',PEPPERMINT:'薄荷',
    HOTCOCOA:'热可可',MARSHMALLOW:'棉花糖',FIREPLACE:'壁炉',CHIMNEY:'烟囱',PRESENTS:'礼物',
    RIBBON:'丝带',WRAPPING:'包装纸',CAROLS:'圣诞颂歌',JINGLE:'铃铛声',BELLS:'铃铛',NOEL:'圣诞',
    MERRY:'快乐的',EVERGREEN:'常青树',PINECONE:'松果',NUTCRACKER:'胡桃夹子',ELF:'精灵',
    WORKSHOP:'工坊',NORTHPOLE:'北极',FROSTY:'霜冻的',BLIZZARD:'暴风雪',ICICLE:'冰柱',
    CANDLELIGHT:'烛光',STARLIGHT:'星光',ANGEL:'天使',NATIVITY:'耶稣诞生',SHEPHERD:'牧羊人',
    WISEMEN:'智者',MANGER:'马槽',BETHLEHEM:'伯利恒',FRANKINCENSE:'乳香',MYRRH:'没药',GOLD:'金子',
    POINSETTIA:'一品红',CRANBERRY:'蔓越莓',CHESTNUT:'栗子',EGGNOG:'蛋奶酒',FRUITCAKE:'水果蛋糕',
    SHORTBREAD:'黄油酥饼',MINCEPIE:'肉馅饼',TURKEY:'火鸡',FEAST:'盛宴',FAMILY:'家人',
    GATHERING:'聚会',GREETINGS:'问候',WISHLIST:'心愿单',COOKIES:'饼干',MILK:'牛奶',LETTER:'信',
    MIDNIGHT:'午夜',TWINKLE:'闪烁',SPARKLE:'闪耀',COZY:'温馨的',WINTER:'冬天',WONDERLAND:'仙境',
    SLEIGHRIDE:'雪橇之旅',CAROLING:'唱颂歌',DECORATIONS:'装饰',
    COUNTDOWN:'倒计时',FIREWORKS:'烟花',CONFETTI:'五彩纸屑',STREAMERS:'彩带',BALLOONS:'气球',
    SPARKLERS:'仙女棒',TOASTING:'干杯',CHEERS:'干杯',RESOLUTIONS:'新年决心',CALENDAR:'日历',
    JANUARY:'一月',BEGINNING:'开始',FRESHSTART:'新开始',SUNRISE:'日出',DAWN:'黎明',
    CELEBRATION:'庆祝',PARTY:'派对',DANCING:'跳舞',SINGING:'唱歌',MUSIC:'音乐',PARADE:'游行',
    CROWD:'人群',SQUARE:'广场',HARBOR:'港口',BRIDGE:'桥',SKYLINE:'天际线',LIGHTS:'灯光',
    WISHES:'愿望',HOPES:'希望',DREAMS:'梦想',PLANS:'计划',GOALS:'目标',GRATITUDE:'感恩',
    KINDNESS:'善意',PEACE:'和平',HARMONY:'和谐',JOY:'喜悦',LAUGHTER:'笑声',SMILES:'微笑',
    EMBRACES:'拥抱',FRIENDS:'朋友',CARDS:'卡片',MEMORIES:'回忆',REFLECTION:'回顾',GRAPES:'葡萄',
    LENTILS:'扁豆',COINS:'硬币',LUCKY:'幸运的',FORTUNE:'财富',PROSPERITY:'繁荣',HEALTH:'健康',
    HAPPINESS:'幸福',WELCOME:'欢迎',FAREWELL:'告别',
    FROST:'霜',SNOWBALL:'雪球',SLEDDING:'滑雪橇',SKATING:'滑冰',SKIING:'滑雪',BLANKET:'毛毯',
    SWEATER:'毛衣',SCARF:'围巾',MITTENS:'连指手套',GLOVES:'手套',BOOTS:'靴子',COAT:'外套',
    PINE:'松树',FOREST:'森林',FROZEN:'结冰的',LAKE:'湖',POND:'池塘',ICE:'冰',CRYSTAL:'水晶',
    MOONLIGHT:'月光',QUIET:'安静的',CABIN:'小木屋',SMOKE:'烟',CANDLE:'蜡烛',LANTERN:'灯笼',
    SOUP:'汤',STEW:'炖菜',BAKING:'烘焙',CINNAMON:'肉桂',VANILLA:'香草',GINGER:'生姜',
    NUTMEG:'肉豆蔻',ORANGE:'橙子',CLOVE:'丁香',WARMTH:'温暖',HEARTH:'壁炉边',
    KITCHEN:'厨房',GARDEN:'花园',PORCH:'门廊',SWING:'秋千',ROCKINGCHAIR:'摇椅',QUILT:'被子',
    TEAPOT:'茶壶',BISCUITS:'饼干',JAM:'果酱',HONEY:'蜂蜜',ORCHARD:'果园',APPLES:'苹果',
    PEACHES:'桃子',BERRIES:'浆果',PICNIC:'野餐',BASKET:'篮子',LEMONADE:'柠檬水',BICYCLE:'自行车',
    RADIO:'收音机',RECORDS:'唱片',LETTERS:'信件',POSTCARDS:'明信片',PHOTOS:'照片',ALBUM:'相册',
    NEIGHBORS:'邻居',SUNDAY:'星期日',DINNER:'晚餐',TABLECLOTH:'桌布',CANDLES:'蜡烛',STORIES:'故事',
    FIREFLIES:'萤火虫',SUNSET:'日落',MEADOW:'草地',RIVER:'河',WILLOW:'柳树',OAK:'橡树',
    MAPLE:'枫树',AUTUMN:'秋天',LEAVES:'树叶',HARVEST:'收获',MARKET:'市场',BAKERY:'面包房',
    FLOUR:'面粉',SUGAR:'糖',KETTLE:'水壶',STEAM:'蒸汽'
  };

  var H1_ZH = {
    'Christmas Word Search': '圣诞找词游戏',
    'Christmas Word Search Puzzle': '圣诞找词游戏',
    'New Year Word Search': '新年找词游戏',
    'Winter Word Search': '冬季找词游戏',
    'Cozy Word Search': '温馨找词游戏'
  };

  var TEXT_ZH = {
    'Free online puzzle · new daily game every day': '免费在线小游戏 · 每天一题新的',
    'Christmas': '圣诞', 'New Year': '新年', 'Winter': '冬季', 'Cozy': '温馨',
    'Easy': '简单', 'Medium': '中等', 'Hard': '困难',
    'New puzzle': '换一题', 'Daily puzzle': '每日一题', 'Hint': '提示',
    'Play another': '再来一局', 'You found them all!': '全部找到了！', 'Share result': '分享成绩', 'Copied!': '已复制！',
    'How to play': '玩法',
    'More free word search puzzles': '更多免费找词游戏',
    'Free mini games': '免费小游戏',
    'Daily Sudoku': '每日数独', 'Maze Challenge': '迷宫闯关',
    'Spot the Difference': '找不同', 'Color by Number': '按数字涂色',
    'Word Scramble': '单词乱序闯关',
    'Spot the Difference 2 · 11 levels · 30 scenes': '找不同2 · 11档难度 · 30场景',
    'Cozy Memories': '温馨回忆'
  };

  var INTRO_ZH = [
    ['Find the hidden Christmas words in the letter grid. Drag across letters (or tap the first and last letter) to select a word. Words can run across, down, or diagonally.',
     '在字母方格里找出藏起来的圣诞单词。按住拖过字母（或依次点首尾两个字母）选中一个词，单词可以横、竖、斜着排。'],
    ['Santa, reindeer, mistletoe and gingerbread are hiding in this grid. Pick a difficulty, start the timer, and cross every holiday word off the list.',
     '圣诞老人、驯鹿、槲寄生和姜饼都藏在这个方格里。选个难度，计时开始，把清单上的节日单词一个个找出来划掉。'],
    ['Count down to midnight by hunting fireworks, confetti and resolutions in the letter grid. A fresh daily puzzle is ready every morning.',
     '在字母方格里找烟花、五彩纸屑和新年决心，陪你倒数到午夜。每天早上都有一道新题。'],
    ['A snow-day puzzle: find blizzards, icicles, mittens and hot cocoa hiding in the letters. Best played with a warm drink nearby.',
     '下雪天的小游戏：在字母里找暴风雪、冰柱、手套和热可可。手边放杯热饮玩最舒服。'],
    ['Slow down with nostalgic words — porch swings, quilts, teapots and fireflies. Large, clear letters make this puzzle easy on the eyes.',
     '慢下来找找怀旧的词——门廊秋千、被子、茶壶和萤火虫。字母又大又清楚，不费眼睛。']
  ];

  var GENERIC_EN = 'On Easy words run across, down and diagonally. Medium adds the other diagonal, and Hard hides words backwards and upwards too — a proper brain workout. Use the Hint button if you get stuck, and come back tomorrow for a brand-new daily puzzle: everyone gets the same grid that day, difficulty climbs through the week (easy on Monday, hardest at the weekend), and finishing keeps your daily streak alive — no account needed, it is saved in your browser. Share your time and challenge the family to beat it.';
  var GENERIC_ZH = '简单模式单词横、竖、斜着排；中等模式多了另一条斜线；困难模式还有倒着、向上的词，真正练脑子。卡住了点「提示」，明天再来玩新的每日一题：当天全世界同一道题，难度随星期爬坡（周一最易、周末最难），做完能续上每日打卡 streak，不用注册、存在浏览器里。把成绩分享给家人，比比谁更快。';

  function pickLang() {
    var m = /[?&]lang=(zh|en)/.exec(location.search);
    if (m) return m[1];
    try {
      var saved = (localStorage.getItem('play-lang')||localStorage.getItem('ws-lang'));
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  }

  var lang = pickLang();
  var origTitle = document.title;

  /* remember original text of every element we translate, to switch back */
  var saved = [];
  function setText(el, zhText) {
    if (!el) return;
    if (!el.dataset.i18nOrig) el.dataset.i18nOrig = el.textContent;
    el.textContent = lang === 'zh' ? zhText : el.dataset.i18nOrig;
  }

  function applyStatic() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    var h1 = document.querySelector('h1');
    if (h1) {
      if (!h1.dataset.i18nOrig) h1.dataset.i18nOrig = h1.textContent.trim();
      var zh = H1_ZH[h1.dataset.i18nOrig] || '找词游戏';
      h1.textContent = lang === 'zh' ? zh : h1.dataset.i18nOrig;
      document.title = lang === 'zh' ? zh + ' — 免费在线玩，每日一题' : origTitle;
    }
    document.querySelectorAll('.sub, #themes button, #levels button, #newBtn, #dailyBtn, #hintBtn, #againBtn, #shareBtn, #winTitle, .seo h2, nav.themes a')
      .forEach(function (el) {
        var key = (el.dataset.i18nOrig || el.textContent).trim().replace(/\s+/g, ' ');
        if (TEXT_ZH[key]) setText(el, TEXT_ZH[key]);
      });
    /* Time label: first span in .status, keep the <b id=timer> inside */
    var timeSpan = document.querySelector('.status span');
    if (timeSpan && timeSpan.firstChild) {
      timeSpan.firstChild.textContent = lang === 'zh' ? '用时 ' : 'Time ';
    }
    document.querySelectorAll('.seo p').forEach(function (p) {
      var key = (p.dataset.i18nOrig || p.textContent).trim().replace(/\s+/g, ' ');
      for (var i = 0; i < INTRO_ZH.length; i++) {
        if (key === INTRO_ZH[i][0]) { setText(p, INTRO_ZH[i][1]); return; }
      }
      if (key === GENERIC_EN) setText(p, GENERIC_ZH);
    });
    var foot = document.querySelectorAll('footer p');
    if (foot[0]) {
      if (!foot[0].dataset.i18nHtml) foot[0].dataset.i18nHtml = foot[0].innerHTML;
      foot[0].innerHTML = lang === 'zh'
        ? '喜欢这个游戏？我们给 4–8 岁孩子做了一套可打印的<a href="https://payhip.com/b/F6XL5" rel="noopener">《糯糯和阿栗圣诞亲子活动包》</a>——54 页迷宫、找词、找不同，在家就能打印。'
        : foot[0].dataset.i18nHtml;
    }
    if (foot[1]) setText(foot[1], '用心制作 · 免费玩，不用注册');
    applyDynamic();
    glossWords();
    markToggle();
  }

  function applyDynamic() {
    var prog = document.getElementById('progress');
    if (prog) {
      var m = /(\d+)\s*\/\s*(\d+)/.exec(prog.textContent);
      if (m) prog.textContent = lang === 'zh'
        ? '已找到 ' + m[1] + ' / ' + m[2]
        : m[1] + ' / ' + m[2] + ' found';
    }
    var mode = document.getElementById('mode');
    if (mode && mode.textContent) {
      var d = /(\d{4}-\d{2}-\d{2})/.exec(mode.textContent);
      var lv = /(Easy|Medium|Hard|简单|中等|困难)/.exec(mode.textContent);
      var lvEn = lv ? ({'简单':'Easy','中等':'Medium','困难':'Hard'}[lv[1]] || lv[1]) : '';
      var lvZh = lvEn ? {'Easy':'简单','Medium':'中等','Hard':'困难'}[lvEn] : '';
      if (d) mode.textContent = lang === 'zh'
        ? '每日一题 ' + d[1] + (lvZh ? ' · ' + lvZh : '')
        : 'Daily ' + d[1] + (lvEn ? ' · ' + lvEn : '');
    }
    var streak = document.getElementById('streak');
    if (streak && streak.textContent) {
      var nums = streak.textContent.match(/\d+/g) || [];
      var doneToday = /Done today|今日已完成/.test(streak.textContent);
      if (nums.length >= 2) streak.innerHTML = lang === 'zh'
        ? '🔥 每日打卡 <b>' + nums[0] + '</b> 天 · 最高 <b>' + nums[1] + '</b>' + (doneToday ? ' · ✓ 今日已完成，明天再来！' : ' · 做完今日题续上打卡')
        : '🔥 Daily streak <b>' + nums[0] + '</b> ' + (nums[0] === '1' ? 'day' : 'days') + ' · Best <b>' + nums[1] + '</b>' + (doneToday ? ' · ✓ Done today, come back tomorrow!' : ' · Finish today\'s puzzle to keep it going');
    }
    var winText = document.getElementById('winText');
    if (winText && winText.textContent) {
      var t = /(\d+:\d{2})/.exec(winText.textContent);
      var sk = /(\d+)(?:-day streak| 天打卡)/.exec(winText.textContent);
      if (t) winText.textContent = lang === 'zh'
        ? '用时 ' + t[1] + (sk ? ' 🔥 ' + sk[1] + ' 天打卡！' : '') + '——把成绩发给家人，比比谁更快！'
        : 'Finished in ' + t[1] + (sk ? ' 🔥 ' + sk[1] + '-day streak!' : '') + ' — share your time and challenge the family!';
    }
  }

  function glossWords() {
    document.querySelectorAll('#words li').forEach(function (li) {
      var word = li.id.replace(/^w-/, '');
      var small = li.querySelector('small');
      if (lang === 'zh' && GLOSS[word]) {
        if (!small) {
          small = document.createElement('small');
          small.style.cssText = 'color:#9ca3af;font-size:13px;margin-left:4px;letter-spacing:0';
          li.appendChild(small);
        }
        small.textContent = GLOSS[word];
      } else if (small) {
        small.remove();
      }
    });
  }

  /* toggle UI */
  var bar = document.createElement('div');
  bar.id = 'lang-pill';
  bar.style.cssText = 'position:fixed;top:10px;right:10px;z-index:999;display:flex;gap:2px;' +
    'background:rgba(255,253,247,.92);border-radius:999px;padding:3px;box-shadow:0 2px 10px rgba(0,0,0,.25)';
  var btnZh = document.createElement('button');
  var btnEn = document.createElement('button');
  btnZh.textContent = '中文'; btnEn.textContent = 'EN';
  [btnZh, btnEn].forEach(function (b) {
    b.style.cssText = 'font-size:14px;padding:5px 12px;min-height:44px;min-width:44px;border-radius:999px;border:0;cursor:pointer;background:transparent;color:#374151';
  });
  bar.appendChild(btnZh); bar.appendChild(btnEn);
  var printStyle = document.createElement('style');
  printStyle.textContent = '@media print{#lang-pill{display:none!important}}';
  document.head.appendChild(printStyle);
  document.body.appendChild(bar);

  function markToggle() {
    btnZh.style.background = lang === 'zh' ? '#b91c1c' : 'transparent';
    btnZh.style.color = lang === 'zh' ? '#fff' : '#374151';
    btnEn.style.background = lang === 'en' ? '#b91c1c' : 'transparent';
    btnEn.style.color = lang === 'en' ? '#fff' : '#374151';
  }
  function setLang(next) {
    lang = next;
    try { localStorage.setItem('play-lang', next); } catch (e) {}
    applyStatic();
  }
  btnZh.addEventListener('click', function () { setLang('zh'); });
  btnEn.addEventListener('click', function () { setLang('en'); });

  /* keep dynamic bits translated as the game updates them */
  var busy = false;
  var obs = new MutationObserver(function () {
    if (busy) return;
    busy = true;
    setTimeout(function () { applyDynamic(); glossWords(); busy = false; }, 0);
  });
  ['words', 'progress', 'mode', 'winText', 'streak'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) obs.observe(el, { childList: true, characterData: true, subtree: true });
  });

  applyStatic();
})();
