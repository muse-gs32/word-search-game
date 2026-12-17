/* Random light background texture for printable game pages.
   Picks one of several very light patterns for .print-area on load and
   re-rolls on every "generate" action, so each printed sheet differs.
   Patterns stay pale enough not to affect reading or answering. */
(function () {
  'use strict';
  function svg(body, w, h) {
    return "url(\"data:image/svg+xml," +
      encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + w +
        "' height='" + h + "'>" + body + "</svg>") + "\")";
  }
  var PATTERNS = [
    // dots, soft rose
    svg("<circle cx='10' cy='10' r='3' fill='rgba(214,120,130,0.16)'/>" +
        "<circle cx='30' cy='30' r='3' fill='rgba(214,120,130,0.10)'/>", 40, 40),
    // stars, soft gold
    svg("<path d='M20 6l3.5 8 8.5 1-6.2 5.8 1.7 8.4L20 25l-7.5 4.2 1.7-8.4L8 15l8.5-1z' fill='rgba(222,176,80,0.18)'/>", 56, 56),
    // hearts, soft pink
    svg("<path d='M24 38C10 27 8 16 15 11c5-3.6 9 .4 9 3 0-2.6 4-6.6 9-3 7 5 5 16-9 27z' fill='rgba(226,130,160,0.15)'/>", 64, 64),
    // diagonal stripes, soft sage
    svg("<path d='M-8 8L8-8M0 24L24 0M16 32L32 16' stroke='rgba(120,168,130,0.16)' stroke-width='5'/>", 24, 24),
    // checker, soft sky
    svg("<rect width='24' height='24' fill='rgba(120,170,214,0.10)'/>" +
        "<rect x='24' y='24' width='24' height='24' fill='rgba(120,170,214,0.10)'/>", 48, 48),
    // waves, soft teal
    svg("<path d='M0 12Q12 2 24 12T48 12' fill='none' stroke='rgba(90,170,170,0.18)' stroke-width='3'/>" +
        "<path d='M0 30Q12 20 24 30T48 30' fill='none' stroke='rgba(90,170,170,0.11)' stroke-width='3'/>", 48, 40),
    // confetti triangles, mixed pastel
    svg("<path d='M10 22L18 8l8 14z' fill='rgba(240,170,90,0.16)'/>" +
        "<path d='M40 46l7-12 7 12z' fill='rgba(140,190,230,0.16)'/>" +
        "<circle cx='48' cy='14' r='3.5' fill='rgba(230,140,170,0.16)'/>", 64, 64),
    // snow dots + flakes, soft blue-grey
    svg("<g stroke='rgba(130,165,205,0.22)' stroke-width='2' stroke-linecap='round'>" +
        "<path d='M20 8v24M10 14l20 12M30 14L10 26'/></g>" +
        "<circle cx='46' cy='44' r='2.5' fill='rgba(130,165,205,0.16)'/>", 60, 60)
  ];
  var last = -1;
  function roll() {
    var areas = document.querySelectorAll('.print-area');
    if (!areas.length) return;
    var i;
    do { i = Math.floor(Math.random() * PATTERNS.length); }
    while (PATTERNS.length > 1 && i === last);
    last = i;
    areas.forEach(function (el) {
      el.style.setProperty('--print-texture', PATTERNS[i]);
      el.setAttribute('data-texture', String(i));
    });
  }
  function init() {
    roll();
    // Re-roll whenever a new puzzle/sheet is generated: any button click
    // inside the controls except print buttons, plus control changes.
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn) return;
      if (/print/i.test(btn.id || '') || btn.classList.contains('lang-toggle')) return;
      if (btn.closest('.controls')) setTimeout(roll, 0);
    });
    document.addEventListener('change', function (e) {
      if (e.target.closest && e.target.closest('.controls')) setTimeout(roll, 0);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
  window.PrintTexture = { roll: roll, count: PATTERNS.length };
})();
