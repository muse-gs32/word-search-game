/* Word search puzzle generator — pure logic, shared by browser + node tests. */
(function (root) {
  'use strict';

  var THEMES = {
    christmas: {
      name: 'Christmas', emojiFree: 'tree',
      words: ('SANTA CLAUS REINDEER RUDOLPH SLEIGH STOCKING MISTLETOE HOLLY WREATH ORNAMENT ' +
        'TINSEL GARLAND SNOWFLAKE SNOWMAN GINGERBREAD CANDYCANE PEPPERMINT HOTCOCOA MARSHMALLOW ' +
        'FIREPLACE CHIMNEY PRESENTS RIBBON WRAPPING CAROLS JINGLE BELLS NOEL MERRY ' +
        'EVERGREEN PINECONE NUTCRACKER ELF WORKSHOP NORTHPOLE FROSTY BLIZZARD ICICLE ' +
        'CANDLELIGHT STARLIGHT ANGEL NATIVITY SHEPHERD WISEMEN MANGER BETHLEHEM FRANKINCENSE ' +
        'MYRRH GOLD POINSETTIA CRANBERRY CHESTNUT EGGNOG FRUITCAKE SHORTBREAD MINCEPIE ' +
        'TURKEY FEAST FAMILY GATHERING GREETINGS WISHLIST COOKIES MILK LETTER ' +
        'MIDNIGHT TWINKLE SPARKLE COZY WINTER WONDERLAND SLEIGHRIDE CAROLING DECORATIONS').split(' ')
    },
    newyear: {
      name: 'New Year', emojiFree: 'spark',
      words: ('MIDNIGHT COUNTDOWN FIREWORKS CONFETTI STREAMERS BALLOONS SPARKLERS TOASTING CHEERS ' +
        'RESOLUTIONS CALENDAR JANUARY BEGINNING FRESHSTART SUNRISE DAWN CELEBRATION PARTY ' +
        'DANCING SINGING MUSIC PARADE CROWD SQUARE HARBOR BRIDGE SKYLINE LIGHTS ' +
        'WISHES HOPES DREAMS PLANS GOALS GRATITUDE KINDNESS PEACE HARMONY JOY ' +
        'LAUGHTER SMILES EMBRACES FRIENDS FAMILY GREETINGS CARDS MEMORIES REFLECTION ' +
        'GRAPES LENTILS COINS LUCKY FORTUNE PROSPERITY HEALTH HAPPINESS WELCOME FAREWELL').split(' ')
    },
    winter: {
      name: 'Winter', emojiFree: 'flake',
      words: ('SNOWFLAKE BLIZZARD FROST ICICLE SNOWMAN SNOWBALL SLEDDING SKATING SKIING ' +
        'FIREPLACE HOTCOCOA BLANKET SWEATER SCARF MITTENS GLOVES BOOTS COAT ' +
        'PINE FOREST EVERGREEN FROZEN LAKE POND ICE CRYSTAL SPARKLE MOONLIGHT ' +
        'STARLIGHT QUIET COZY CABIN CHIMNEY SMOKE CANDLE LANTERN SOUP STEW ' +
        'BAKING COOKIES CINNAMON VANILLA GINGER NUTMEG ORANGE CLOVE WARMTH HEARTH').split(' ')
    },
    nostalgic: {
      name: 'Cozy Memories', emojiFree: 'home',
      words: ('KITCHEN GARDEN PORCH SWING ROCKINGCHAIR QUILT BLANKET TEAPOT BISCUITS ' +
        'JAM HONEY ORCHARD APPLES PEACHES BERRIES PICNIC BASKET LEMONADE ' +
        'BICYCLE LANTERN RADIO RECORDS DANCING LETTERS POSTCARDS PHOTOS ALBUM ' +
        'NEIGHBORS FRIENDS FAMILY SUNDAY DINNER TABLECLOTH CANDLES STORIES LAUGHTER ' +
        'FIREFLIES SUNSET MEADOW RIVER BRIDGE WILLOW OAK MAPLE AUTUMN LEAVES ' +
        'HARVEST MARKET BAKERY FLOUR SUGAR CINNAMON VANILLA KETTLE STEAM').split(' ')
    }
  };

  var LEVELS = {
    easy:   { size: 10, count: 8,  dirs: [[0,1],[1,0],[1,1]] },
    medium: { size: 13, count: 12, dirs: [[0,1],[1,0],[1,1],[1,-1]] },
    hard:   { size: 16, count: 16, dirs: [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,1],[-1,-1]] }
  };

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generate(themeKey, levelKey, seedStr) {
    var theme = THEMES[themeKey] || THEMES.christmas;
    var level = LEVELS[levelKey] || LEVELS.easy;
    var rand = rng(hashSeed(seedStr || (themeKey + levelKey + Date.now())));
    var size = level.size;
    var pool = theme.words.filter(function (w) { return w.length >= 3 && w.length <= size; }).slice();
    // shuffle
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    // prefer longer words first for placement success, keep some variety
    var candidates = pool.slice(0, level.count * 3).sort(function (a, b) { return b.length - a.length; });

    var grid = [], r, c;
    for (r = 0; r < size; r++) { grid.push(new Array(size).fill('')); }
    var placed = [];

    function tryPlace(word) {
      for (var attempt = 0; attempt < 200; attempt++) {
        var dir = level.dirs[Math.floor(rand() * level.dirs.length)];
        var sr = Math.floor(rand() * size), sc = Math.floor(rand() * size);
        var er = sr + dir[0] * (word.length - 1), ec = sc + dir[1] * (word.length - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        var ok = true;
        for (var k = 0; k < word.length; k++) {
          var cell = grid[sr + dir[0] * k][sc + dir[1] * k];
          if (cell !== '' && cell !== word[k]) { ok = false; break; }
        }
        if (!ok) continue;
        var cells = [];
        for (k = 0; k < word.length; k++) {
          var rr = sr + dir[0] * k, cc = sc + dir[1] * k;
          grid[rr][cc] = word[k]; cells.push([rr, cc]);
        }
        placed.push({ word: word, cells: cells });
        return true;
      }
      return false;
    }

    for (var ci = 0; ci < candidates.length && placed.length < level.count; ci++) {
      if (placed.some(function (p) { return p.word === candidates[ci]; })) continue;
      tryPlace(candidates[ci]);
    }
    // fill blanks with letters biased to theme alphabet
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) {
      if (!grid[r][c]) grid[r][c] = letters[Math.floor(rand() * 26)];
    }
    placed.sort(function (a, b) { return a.word.localeCompare(b.word); });
    return { size: size, grid: grid, words: placed, theme: themeKey, level: levelKey };
  }

  function verify(puzzle) {
    for (var i = 0; i < puzzle.words.length; i++) {
      var p = puzzle.words[i];
      if (p.cells.length !== p.word.length) return false;
      for (var k = 0; k < p.word.length; k++) {
        if (puzzle.grid[p.cells[k][0]][p.cells[k][1]] !== p.word[k]) return false;
      }
    }
    return puzzle.words.length > 0;
  }

  var api = { THEMES: THEMES, LEVELS: LEVELS, generate: generate, verify: verify, hashSeed: hashSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WordSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
