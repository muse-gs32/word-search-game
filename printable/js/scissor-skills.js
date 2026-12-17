// Scissor skills cutting practice generator logic (project 039).
// Pure functions so Node tests can verify every path stays in bounds.
// Each trajectory lives in its own strip: viewBox 0 0 WIDTH x BAND.
(function (root) {
  'use strict';

  var WIDTH = 800, BAND = 120, MARGIN = 44;

  var LEVELS = {
    easy: ['line-h', 'line-v', 'line-diag', 'snip'],
    medium: ['zigzag', 'castle', 'wave-big', 'circle', 'square', 'triangle'],
    hard: ['wave-small', 'spiral', 'star', 'heart', 'flower']
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function r2(v) { return Math.round(v * 100) / 100; }

  // Sampled points for a kind. params (all optional):
  // height, cx, cy, amplitude, cycles, teeth, phase, radius, flip, turns.
  // A null entry marks a pen-up break (snip strips). Closed shapes end
  // exactly where they start. Every point is clamped into the strip.
  function pointsFor(kind, params, width) {
    params = params || {};
    width = width || WIDTH;
    var h = params.height || BAND;
    var cx = params.cx != null ? params.cx : width / 2;
    var cy = params.cy != null ? params.cy : h / 2;
    var x0 = MARGIN, x1 = width - MARGIN;
    var ampMax = Math.max(4, Math.min(cy - 10, h - cy - 10));
    var amp = clamp(params.amplitude != null ? params.amplitude : ampMax, 2, ampMax);
    var rMax = Math.max(8, Math.min(cy - 10, h - cy - 10, cx - 10, width - cx - 10));
    var radius = clamp(params.radius != null ? params.radius : rMax, 6, rMax);
    var pts = [], i, t, a;

    if (kind === 'line-h') {
      pts = [{ x: x0, y: cy }, { x: x1, y: cy }];
    } else if (kind === 'line-v') {
      pts = [{ x: cx, y: h - 14 }, { x: cx, y: 14 }];
    } else if (kind === 'line-diag') {
      var up = params.flip ? 1 : -1;
      pts = [{ x: x0, y: cy - up * amp }, { x: x1, y: cy + up * amp }];
    } else if (kind === 'snip') {
      // Short one-snip cuts across the strip, bottom edge upward.
      var n = clamp(Math.round(params.teeth || 7), 4, 12);
      for (i = 0; i < n; i++) {
        var sx = x0 + (x1 - x0) * (n === 1 ? 0.5 : i / (n - 1));
        if (i) pts.push(null);
        pts.push({ x: sx, y: h - 12 });
        pts.push({ x: sx, y: h - 12 - (params.length || 52) });
      }
    } else if (kind === 'zigzag') {
      var teeth = clamp(Math.round(params.teeth || 7), 3, 14);
      for (i = 0; i <= teeth * 2; i++) {
        pts.push({ x: x0 + (x1 - x0) * i / (teeth * 2),
                   y: cy + (i % 2 ? amp : -amp) * (params.flip ? -1 : 1) });
      }
    } else if (kind === 'castle') {
      var steps = clamp(Math.round(params.teeth || 5), 3, 9);
      var sw = (x1 - x0) / steps;
      pts.push({ x: x0, y: cy + amp });
      for (i = 0; i < steps; i++) {
        var bx = x0 + i * sw;
        pts.push({ x: bx, y: cy - amp });
        pts.push({ x: bx + sw / 2, y: cy - amp });
        pts.push({ x: bx + sw / 2, y: cy + amp });
        pts.push({ x: bx + sw, y: cy + amp });
      }
    } else if (kind === 'wave-big' || kind === 'wave-small') {
      var cycles = clamp(params.cycles || (kind === 'wave-big' ? 3 : 8), 1, 16);
      var phase = params.phase || 0;
      for (i = 0; i <= 96; i++) {
        t = i / 96;
        pts.push({ x: x0 + (x1 - x0) * t,
                   y: cy + amp * Math.sin(phase + t * cycles * 2 * Math.PI) });
      }
    } else if (kind === 'circle') {
      for (i = 0; i <= 72; i++) {
        a = -Math.PI / 2 + i / 72 * 2 * Math.PI;
        pts.push({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });
      }
    } else if (kind === 'square') {
      pts = [{ x: cx - radius, y: cy - radius }, { x: cx + radius, y: cy - radius },
             { x: cx + radius, y: cy + radius }, { x: cx - radius, y: cy + radius },
             { x: cx - radius, y: cy - radius }];
    } else if (kind === 'triangle') {
      for (i = 0; i <= 3; i++) {
        a = -Math.PI / 2 + (i % 3) / 3 * 2 * Math.PI;
        pts.push({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });
      }
    } else if (kind === 'spiral') {
      var turns = clamp(params.turns || 3, 1.5, 5);
      for (i = 0; i <= 140; i++) {
        t = i / 140;
        a = (params.phase || 0) + t * turns * 2 * Math.PI;
        var rr = 4 + (radius - 4) * t;
        pts.push({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) });
      }
    } else if (kind === 'star') {
      for (i = 0; i <= 10; i++) {
        a = -Math.PI / 2 + (i % 10) / 10 * 2 * Math.PI;
        var sr = i % 2 ? radius * 0.45 : radius;
        pts.push({ x: cx + sr * Math.cos(a), y: cy + sr * Math.sin(a) });
      }
    } else if (kind === 'heart') {
      // Classic parametric heart, scaled to fit radius, y flipped.
      var scale = radius / 16.5;   // x spans ±16, y spans about -17..12
      for (i = 0; i <= 90; i++) {
        t = i / 90 * 2 * Math.PI;
        var hx = 16 * Math.pow(Math.sin(t), 3);
        var hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) -
                 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push({ x: cx + hx * scale, y: cy - (hy + 2.5) * scale });
      }
    } else if (kind === 'flower') {
      var petals = clamp(Math.round(params.teeth || 8), 5, 12);
      for (i = 0; i <= 144; i++) {
        a = i / 144 * 2 * Math.PI;
        var fr = radius * (0.78 + 0.22 * Math.cos(petals * a + (params.phase || 0)));
        pts.push({ x: cx + fr * Math.cos(a), y: cy + fr * Math.sin(a) });
      }
    } else {
      throw new Error('unknown kind: ' + kind);
    }

    return pts.map(function (p) {
      if (!p) return null;
      return { x: r2(clamp(p.x, 2, width - 2)), y: r2(clamp(p.y, 2, h - 2)) };
    });
  }

  function pathFor(kind, params, width) {
    var pts = pointsFor(kind, params, width), d = '', pen = false;
    pts.forEach(function (p) {
      if (!p) { pen = false; return; }
      d += (pen ? ' L' : ' M') + p.x + ' ' + p.y;
      pen = true;
    });
    return d.trim();
  }

  function isClosed(kind) {
    return ['circle', 'square', 'triangle', 'star', 'heart', 'flower'].indexOf(kind) >= 0;
  }

  // One sheet: `count` strips of the given level, kinds shuffled and
  // cycled, parameters jittered by rng so "new set" really varies.
  function buildSheet(level, count, rng) {
    rng = rng || Math.random;
    var kinds = (LEVELS[level] || LEVELS.easy).slice();
    count = clamp(Math.round(count || 6), 1, 12);
    for (var i = kinds.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), tmp = kinds[i];
      kinds[i] = kinds[j]; kinds[j] = tmp;
    }
    var sheet = [];
    for (var s = 0; s < count; s++) {
      var kind = kinds[s % kinds.length];
      var params = {
        height: BAND,
        cy: BAND / 2 + (rng() * 12 - 6),
        amplitude: kind === 'wave-small' ? 14 + rng() * 12
          : kind === 'zigzag' || kind === 'castle' ? 26 + rng() * 16
          : 30 + rng() * 16,
        cycles: kind === 'wave-big' ? 2 + Math.floor(rng() * 3)
          : 7 + Math.floor(rng() * 5),
        teeth: kind === 'snip' ? 6 + Math.floor(rng() * 4)
          : kind === 'castle' ? 4 + Math.floor(rng() * 4)
          : kind === 'flower' ? 7 + Math.floor(rng() * 4)
          : 5 + Math.floor(rng() * 6),
        phase: rng() * 2 * Math.PI,
        radius: 38 + rng() * 10,
        turns: 2.5 + rng() * 1.5,
        length: 44 + rng() * 22,
        flip: rng() < 0.5
      };
      var pts = pointsFor(kind, params, WIDTH);
      var solid = pts.filter(Boolean);
      sheet.push({
        kind: kind,
        d: pathFor(kind, params, WIDTH),
        points: pts,
        start: solid[0],
        end: solid[solid.length - 1],
        closed: isClosed(kind),
        width: WIDTH,
        height: BAND,
        cx: WIDTH / 2,
        cy: params.cy
      });
    }
    return sheet;
  }

  var api = { WIDTH: WIDTH, BAND: BAND, LEVELS: LEVELS,
              pointsFor: pointsFor, pathFor: pathFor,
              isClosed: isClosed, buildSheet: buildSheet };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ScissorSkills = api;
})(typeof window !== 'undefined' ? window : this);
