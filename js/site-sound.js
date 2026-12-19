/* Site-wide background music + sound toggle for play.msntyz.com.
   Music is synthesized live with WebAudio (original chord loops, no audio
   files, no copyright, zero bandwidth). Christmas pages get a music-box
   festive loop; every other page gets a soft generic loop.
   The toggle sits right beside the language switch, remembers the choice
   in localStorage ('play-sound'), and audio only starts after the first
   user interaction (browser autoplay rules). Turning sound off silences
   music and speech immediately. */
(function () {
  'use strict';
  if (window.SiteSound) return;

  var KEY = 'play-sound';
  var on = false; /* default OFF: no surprise music on first tap */
  var neverChosen = true;
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'on') { on = true; neverChosen = false; }
    else if (saved === 'off') neverChosen = false;
  } catch (e) {}

  var mood = (document.body && document.body.getAttribute('data-sound-mood')) ||
    (/christmas/i.test(location.pathname) ? 'christmas' : 'generic');
  function isChristmas() { return mood === 'christmas'; }

  /* ---------- toggle button, beside the language switch ---------- */
  var style = document.createElement('style');
  style.textContent =
    '#site-sound-btn{position:fixed;z-index:1000;height:44px;min-width:44px;min-height:44px;padding:0 12px!important;font-weight:700;' +
    'border-radius:999px;border:1.5px solid #b3402a;background:rgba(255,253,247,.95);color:#b3402a;' +
    'font-size:19px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:0}' +
    '#site-sound-btn:focus-visible{outline:3px solid #2563eb;outline-offset:2px}' +
    '@media print{#site-sound-btn{display:none!important}}' +
    '@keyframes soundPulse{0%,100%{box-shadow:0 2px 8px rgba(0,0,0,.18)}50%{box-shadow:0 0 0 7px rgba(179,64,42,.35)}}' +
    '#site-sound-btn.sound-hint-pulse{animation:soundPulse 1.6s ease-in-out 6}' +
    '@media (max-width:640px){.topnav{padding-right:182px!important}}';

/* Cloudflare Web Analytics for play.msntyz.com — loaded once site-wide via this shared script; skips if a beacon script is already present. */
(function () {
  if (document.querySelector('script[src*="cloudflareinsights.com"]')) return;
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "0158b127d23749468a4fc087289a5829"}');
  document.head.appendChild(s);
})();
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'site-sound-btn';
  btn.type = 'button';
  btn.className = 'no-print';

  function isZh() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  }
  function renderBtn() {
    btn.textContent = (on ? '🔊 ' : '🔇 ') + (isZh() ? '音乐' : 'Music');
    btn.classList.toggle('sound-hint-pulse', neverChosen && !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', isZh()
      ? (on ? '关闭声音' : '打开声音')
      : (on ? 'Turn sound off' : 'Turn sound on'));
    btn.title = btn.getAttribute('aria-label');
  }

  function langAnchor() {
    var t = document.getElementById('lang-toggle');
    if (t) return t;
    /* root word-search pages: fixed 中文/EN pill built by js/i18n.js */
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].textContent === '中文' && btns[i].parentNode &&
          btns[i].parentNode.querySelectorAll('button').length === 2 &&
          getComputedStyle(btns[i].parentNode).position === 'fixed') {
        return btns[i].parentNode;
      }
    }
    return null;
  }

  function placeBtn() {
    var a = langAnchor();
    if (a) {
      var r = a.getBoundingClientRect();
      btn.style.top = Math.max(6, r.top) + 'px';
      btn.style.right = Math.max(6, window.innerWidth - r.left + 8) + 'px';
    } else {
      btn.style.top = '14px';
      btn.style.right = '14px';
    }
  }

  /* ---------- synthesized music ---------- */
  var ctx = null, master = null, timer = null, nextBar = 0, barIdx = 0, started = false;
  var DUCK = 0.018, FULL = 0.055;

  function ensureCtx() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
    } catch (e) { ctx = null; return false; }
    return true;
  }

  function tone(freq, t, dur, type, vol, glideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.08, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  /* original loops: chord pads + sparse plucked melody (generic),
     music-box arpeggio + soft bells (christmas) */
  var GENERIC = [
    { pad: [261.63, 329.63, 392.00, 493.88], mel: [523.25, 659.25, 783.99] },  /* Cmaj7 */
    { pad: [220.00, 261.63, 329.63, 392.00], mel: [440.00, 523.25, 659.25] },  /* Am7   */
    { pad: [174.61, 220.00, 261.63, 329.63], mel: [349.23, 440.00, 523.25] },  /* Fmaj7 */
    { pad: [196.00, 246.94, 293.66, 329.63], mel: [392.00, 493.88, 587.33] }   /* G6    */
  ];
  var XMAS = [
    { pad: [261.63, 329.63, 392.00], arp: [523.25, 659.25, 783.99, 659.25, 1046.50, 783.99] },
    { pad: [196.00, 246.94, 293.66], arp: [587.33, 783.99, 987.77, 783.99, 1174.66, 987.77] },
    { pad: [220.00, 261.63, 329.63], arp: [523.25, 659.25, 880.00, 659.25, 1046.50, 880.00] },
    { pad: [174.61, 220.00, 261.63], arp: [698.46, 880.00, 1046.50, 880.00, 1318.51, 1046.50] }
  ];
  var BAR = 4.8; /* seconds per chord */

  function scheduleBar(t, idx) {
    if (isChristmas()) {
      var c = XMAS[idx % XMAS.length];
      c.pad.forEach(function (f) { tone(f, t, BAR, 'triangle', 0.05); });
      c.arp.forEach(function (f, i) {
        var at = t + i * (BAR / c.arp.length);
        tone(f, at, 1.1, 'sine', 0.16);
        tone(f * 2, at, 0.5, 'sine', 0.045);          /* music-box shimmer */
        if (i % 3 === 0) tone(f * 3, at, 0.35, 'sine', 0.02); /* soft bell */
      });
    } else {
      var g = GENERIC[idx % GENERIC.length];
      g.pad.forEach(function (f) {
        tone(f, t, BAR + 0.4, 'triangle', 0.045);
        tone(f * 1.003, t, BAR + 0.4, 'sine', 0.02);
      });
      /* gentle plucks, deterministic pattern so it never gets busy */
      var steps = [0, 3, 5];
      steps.forEach(function (s, i) {
        var f = g.mel[(idx + i) % g.mel.length];
        tone(f, t + s * (BAR / 8), 1.6, 'sine', 0.10);
        tone(f * 2, t + s * (BAR / 8), 0.7, 'sine', 0.02);
      });
      tone(g.pad[0] / 2, t, BAR, 'sine', 0.06); /* warm root */
    }
  }

  function scheduler() {
    if (!ctx || !on) return;
    while (nextBar < ctx.currentTime + 1.2) {
      scheduleBar(Math.max(nextBar, ctx.currentTime + 0.05), barIdx);
      nextBar = Math.max(nextBar, ctx.currentTime + 0.05) + BAR;
      barIdx++;
    }
  }

  function startMusic(force) {
    if (!on || !ensureCtx()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (!started) {
      started = true;
      nextBar = ctx.currentTime + 0.1;
      barIdx = 0;
      timer = setInterval(scheduler, 300);
      scheduler();
    } else if (!timer) {
      nextBar = ctx.currentTime + 0.1;
      timer = setInterval(scheduler, 300);
      scheduler();
    } else if (!force) {
      return; /* already playing: don't undo speech ducking on every tap */
    }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(FULL, ctx.currentTime, 0.6);
  }

  function stopMusic() {
    if (timer) { clearInterval(timer); timer = null; }
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------- speech: read found words aloud in English ---------- */
  var COMPOUND = {
    CANDYCANE: 'candy cane', GINGERBREAD: 'ginger bread', HOTCOCOA: 'hot cocoa',
    SNOWFLAKE: 'snowflake', SNOWMAN: 'snowman', NORTHPOLE: 'north pole',
    SLEIGHRIDE: 'sleigh ride', CANDLELIGHT: 'candle light', STARLIGHT: 'star light',
    WONDERLAND: 'wonderland', MISTLETOE: 'mistletoe', NUTCRACKER: 'nutcracker',
    MINCEPIE: 'mince pie', PINECONE: 'pine cone', WISEMEN: 'wise men',
    EVERGREEN: 'evergreen', SHORTBREAD: 'shortbread', FRUITCAKE: 'fruit cake',
    POINSETTIA: 'poinsettia', FRANKINCENSE: 'frankincense', DECORATIONS: 'decorations'
  };
  function enVoice() {
    try {
      var vs = speechSynthesis.getVoices() || [];
      return vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] ||
             vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    } catch (e) { return null; }
  }
  function speak(word) {
    if (!on || !word || !('speechSynthesis' in window)) return;
    try {
      var text = COMPOUND[word] || word.toLowerCase();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      var v = enVoice();
      if (v) u.voice = v;
      if (ctx && master) { /* duck music while speaking */
        master.gain.setTargetAtTime(DUCK, ctx.currentTime, 0.1);
        var restore = function () {
          if (on && ctx && master) master.gain.setTargetAtTime(FULL, ctx.currentTime, 0.4);
        };
        u.onend = restore; u.onerror = restore;
      }
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* no English voice / blocked: stay silent, never break the game */ }
  }
  if ('speechSynthesis' in window) {
    try { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', function () {}); } catch (e) {}
  }

  /* ---------- wiring ---------- */
  function setOn(next, fromGesture) {
    on = !!next; neverChosen = false;
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off');
      localStorage.setItem('ws-muted', on ? '0' : '1'); /* keep word-search beeps in sync */
    } catch (e) {}
    renderBtn();
    if (on) { if (fromGesture) startMusic(true); }
    else stopMusic();
    document.dispatchEvent(new CustomEvent('sitesoundchange', { detail: { on: on } }));
  }

  btn.addEventListener('click', function () { setOn(!on, true); });

  function firstGesture() {
    if (on) startMusic();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, firstGesture, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!ctx || !master) return;
    if (document.hidden) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    else if (on && started) master.gain.setTargetAtTime(FULL, ctx.currentTime, 0.6);
  });

  function init() {
    document.body.appendChild(btn);
    renderBtn();
    placeBtn();
    /* language pill may appear/resize after us; keep hugging it */
    [100, 400, 1000].forEach(function (ms) { setTimeout(placeBtn, ms); });
    window.addEventListener('resize', placeBtn);
    document.dispatchEvent(new CustomEvent('sitesoundchange', { detail: { on: on } }));
    new MutationObserver(function () { renderBtn(); placeBtn(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.SiteSound = {
    speak: speak,
    isOn: function () { return on; },
    toggle: function () { setOn(!on, true); },
    setOn: setOn,
    setMood: function (m) { mood = m === 'christmas' ? 'christmas' : 'generic'; }
  };
})();
