/* Calendar date-math verification. Run: node test/calendar.test.js
   Known weekdays cross-checked with `date -d` on 2026-12-17:
   2027-01-01 Friday, 2026-12-25 Friday, 2024-02-29 Thursday,
   2028-02-29 Tuesday, 2027-02-28 Sunday, 2100-02-28 Sunday, 2027-12-31 Friday. */
'use strict';
var assert = require('assert');
var Cal = require('../printable/js/calendar.js');

var passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok - ' + name); }

// Leap years
check('leap year rule incl. century cases', function () {
  assert.strictEqual(Cal.isLeapYear(2024), true);
  assert.strictEqual(Cal.isLeapYear(2028), true);
  assert.strictEqual(Cal.isLeapYear(2000), true);  // divisible by 400
  assert.strictEqual(Cal.isLeapYear(2027), false);
  assert.strictEqual(Cal.isLeapYear(2100), false); // century, not /400
  assert.strictEqual(Cal.isLeapYear(1900), false);
});

check('February lengths', function () {
  assert.strictEqual(Cal.daysInMonth(2024, 2), 29);
  assert.strictEqual(Cal.daysInMonth(2028, 2), 29);
  assert.strictEqual(Cal.daysInMonth(2027, 2), 28);
  assert.strictEqual(Cal.daysInMonth(2100, 2), 28);
});

// Known weekdays (0=Sunday ... 6=Saturday), verified with `date -d`
check('known weekdays match real calendar', function () {
  assert.strictEqual(Cal.weekday(2027, 1, 1), 5);   // Friday
  assert.strictEqual(Cal.weekday(2026, 12, 25), 5); // Friday
  assert.strictEqual(Cal.weekday(2024, 2, 29), 4);  // Thursday
  assert.strictEqual(Cal.weekday(2028, 2, 29), 2);  // Tuesday
  assert.strictEqual(Cal.weekday(2027, 2, 28), 0);  // Sunday
  assert.strictEqual(Cal.weekday(2100, 2, 28), 0);  // Sunday
  assert.strictEqual(Cal.weekday(2027, 12, 31), 5); // Friday
  assert.strictEqual(Cal.weekday(2000, 1, 1), 6);   // Saturday
});

// Cross-check every day of several years against JS Date (UTC)
check('weekday agrees with Date.UTC for 1999-2032 + 2099-2101', function () {
  [1999, 2000, 2024, 2026, 2027, 2028, 2032, 2099, 2100, 2101].forEach(function (y) {
    for (var m = 1; m <= 12; m++) {
      for (var d = 1; d <= Cal.daysInMonth(y, m); d++) {
        assert.strictEqual(Cal.weekday(y, m, d), new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
          y + '-' + m + '-' + d);
      }
    }
  });
});

// Month grid alignment, both week starts
check('Jan 2027 grid: 1st is Friday, offsets Sun-start=5 Mon-start=4', function () {
  var sun = Cal.monthGrid(2027, 1, 0);
  var mon = Cal.monthGrid(2027, 1, 1);
  assert.strictEqual(sun.firstWeekday, 5);
  assert.strictEqual(sun.offset, 5);
  assert.strictEqual(mon.offset, 4);
  assert.strictEqual(sun.weeks[0][5], 1);
  assert.strictEqual(mon.weeks[0][4], 1);
  assert.strictEqual(sun.days, 31);
});

check('Dec 2026 grid: 1st is Tuesday, 25th lands on Friday column', function () {
  var sun = Cal.monthGrid(2026, 12, 0);
  assert.strictEqual(sun.firstWeekday, 2); // Tuesday
  assert.strictEqual(sun.offset, 2);
  var flat = [].concat.apply([], sun.weeks);
  assert.strictEqual(flat.indexOf(25) % 7, 5); // Friday column, Sunday start
  var mon = Cal.monthGrid(2026, 12, 1);
  assert.strictEqual(mon.offset, 1);
  var flatMon = [].concat.apply([], mon.weeks);
  assert.strictEqual(flatMon.indexOf(25) % 7, 4); // Friday column, Monday start
});

check('every month grid: days 1..N exactly once, whole weeks, correct column', function () {
  [2024, 2027, 2028, 2100].forEach(function (y) {
    [0, 1].forEach(function (ws) {
      Cal.yearGrid(y, ws).forEach(function (g) {
        var flat = [].concat.apply([], g.weeks);
        assert.strictEqual(flat.length % 7, 0);
        var seen = flat.filter(function (c) { return c !== null; });
        assert.strictEqual(seen.length, g.days);
        seen.forEach(function (d, i) { assert.strictEqual(d, i + 1); });
        for (var d = 1; d <= g.days; d++) {
          var col = flat.indexOf(d) % 7;
          assert.strictEqual((ws + col) % 7, Cal.weekday(y, g.month, d),
            y + '-' + g.month + '-' + d + ' weekStart=' + ws);
        }
      });
    });
  });
});

check('year totals: 12 months sum to 365/366 correctly', function () {
  assert.strictEqual(Cal.daysInYear(2027), 365);
  assert.strictEqual(Cal.daysInYear(2028), 366);
  assert.strictEqual(Cal.daysInYear(2024), 366);
  assert.strictEqual(Cal.daysInYear(2100), 365);
  assert.strictEqual(Cal.daysInYear(2000), 366);
  [2027, 2028].forEach(function (y) {
    var sum = Cal.yearGrid(y, 0).reduce(function (a, g) { return a + g.days; }, 0);
    assert.strictEqual(sum, Cal.daysInYear(y));
    assert.strictEqual(Cal.yearGrid(y, 1).length, 12);
  });
});

check('weekday headers rotate with week start', function () {
  assert.deepStrictEqual(Cal.weekdayHeaders(0),
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  assert.deepStrictEqual(Cal.weekdayHeaders(1),
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
});

console.log('\nAll ' + passed + ' calendar checks passed.');
