// Tests for printable/js/reading-log.js — run: node test/reading-log.test.js
'use strict';
const assert = require('assert');
const RL = require('../printable/js/reading-log.js');
let n = 0;
function eq(a, b, msg) { assert.deepStrictEqual(a, b, msg); n++; }

// clampRows / row heights fit one page (header+footer budget 70mm of 238mm)
eq(RL.clampRows(10), 10); eq(RL.clampRows(30), 30);
eq(RL.clampRows(12), 20); eq(RL.clampRows(0), 20); eq(RL.clampRows('x'), 20);
for (const r of RL.ROW_OPTIONS) {
  assert(r * RL.rowHeightMm(r) + 70 <= 238, r + ' rows fit one page'); n++;
}

// parseDateInput: real dates only
eq(RL.parseDateInput('2026-12-23'), { y: 2026, m: 12, d: 23 });
eq(RL.parseDateInput('2028-02-29'), { y: 2028, m: 2, d: 29 }); // leap year
eq(RL.parseDateInput('2027-02-29'), null); // not a leap year
eq(RL.parseDateInput('2026-02-30'), null);
eq(RL.parseDateInput('2026-13-01'), null);
eq(RL.parseDateInput(''), null); eq(RL.parseDateInput(null), null);
eq(RL.parseDateInput('12/23/2026'), null);

// dateSequence: blank without start, exact count, rollovers
eq(RL.dateSequence('', 10, 'en'), Array(10).fill(''));
eq(RL.dateSequence('nope', 15, 'zh'), Array(15).fill(''));
eq(RL.dateSequence('2026-12-23', 10, 'en').slice(0, 3), ['Dec 23', 'Dec 24', 'Dec 25']);
eq(RL.dateSequence('2026-12-30', 10, 'en').slice(0, 4),
  ['Dec 30', 'Dec 31', 'Jan 1', 'Jan 2']); // year rollover
eq(RL.dateSequence('2028-02-28', 10, 'en').slice(0, 3),
  ['Feb 28', 'Feb 29', 'Mar 1']); // leap rollover
eq(RL.dateSequence('2027-02-28', 10, 'zh').slice(0, 2), ['2月28日', '3月1日']);
for (const r of RL.ROW_OPTIONS) {
  const seq = RL.dateSequence('2026-01-01', r, 'en');
  eq(seq.length, r);
  eq(new Set(seq).size, r); // consecutive days never repeat within 30 rows
}

// formatDate / titleFor / stars / escaping
eq(RL.formatDate(2026, 1, 5, 'en'), 'Jan 5');
eq(RL.formatDate(2026, 1, 5, 'zh'), '1月5日');
eq(RL.titleFor('Emma', 'en'), 'Emma’s Reading Log');
eq(RL.titleFor('', 'en'), 'My Reading Log');
eq(RL.titleFor('王小明', 'zh'), '王小明的阅读记录');
eq(RL.titleFor('  ', 'zh'), '我的阅读记录');
eq(RL.titleFor('x'.repeat(60), 'en').length, 40 + '’s Reading Log'.length);
eq(RL.stars(), '☆☆☆☆☆');
eq(RL.escapeHtml('<img src=x onerror="1">'),
  '&lt;img src=x onerror=&quot;1&quot;&gt;');
eq(RL.clean('  a   b  ', 80), 'a b');

console.log('reading-log: ' + n + ' checks passed');
