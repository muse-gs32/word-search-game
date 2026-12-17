/* Printable Calendar Generator — pure date logic, shared by browser + node tests.
   Weekday via Sakamoto's algorithm (no Date/timezone dependence). */
(function (root) {
  'use strict';

  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  function daysInMonth(year, month) { // month: 1-12
    var lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return lengths[month - 1];
  }

  function daysInYear(year) {
    var total = 0;
    for (var m = 1; m <= 12; m++) total += daysInMonth(year, m);
    return total;
  }

  // Weekday of a date: 0 = Sunday ... 6 = Saturday (Sakamoto's algorithm).
  function weekday(year, month, day) {
    var t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
    var y = month < 3 ? year - 1 : year;
    return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) +
      t[month - 1] + day) % 7;
  }

  // Grid for one month. weekStart: 0 = Sunday, 1 = Monday.
  // Returns { year, month, name, offset, days, weeks: [[day|null x7], ...] }
  function monthGrid(year, month, weekStart) {
    var first = weekday(year, month, 1);
    var offset = (first - weekStart + 7) % 7; // blank cells before the 1st
    var days = daysInMonth(year, month);
    var cells = [];
    var i;
    for (i = 0; i < offset; i++) cells.push(null);
    for (i = 1; i <= days; i++) cells.push(i);
    while (cells.length % 7 !== 0) cells.push(null);
    var weeks = [];
    for (i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return {
      year: year, month: month, name: MONTH_NAMES[month - 1],
      firstWeekday: first, offset: offset, days: days, weeks: weeks
    };
  }

  function yearGrid(year, weekStart) {
    var months = [];
    for (var m = 1; m <= 12; m++) months.push(monthGrid(year, m, weekStart));
    return months;
  }

  // Weekday header labels in display order for a given weekStart.
  function weekdayHeaders(weekStart) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(WEEKDAY_NAMES[(weekStart + i) % 7]);
    return out;
  }

  var api = {
    MONTH_NAMES: MONTH_NAMES, WEEKDAY_NAMES: WEEKDAY_NAMES,
    isLeapYear: isLeapYear, daysInMonth: daysInMonth, daysInYear: daysInYear,
    weekday: weekday, monthGrid: monthGrid, yearGrid: yearGrid,
    weekdayHeaders: weekdayHeaders
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CalendarGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
