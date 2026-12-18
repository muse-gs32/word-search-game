// Travel activity pack generator logic (project 048).
// Pure functions so Node tests can verify bingo cards and checklists.
(function (root) {
  'use strict';

  function item(icon, zh, en) { return { icon: icon, zh: zh, en: en }; }

  var POOLS = {
    road: [
      item('🚗', '红色汽车', 'Red car'), item('🚙', '蓝色汽车', 'Blue car'),
      item('🚌', '公交车', 'Bus'), item('🚚', '大货车', 'Truck'),
      item('🚲', '自行车', 'Bicycle'), item('🏍️', '摩托车', 'Motorbike'),
      item('🚦', '红绿灯', 'Traffic light'), item('🌉', '一座桥', 'A bridge'),
      item('⛽', '加油站', 'Gas station'), item('🐄', '一头牛', 'A cow'),
      item('🐴', '一匹马', 'A horse'), item('🐑', '一只羊', 'A sheep'),
      item('🌳', '大树', 'Big tree'), item('🌻', '向日葵', 'Sunflower'),
      item('🏔️', '一座山', 'A mountain'), item('🌊', '一条河', 'A river'),
      item('🏠', '红屋顶房子', 'Red-roof house'), item('🏫', '一所学校', 'A school'),
      item('🚜', '拖拉机', 'Tractor'), item('🚑', '救护车', 'Ambulance'),
      item('🚓', '警车', 'Police car'), item('🚒', '消防车', 'Fire truck'),
      item('✈️', '天上的飞机', 'Plane in the sky'), item('☁️', '像动物的云', 'Animal-shaped cloud'),
      item('🌈', '彩虹', 'Rainbow'), item('🦋', '蝴蝶', 'Butterfly'),
      item('🐦', '一只鸟', 'A bird'), item('🚧', '施工标志', 'Road work sign'),
      item('🛑', '停车标志', 'Stop sign'), item('⛺', '一顶帐篷', 'A tent')
    ],
    flight: [
      item('✈️', '一架飞机', 'An airplane'), item('🧳', '红色行李箱', 'Red suitcase'),
      item('🎒', '双肩包', 'Backpack'), item('🛂', '护照', 'Passport'),
      item('🎫', '登机牌', 'Boarding pass'), item('🪟', '靠窗座位', 'Window seat'),
      item('☁️', '窗外的云', 'Clouds outside'), item('🌍', '地球仪', 'Globe'),
      item('🧑‍✈️', '飞行员', 'Pilot'), item('👩‍✈️', '空乘人员', 'Flight attendant'),
      item('🛫', '起飞的飞机', 'Plane taking off'), item('🛬', '降落的飞机', 'Plane landing'),
      item('🏝️', '一座小岛', 'An island'), item('🌊', '大海', 'The sea'),
      item('🏙️', '一座城市', 'A city below'), item('🏔️', '雪山', 'Snowy mountain'),
      item('🌅', '日出或日落', 'Sunrise or sunset'), item('⭐', '一颗星星', 'A star'),
      item('🌙', '月亮', 'The moon'), item('🎧', '戴耳机的人', 'Person with headphones'),
      item('📖', '看书的人', 'Person reading'), item('😴', '睡觉的人', 'Person sleeping'),
      item('🧸', '毛绒玩具', 'A plush toy'), item('🍪', '一块饼干', 'A cookie'),
      item('🧃', '一盒果汁', 'A juice box'), item('🗺️', '一张地图', 'A map'),
      item('🚕', '出租车', 'Taxi'), item('🚆', '一列火车', 'A train'),
      item('🏨', '一家酒店', 'A hotel'), item('📸', '拍照的人', 'Person taking photos')
    ]
  };

  var PROMPTS = {
    road: [
      { zh: '画一画窗外最喜欢的风景', en: 'Draw your favorite view from the window' },
      { zh: '数一数：路上看到了几辆红色汽车？', en: 'Count: how many red cars did you see?' },
      { zh: '给我们的车起个名字，写下来', en: 'Give our car a name and write it here' },
      { zh: '画出下一个休息站想吃的东西', en: 'Draw what you want to eat at the next stop' },
      { zh: '写下今天听到的三首歌', en: 'Write down three songs you heard today' },
      { zh: '画一画到达后第一件想做的事', en: 'Draw the first thing you want to do when we arrive' }
    ],
    flight: [
      { zh: '画一画从飞机窗户看到的云', en: 'Draw the clouds you see from the plane window' },
      { zh: '我们的座位号是多少？写下来', en: 'What is our seat number? Write it here' },
      { zh: '画出飞机上吃到的小吃', en: 'Draw the snack you ate on the plane' },
      { zh: '数一数：机场里有几架飞机？', en: 'Count: how many planes can you see at the airport?' },
      { zh: '写下目的地最想去的一个地方', en: 'Write one place you most want to visit' },
      { zh: '画一画落地后想见的人', en: 'Draw who you want to see after landing' }
    ]
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || 20);
  }

  // Deterministic RNG (mulberry32) so a seed always deals the same card —
  // siblings can share a seed for a fair race, tests can reproduce cards.
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(pool, seed) {
    var rand = rng(seed);
    var arr = pool.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function poolFor(mode) { return POOLS[mode] || POOLS.road; }

  // 5x5 bingo: 24 unique sightings + FREE center (index 12).
  function bingoCard(mode, seed) {
    var picks = shuffled(poolFor(mode), seed).slice(0, 24);
    var cells = picks.slice(0, 12)
      .concat([{ icon: '⭐', zh: '免费格', en: 'FREE', free: true }])
      .concat(picks.slice(12));
    return cells;
  }

  // I-spy checklist: 12 unique items, different slice of the same shuffle
  // stream (seed offset) so it does not just repeat the bingo top row.
  function checklist(mode, seed, count) {
    var n = count || 12;
    return shuffled(poolFor(mode), (seed || 1) + 7919).slice(0, n);
  }

  function prompts(mode) { return (PROMPTS[mode] || PROMPTS.road).slice(); }

  var api = { POOLS: POOLS, PROMPTS: PROMPTS, escapeHtml: escapeHtml,
    cleanText: cleanText, bingoCard: bingoCard, checklist: checklist,
    prompts: prompts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TravelPack = api;
})(typeof window !== 'undefined' ? window : globalThis);
