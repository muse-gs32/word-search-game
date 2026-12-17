// Arithmetic worksheet generator logic (project 017).
// Guarantees: no negative results, division always exact, no duplicate
// problems on one sheet. Pure functions so Node tests can verify them.
(function (root) {
  'use strict';
  var SYMBOLS = { add: '+', subtract: '−', multiply: '×', divide: '÷' };

  function randInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }

  function makeOne(op, range, rng) {
    var a, b, answer;
    if (op === 'add') {
      if (range === '10' || range === '20') {
        var cap = range === '10' ? 10 : 20;
        a = randInt(rng, 1, cap - 1); b = randInt(rng, 1, cap - a);
      } else { a = randInt(rng, 11, 99); b = randInt(rng, 11, 99); }
      answer = a + b;
    } else if (op === 'subtract') {
      if (range === '10' || range === '20') {
        var cap2 = range === '10' ? 10 : 20;
        a = randInt(rng, 2, cap2); b = randInt(rng, 1, a - 1);
      } else { a = randInt(rng, 21, 99); b = randInt(rng, 11, a - 1); }
      answer = a - b;
    } else if (op === 'multiply') {
      if (range === '100') { a = randInt(rng, 12, 99); b = randInt(rng, 2, 9); }
      else { a = randInt(rng, 2, 9); b = randInt(rng, 2, 9); }
      answer = a * b;
    } else { // divide, always exact
      b = randInt(rng, 2, 9);
      answer = range === '100' ? randInt(rng, 11, 99) : randInt(rng, 2, 9);
      a = b * answer;
    }
    return { a: a, op: op, b: b, answer: answer,
             text: a + ' ' + SYMBOLS[op] + ' ' + b + ' =' };
  }

  // opts: {op:'add|subtract|multiply|divide|mixed',
  //        range:'10|20|100|tables', count:Number, rng:Function}
  function generateProblems(opts) {
    var rng = opts.rng || Math.random;
    var count = Math.max(6, Math.min(60, opts.count || 24));
    var ops = opts.op === 'mixed'
      ? ['add', 'subtract', 'multiply', 'divide'] : [opts.op];
    var seen = {}, out = [], guard = 0;
    while (out.length < count && guard++ < count * 200) {
      var op = ops[out.length % ops.length];
      if (opts.op === 'mixed' && guard > count * 20) {
        op = ops[randInt(rng, 0, ops.length - 1)];
      }
      var p = makeOne(op, opts.range, rng);
      var key = p.a + p.op + p.b;
      if (seen[key]) continue;
      seen[key] = 1; out.push(p);
    }
    // Shuffle so mixed sheets are not in strict rotation order.
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  var api = { generateProblems: generateProblems, SYMBOLS: SYMBOLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MathWorksheet = api;
})(typeof window !== 'undefined' ? window : this);
