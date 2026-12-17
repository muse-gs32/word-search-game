// Telling-time worksheet generator logic (project 018).
// Pure functions so Node tests can verify every angle and tick on the sheet.
(function (root) {
  'use strict';

  // Minute values allowed at each difficulty level.
  var LEVELS = {
    hour: [0],
    half: [0, 30],
    quarter: [0, 15, 30, 45],
    five: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55],
    one: null // every minute 0..59, filled below
  };
  LEVELS.one = [];
  for (var i = 0; i < 60; i++) LEVELS.one.push(i);

  // Hand angles in degrees clockwise from 12.
  // Minute hand: full turn per hour. Hour hand: full turn per 12 hours,
  // creeping half a degree per minute.
  function handAngles(h, m) {
    return {
      hour: (h % 12) * 30 + m * 0.5,
      minute: m * 6
    };
  }

  // count distinct times {h: 1..12, m: per level}, shuffled with rng.
  function generateTimes(level, count, rng) {
    rng = rng || Math.random;
    var minutes = LEVELS[level] || LEVELS.hour;
    var pool = [];
    for (var h = 1; h <= 12; h++) {
      for (var k = 0; k < minutes.length; k++) pool.push({ h: h, m: minutes[k] });
    }
    for (var j = pool.length - 1; j > 0; j--) {
      var s = Math.floor(rng() * (j + 1));
      var t = pool[j]; pool[j] = pool[s]; pool[s] = t;
    }
    count = Math.max(1, Math.min(pool.length, count | 0 || 6));
    return pool.slice(0, count);
  }

  function formatTime(h, m, lang) {
    if (lang === 'zh') return m === 0 ? h + '时整' : h + '时' + m + '分';
    return h + ':' + (m < 10 ? '0' : '') + m;
  }

  function num(n) { return Math.round(n * 100) / 100; }
  // Point at angleDeg clockwise from 12, distance r from center (100,100).
  function polar(angleDeg, r) {
    var rad = angleDeg * Math.PI / 180;
    return { x: num(100 + r * Math.sin(rad)), y: num(100 - r * Math.cos(rad)) };
  }

  // Analog clock as an SVG string on a 200x200 viewBox.
  // opts: {showHands: bool (default true), bw: bool, size: px width}
  function clockSvg(h, m, opts) {
    opts = opts || {};
    var showHands = opts.showHands !== false;
    var bw = !!opts.bw;
    var size = opts.size || 200;
    var face = bw ? '#ffffff' : '#fffdf7';
    var rim = bw ? '#222222' : '#b3402a';
    var tick = bw ? '#222222' : '#8a7a5c';
    var ink = bw ? '#222222' : '#333333';
    var hourColor = bw ? '#222222' : '#b3402a';
    var minuteColor = bw ? '#222222' : '#0b3d24';

    var parts = [];
    parts.push('<svg class="clock-svg" viewBox="0 0 200 200" width="' + size +
      '" height="' + size + '" role="img" aria-label="' +
      (showHands ? formatTime(h, m, 'en') : 'blank clock') + '">');
    parts.push('<circle class="clock-face" cx="100" cy="100" r="96" fill="' + face +
      '" stroke="' + rim + '" stroke-width="4"/>');
    // 60 minute ticks; every 5th (on the hour numbers) longer and thicker.
    for (var t = 0; t < 60; t++) {
      var major = t % 5 === 0;
      var outer = polar(t * 6, 92);
      var inner = polar(t * 6, major ? 80 : 86);
      parts.push('<line class="tick ' + (major ? 'tick-major' : 'tick-minor') +
        '" x1="' + inner.x + '" y1="' + inner.y + '" x2="' + outer.x + '" y2="' + outer.y +
        '" stroke="' + tick + '" stroke-width="' + (major ? 3 : 1.5) + '"/>');
    }
    // Numbers 1..12.
    for (var n = 1; n <= 12; n++) {
      var p = polar(n * 30, 66);
      parts.push('<text class="clock-num" x="' + p.x + '" y="' + p.y +
        '" text-anchor="middle" dominant-baseline="central" font-size="21" font-weight="700" fill="' +
        ink + '">' + n + '</text>');
    }
    if (showHands) {
      var a = handAngles(h, m);
      var hp = polar(a.hour, 50);   // short, thick hour hand
      var mp = polar(a.minute, 74); // long, thin minute hand
      parts.push('<line class="hand hand-hour" data-angle="' + a.hour +
        '" x1="100" y1="100" x2="' + hp.x + '" y2="' + hp.y +
        '" stroke="' + hourColor + '" stroke-width="7" stroke-linecap="round"/>');
      parts.push('<line class="hand hand-minute" data-angle="' + a.minute +
        '" x1="100" y1="100" x2="' + mp.x + '" y2="' + mp.y +
        '" stroke="' + minuteColor + '" stroke-width="4.5" stroke-linecap="round"/>');
    }
    parts.push('<circle class="clock-center" cx="100" cy="100" r="5" fill="' + ink + '"/>');
    parts.push('</svg>');
    return parts.join('');
  }

  var api = { LEVELS: LEVELS, handAngles: handAngles, generateTimes: generateTimes,
              formatTime: formatTime, clockSvg: clockSvg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ClockWorksheet = api;
})(typeof window !== 'undefined' ? window : this);
