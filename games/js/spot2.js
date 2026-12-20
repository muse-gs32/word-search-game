/* Spot the Difference 2 (online game) — 11 difficulty levels.
   Level 1-10 plus the ultra-hard "Tianzhouyue special" level.
   Base scenes are AI illustrations; every difference is a code-drawn
   sticker object whose parameters change in a recorded, verifiable way. */
(function () {
  'use strict';

  var LEVELS = [
    null,
    { diffs: 3,  objects: 8,  size: 47, types: ['gone', 'swap'] },
    { diffs: 4,  objects: 10, size: 45, types: ['gone', 'swap', 'color'] },
    { diffs: 5,  objects: 12, size: 45, types: ['swap', 'color', 'gone'] },
    { diffs: 6,  objects: 14, size: 45, types: ['color', 'swap', 'size'] },
    { diffs: 7,  objects: 16, size: 42, types: ['color', 'size', 'flip', 'rotate'] },
    { diffs: 8,  objects: 18, size: 40, types: ['size', 'flip', 'rotate', 'color'] },
    { diffs: 9,  objects: 20, size: 38, types: ['nearcolor', 'flip', 'dots', 'size'] },
    { diffs: 10, objects: 22, size: 36, types: ['nearcolor', 'dots', 'stripes', 'microSize'] },
    { diffs: 12, objects: 24, size: 34, types: ['nearcolor', 'dots', 'stripes', 'microRotate', 'shift'] },
    { diffs: 14, objects: 26, size: 32, types: ['nearcolor', 'microSize', 'dots', 'stripes', 'shift', 'flip'] },
    // 田周月专供: dense scene, 18 subtle differences, nothing vanishes or swaps.
    { diffs: 18, objects: 30, size: 30, types: ['nearcolor', 'microSize', 'dots', 'stripes', 'shift', 'microRotate'] }
  ];

  // 30 scenes. img + [emoji, English name, Chinese name]
  var SCENES = {
    market:    { img: '../printable/img/spot2/market.jpg',    name: ['🏪', 'Market street', '集市街道'] },
    library:   { img: '../printable/img/spot2/library.jpg',   name: ['📚', 'Library', '图书馆'] },
    christmas: { img: '../printable/img/spot/christmas.jpg',  name: ['🎄', 'Christmas room', '圣诞小屋'] },
    garden:    { img: '../printable/img/spot/garden.jpg',     name: ['🌻', 'Garden', '花园'] },
    beach:     { img: '../printable/img/spot/beach.jpg',      name: ['🏖️', 'Beach', '海滩'] },
    farm:      { img: '../printable/img/spot/farm.jpg',       name: ['🚜', 'Farm', '农场'] },
    zoo:       { img: '../printable/img/spot2/zoo.jpg',       name: ['🦁', 'Zoo', '动物园'] },
    aquarium:  { img: '../printable/img/spot2/aquarium.jpg',  name: ['🐠', 'Aquarium', '海洋馆'] },
    space:     { img: '../printable/img/spot2/space.jpg',     name: ['🚀', 'Space station', '太空站'] },
    school:    { img: '../printable/img/spot2/school.jpg',    name: ['🏫', 'Classroom', '教室'] },
    kitchen:   { img: '../printable/img/spot2/kitchen.jpg',   name: ['🍳', 'Kitchen', '厨房'] },
    bakery:    { img: '../printable/img/spot2/bakery.jpg',    name: ['🥐', 'Bakery', '面包房'] },
    park:      { img: '../printable/img/spot2/park.jpg',      name: ['🌳', 'Park', '公园'] },
    forest:    { img: '../printable/img/spot2/forest.jpg',    name: ['🦉', 'Forest', '森林'] },
    snow:      { img: '../printable/img/spot2/snow.jpg',      name: ['⛄', 'Snowy village', '雪山小镇'] },
    desert:    { img: '../printable/img/spot2/desert.jpg',    name: ['🐪', 'Desert oasis', '沙漠绿洲'] },
    harbor:    { img: '../printable/img/spot2/harbor.jpg',    name: ['⛵', 'Harbour', '港口'] },
    train:     { img: '../printable/img/spot2/train.jpg',     name: ['🚂', 'Train station', '火车站'] },
    airport:   { img: '../printable/img/spot2/airport.jpg',   name: ['✈️', 'Airport', '机场'] },
    city:      { img: '../printable/img/spot2/city.jpg',      name: ['🏙️', 'City street', '城市街道'] },
    castle:    { img: '../printable/img/spot2/castle.jpg',    name: ['🏰', 'Castle', '城堡'] },
    circus:    { img: '../printable/img/spot2/circus.jpg',    name: ['🎪', 'Circus', '马戏团'] },
    playground:{ img: '../printable/img/spot2/playground.jpg',name: ['🛝', 'Playground', '游乐场'] },
    camping:   { img: '../printable/img/spot2/camping.jpg',   name: ['🏕️', 'Campsite', '露营地'] },
    birthday:  { img: '../printable/img/spot2/birthday.jpg',  name: ['🎂', 'Birthday party', '生日派对'] },
    halloween: { img: '../printable/img/spot2/halloween.jpg', name: ['🎃', 'Halloween', '万圣节'] },
    spring:    { img: '../printable/img/spot2/spring.jpg',    name: ['🌸', 'Spring picnic', '春日野餐'] },
    underwater:{ img: '../printable/img/spot2/underwater.jpg',name: ['🐙', 'Under the sea', '海底世界'] },
    candy:     { img: '../printable/img/spot2/candy.jpg',     name: ['🍭', 'Candy house', '糖果屋'] },
    workshop:  { img: '../printable/img/spot2/workshop.jpg',  name: ['🧸', 'Toy workshop', '玩具工坊'] }
  };

  var SHAPES = ['balloon', 'star', 'flower', 'butterfly', 'ball', 'gift',
    'apple', 'fish', 'mushroom', 'heart', 'kite', 'cupcake', 'leaf',
    'sun', 'moon', 'bird'];
  var SHAPE_NAMES = {
    balloon: ['balloon', '气球'], star: ['star', '星星'], flower: ['flower', '花'],
    butterfly: ['butterfly', '蝴蝶'], ball: ['ball', '皮球'], gift: ['gift box', '礼物盒'],
    apple: ['apple', '苹果'], fish: ['fish', '小鱼'], mushroom: ['mushroom', '蘑菇'],
    heart: ['heart', '爱心'], kite: ['kite', '风筝'], cupcake: ['cupcake', '纸杯蛋糕'],
    leaf: ['leaf', '叶子'], sun: ['sun', '太阳'], moon: ['moon', '月亮'], bird: ['bird', '小鸟']
  };
  var SCENE_SHAPES = {
    underwater: ['fish','star','ball','heart','leaf','moon','flower','kite'],
    aquarium: ['fish','star','ball','heart','leaf','moon','flower','kite'],
    beach: ['fish','ball','sun','kite','star','flower','apple','bird','heart','leaf'],
    harbor: ['fish','bird','sun','star','ball','kite','leaf','heart'],
    space: ['star','moon','sun','ball','kite','heart','bird','flower'],
    snow: ['star','moon','heart','gift','ball','bird','leaf','cupcake'],
    halloween: ['moon','star','heart','mushroom','leaf','ball','gift','cupcake'],
    christmas: ['star','gift','heart','ball','cupcake','leaf','moon','bird'],
    birthday: ['balloon','gift','cupcake','heart','star','flower','ball','kite'],
    candy: ['cupcake','heart','star','flower','balloon','apple','gift','ball'],
    forest: ['leaf','mushroom','flower','bird','butterfly','apple','sun','heart'],
    garden: ['flower','butterfly','bird','leaf','sun','apple','mushroom','heart'],
    spring: ['flower','butterfly','bird','leaf','sun','heart','kite','apple'],
    park: ['flower','butterfly','bird','leaf','sun','ball','kite','heart'],
    farm: ['apple','flower','sun','bird','leaf','mushroom','heart','ball'],
    zoo: ['bird','butterfly','leaf','flower','sun','apple','ball','heart'],
    desert: ['sun','leaf','star','moon','bird','flower','ball','kite']
  };
  var HUES = [4, 28, 48, 95, 150, 190, 215, 265, 315, 340];

  function mulberry(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Build one puzzle. Pure logic (no DOM) so it can be unit-tested in Node.
     Returns {level, scene, objects:[...], diffs:[{index,type,before,after}]}.
     Each object: {x,y in %, shape, hue, scale, flip, rot, dots, stripes, gone}.
     Picture 1 draws objects as-is; picture 2 applies diff.after to diff.index. */
  function buildPuzzle(level, scene, seed) {
    var cfg = LEVELS[level];
    if (!cfg) throw new Error('bad level ' + level);
    var rng = mulberry(seed >>> 0);
    // Jittered 6x5 grid = 30 cells; take cfg.objects of them, well spread.
    var cells = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) cells.push([c, r]);
    cells = shuffle(rng, cells).slice(0, cfg.objects);
    var pool = SCENE_SHAPES[scene] || SHAPES;
    var shapes = shuffle(rng, pool.concat(pool).concat(pool));
    var objects = cells.map(function (cell, i) { var shape0 = shapes[i % shapes.length]; var yAdj = {star:1,moon:1,sun:1,bird:1,butterfly:1,balloon:1,kite:1,heart:1}[shape0] ? -2.4 : ({gift:1,cupcake:1,mushroom:1,apple:1,ball:1,flower:1}[shape0] ? 2.6 : 0); // flyers sit higher, grounded things lower
      return {
        x: 9 + cell[0] * 16.4 + (rng() - 0.5) * 4.4,
        y: Math.max(9, Math.min(91, 11 + cell[1] * 19.5 + (rng() - 0.5) * 4 + yAdj)),
        shape: shape0,
        hue: HUES[Math.floor(rng() * HUES.length)],
        scale: 1, flip: false, rot: 0,
        dots: 2 + Math.floor(rng() * 3),       // 2-4
        stripes: 2 + Math.floor(rng() * 3),    // 2-4
        gone: false
      };
    });
    var order = shuffle(rng, objects.map(function (_, i) { return i; }));
    var typeCycle = shuffle(rng, cfg.types);
    var diffs = [];
    /* shapes that look identical flipped (until dot/stripe decoration
       switches on at level 7, which breaks the symmetry) */
    var SYMMETRIC = { star: 1, flower: 1, ball: 1, gift: 1, mushroom: 1,
      heart: 1, kite: 1, cupcake: 1, sun: 1, butterfly: 1 };
    for (var k = 0; k < cfg.diffs; k++) {
      var idx = order[k];
      var type = typeCycle[k % typeCycle.length];
      if (type === 'flip' && level < 7 && SYMMETRIC[objects[idx].shape]) type = 'rotate';
      var before = Object.assign({}, objects[idx]);
      var after = Object.assign({}, before);
      if (type === 'gone') after.gone = true;
      else if (type === 'swap') {
        var others = pool.filter(function (s) { return s !== before.shape; });
        after.shape = others[Math.floor(rng() * others.length)];
      }
      else if (type === 'color') after.hue = (before.hue + 140) % 360;
      else if (type === 'nearcolor') after.hue = (before.hue + 20) % 360;
      else if (type === 'size') after.scale = rng() < 0.5 ? 0.68 : 1.38;
      else if (type === 'microSize') after.scale = rng() < 0.5 ? 0.84 : 1.18;
      else if (type === 'flip') after.flip = !before.flip;
      else if (type === 'rotate') after.rot = rng() < 0.5 ? -28 : 28;
      else if (type === 'microRotate') after.rot = rng() < 0.5 ? -13 : 13;
      else if (type === 'dots') after.dots = before.dots >= 4 ? before.dots - 1 : before.dots + 1;
      else if (type === 'stripes') after.stripes = before.stripes >= 4 ? before.stripes - 1 : before.stripes + 1;
      else if (type === 'shift') { after.x = before.x + (before.x > 50 ? -1.6 : 1.6); after.y = before.y + (before.y > 50 ? -1.4 : 1.4); }
      diffs.push({ index: idx, type: type, before: before, after: after });
    }
    return { level: level, scene: scene, size: Math.round(cfg.size * 0.72), objects: objects, diffs: diffs }; // 0.72: smaller scene-blended objects, not big hard stickers
  }

  /* ---------- drawing ---------- */
  function hsl(h, s, l) { return 'hsl(' + ((h % 360) + 360) % 360 + ',' + s + '%,' + l + '%)'; }

  function drawShape(ctx, o, r, decorate) {
    var main = hsl(o.hue, 68, 54), dark = hsl(o.hue, 62, 36), light = hsl(o.hue, 78, 72);
    ctx.lineWidth = Math.max(1.5, r * 0.055); ctx.strokeStyle = 'rgba(60,40,20,.38)'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function fillStroke(path) { ctx.fillStyle = main; ctx.fill(path); ctx.stroke(path); } function rrect(p2, x2, y2, w2, h2, rad) { if (p2.roundRect) p2.roundRect(x2, y2, w2, h2, rad); else p2.rect(x2, y2, w2, h2); }
    var p;
    switch (o.shape) {
      case 'balloon':
        p = new Path2D(); p.ellipse(0, -r * 0.18, r * 0.72, r * 0.85, 0, 0, 7); fillStroke(p);
        ctx.beginPath(); ctx.moveTo(0, r * 0.68); ctx.quadraticCurveTo(r * 0.3, r * 0.9, 0, r * 1.15);
        ctx.strokeStyle = dark; ctx.stroke(); break;
      case 'star':
        p = new Path2D();
        for (var i = 0; i < 10; i++) {
          var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.48 : r;
          var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
          i ? p.lineTo(px, py) : p.moveTo(px, py);
        }
        p.closePath(); fillStroke(p); break;
      case 'flower':
        for (var f = 0; f < 6; f++) {
          var fa = f * Math.PI / 3;
          p = new Path2D(); p.ellipse(Math.cos(fa) * r * 0.52, Math.sin(fa) * r * 0.52, r * 0.42, r * 0.3, fa, 0, 7);
          fillStroke(p);
        }
        p = new Path2D(); p.arc(0, 0, r * 0.34, 0, 7);
        ctx.fillStyle = hsl(48, 95, 58); ctx.fill(p); ctx.stroke(p); break;
      case 'butterfly':
        [-1, 1].forEach(function (s) {
          p = new Path2D(); p.ellipse(s * r * 0.5, -r * 0.35, r * 0.52, r * 0.36, s * -0.6, 0, 7); fillStroke(p);
          p = new Path2D(); p.ellipse(s * r * 0.45, r * 0.38, r * 0.42, r * 0.3, s * 0.6, 0, 7);
          ctx.fillStyle = light; ctx.fill(p); ctx.stroke(p);
        });
        p = new Path2D(); p.ellipse(0, 0, r * 0.14, r * 0.62, 0, 0, 7);
        ctx.fillStyle = dark; ctx.fill(p); break;
      case 'ball':
        p = new Path2D(); p.arc(0, 0, r * 0.88, 0, 7); fillStroke(p);
        ctx.save(); ctx.clip(p);
        ctx.fillStyle = light; ctx.fillRect(-r, -r * 0.3, r * 2, r * 0.6);
        ctx.restore(); ctx.stroke(p); break;
      case 'gift':
        p = new Path2D(); rrect(p, -r * 0.75, -r * 0.35, r * 1.5, r * 1.1, r * 0.16); fillStroke(p);
        p = new Path2D(); rrect(p, -r * 0.85, -r * 0.68, r * 1.7, r * 0.36, r * 0.14);
        ctx.fillStyle = dark; ctx.fill(p); ctx.stroke(p);
        ctx.fillStyle = hsl(48, 95, 58); ctx.fillRect(-r * 0.13, -r * 0.68, r * 0.26, r * 1.43); break;
      case 'apple':
        p = new Path2D();
        p.moveTo(0, -r * 0.45);
        p.bezierCurveTo(r * 0.9, -r * 0.95, r * 1.0, r * 0.55, 0, r * 0.85);
        p.bezierCurveTo(-r * 1.0, r * 0.55, -r * 0.9, -r * 0.95, 0, -r * 0.45);
        fillStroke(p);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.quadraticCurveTo(r * 0.1, -r * 0.85, r * 0.35, -r * 0.95);
        ctx.strokeStyle = '#6b4423'; ctx.lineWidth = r * 0.12; ctx.stroke();
        p = new Path2D(); p.ellipse(r * 0.42, -r * 0.82, r * 0.34, r * 0.17, -0.6, 0, 7);
        ctx.fillStyle = hsl(120, 55, 42); ctx.fill(p); break;
      case 'fish':
        p = new Path2D();
        p.moveTo(-r * 0.95, 0); p.quadraticCurveTo(-r * 0.1, -r * 0.75, r * 0.55, 0);
        p.quadraticCurveTo(-r * 0.1, r * 0.75, -r * 0.95, 0); fillStroke(p);
        p = new Path2D(); p.moveTo(r * 0.5, 0); p.lineTo(r * 1.0, -r * 0.55); p.lineTo(r * 1.0, r * 0.55); p.closePath();
        ctx.fillStyle = light; ctx.fill(p); ctx.stroke(p);
        ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.12, r * 0.1, 0, 7);
        ctx.fillStyle = '#222'; ctx.fill(); break;
      case 'mushroom':
        p = new Path2D(); p.arc(0, r * 0.05, r * 0.92, Math.PI, 0); p.closePath(); fillStroke(p);
        p = new Path2D(); rrect(p, -r * 0.3, r * 0.02, r * 0.6, r * 0.72, r * 0.18);
        ctx.fillStyle = '#fff3dd'; ctx.fill(p); ctx.stroke(p); break;
      case 'heart':
        p = new Path2D();
        p.moveTo(0, r * 0.85);
        p.bezierCurveTo(-r * 1.25, r * 0.05, -r * 0.72, -r * 0.95, 0, -r * 0.35);
        p.bezierCurveTo(r * 0.72, -r * 0.95, r * 1.25, r * 0.05, 0, r * 0.85);
        fillStroke(p); break;
      case 'kite':
        p = new Path2D();
        p.moveTo(0, -r); p.lineTo(r * 0.68, -r * 0.1); p.lineTo(0, r * 0.85); p.lineTo(-r * 0.68, -r * 0.1);
        p.closePath(); fillStroke(p);
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r * 0.85);
        ctx.moveTo(-r * 0.68, -r * 0.1); ctx.lineTo(r * 0.68, -r * 0.1);
        ctx.strokeStyle = dark; ctx.stroke(); break;
      case 'cupcake':
        p = new Path2D();
        p.moveTo(-r * 0.62, r * 0.05); p.lineTo(r * 0.62, r * 0.05);
        p.lineTo(r * 0.45, r * 0.85); p.lineTo(-r * 0.45, r * 0.85); p.closePath();
        ctx.fillStyle = hsl(35, 70, 55); ctx.fill(p); ctx.stroke(p);
        p = new Path2D(); p.arc(0, -r * 0.18, r * 0.66, Math.PI, 0); p.closePath(); fillStroke(p);
        ctx.beginPath(); ctx.arc(0, -r * 0.88, r * 0.18, 0, 7);
        ctx.fillStyle = hsl(348, 85, 50); ctx.fill(); break;
      case 'leaf':
        p = new Path2D();
        p.moveTo(-r * 0.8, r * 0.8);
        p.quadraticCurveTo(-r * 0.75, -r * 0.75, r * 0.85, -r * 0.85);
        p.quadraticCurveTo(r * 0.75, r * 0.75, -r * 0.8, r * 0.8);
        fillStroke(p);
        ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.7); ctx.lineTo(r * 0.72, -r * 0.72);
        ctx.strokeStyle = dark; ctx.stroke(); break;
      case 'sun':
        ctx.strokeStyle = main; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
        for (var s2 = 0; s2 < 8; s2++) {
          var sa = s2 * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(sa) * r * 0.62, Math.sin(sa) * r * 0.62);
          ctx.lineTo(Math.cos(sa) * r * 0.98, Math.sin(sa) * r * 0.98);
          ctx.stroke();
        }
        p = new Path2D(); p.arc(0, 0, r * 0.58, 0, 7); fillStroke(p); break;
      case 'moon':
        p = new Path2D();
        p.arc(0, 0, r * 0.85, Math.PI * 0.35, Math.PI * 1.65);
        p.quadraticCurveTo(r * 0.55, 0, Math.cos(Math.PI * 0.35) * r * 0.85, Math.sin(Math.PI * 0.35) * r * 0.85);
        fillStroke(p); break;
      case 'bird':
        p = new Path2D(); p.ellipse(0, r * 0.1, r * 0.72, r * 0.55, -0.3, 0, 7); fillStroke(p);
        p = new Path2D(); p.arc(r * 0.55, -r * 0.42, r * 0.38, 0, 7);
        ctx.fillStyle = light; ctx.fill(p); ctx.stroke(p);
        p = new Path2D(); p.moveTo(r * 0.88, -r * 0.42); p.lineTo(r * 1.18, -r * 0.3); p.lineTo(r * 0.86, -r * 0.2); p.closePath();
        ctx.fillStyle = hsl(38, 95, 55); ctx.fill(p);
        ctx.beginPath(); ctx.arc(r * 0.62, -r * 0.5, r * 0.08, 0, 7);
        ctx.fillStyle = '#222'; ctx.fill();
        p = new Path2D(); p.ellipse(-r * 0.12, r * 0.12, r * 0.42, r * 0.24, -0.5, 0, 7);
        ctx.fillStyle = dark; ctx.fill(p); break;
    }
    // Decorations whose count can be the difference (dots / stripes).
    if (!decorate) return;
    ctx.save();
    var clip = new Path2D(); clip.arc(0, 0, r * 0.92, 0, 7); ctx.clip(clip);
    ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = r * 0.09;
    for (var st = 0; st < o.stripes; st++) {
      var sy = -r * 0.62 + st * (r * 1.24 / Math.max(1, o.stripes - 1 || 1));
      if (o.stripes === 1) sy = 0;
      ctx.beginPath(); ctx.moveTo(-r, sy); ctx.lineTo(r, sy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    var dotPos = [[-0.42, -0.42], [0.4, -0.3], [-0.3, 0.38], [0.42, 0.42], [0, 0.02]];
    for (var d = 0; d < o.dots; d++) {
      ctx.beginPath();
      ctx.arc(dotPos[d][0] * r, dotPos[d][1] * r, r * 0.105, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  }

  function drawPicture(canvas, img, puzzle, second, rings, loadingLabel) {
    var W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    if (img) ctx.drawImage(img, 0, 0, W, H);
    else { ctx.fillStyle = '#f3e9d2'; ctx.fillRect(0, 0, W, H); }
    var diffBy = {};
    puzzle.diffs.forEach(function (d) { diffBy[d.index] = d; });
    puzzle.objects.forEach(function (o, i) {
      var cur = (second && diffBy[i]) ? diffBy[i].after : o;
      if (cur.gone) return;
      var x = cur.x / 100 * W, y = cur.y / 100 * H, r = puzzle.size * cur.scale;
      ctx.save();
      var halo = ctx.createRadialGradient(x, y - r * 0.15, r * 0.1, x, y, r * 1.18); halo.addColorStop(0, 'rgba(255,250,235,.34)'); halo.addColorStop(0.62, 'rgba(255,250,235,.15)'); halo.addColorStop(1, 'rgba(255,250,235,0)'); ctx.beginPath(); ctx.arc(x, y, r * 1.18, 0, 7);
      ctx.fillStyle = halo; ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + r * 0.88, r * 0.72, r * 0.2, 0, 0, 7); ctx.fillStyle = 'rgba(60,35,15,.18)'; ctx.fill();
      // no hard sticker outline: the halo fades into the scene and a contact shadow grounds each object
      ctx.translate(x, y);
      ctx.rotate(cur.rot * Math.PI / 180);
      if (cur.flip) ctx.scale(-1, 1);
      ctx.globalAlpha = 0.95; ctx.shadowColor = 'rgba(50,30,10,.35)'; ctx.shadowBlur = r * 0.22; ctx.shadowOffsetY = r * 0.12; drawShape(ctx, cur, r, puzzle.level >= 7);
      ctx.restore();
    });
    if (rings) {
      puzzle.diffs.forEach(function (d) {
        if (rings !== true && !(rings.indexOf ? rings.indexOf(d.index) !== -1
            : rings.has && rings.has(d.index))) return;
        var o = d.after.gone ? d.before : d.after;
        var x = o.x / 100 * W, y = o.y / 100 * H, r = puzzle.size * 1.45;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
        ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5; ctx.stroke();
      });
    }
    if (!img && loadingLabel) {
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(loadingLabel).width;
      ctx.fillStyle = 'rgba(255,253,247,.92)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W / 2 - tw / 2 - 28, H / 2 - 38, tw + 56, 76, 38);
      else ctx.rect(W / 2 - tw / 2 - 28, H / 2 - 38, tw + 56, 76);
      ctx.fill();
      ctx.fillStyle = '#8a6d3b';
      ctx.fillText(loadingLabel, W / 2, H / 2);
    }
  }

  var api = { LEVELS: LEVELS, SCENES: SCENES, SHAPES: SHAPES,
    SHAPE_NAMES: SHAPE_NAMES, buildPuzzle: buildPuzzle, drawPicture: drawPicture };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Spot2 = api;
})();
