/* Site conversion components for printable pages (marketing, 2026-12-17):
   1. Print footer with site URL + QR code (repeats on every printed page).
   2. Post-print conversion zone: revealed/highlighted after printing.
   3. Email subscribe slot with free 10-page starter-pack lead magnet.
   4. Bundle entry: Christmas Activity Pack + Math Quest Workbook.
   Bilingual: follows the page language toggle via 'langchange'. */
(function () {
  'use strict';
  var PACK_URL = 'https://payhip.com/b/F6XL5';   // Christmas pack $2.49 (50% off, was $4.99)
  var MATH_URL = 'https://payhip.com/b/Cjq9R';   // Math workbook $6.99
  var SITE = 'play.msntyz.com/printable';
  var inCalendar = /\/calendar\//.test(location.pathname);
  var QR_SRC = (inCalendar ? '../img/qr-printable.png' : 'img/qr-printable.png');

  var STR = {
    en: {
      foot: 'More free printables at <strong>' + SITE + '</strong> — scan the code to open',
      thanksH: 'Printed! Want the next sheet ready-made?',
      thanksP: 'Skip the generating: get full printable packs for home and classroom.',
      bundleH: '🎁 Get both packs',
      bundleP: '<strong>Nuonuo &amp; Ali Christmas Activity Pack</strong> (54 pages, ages 4–8) + <strong>Math Quest Workbook</strong> (600 problems, ages 5–10, full answer key).',
      bundlePack: 'Christmas Pack — $2.49 (50% off, was $4.99)',
      bundleMath: 'Math Workbook — $6.99',
      bundleNote: 'Two separate checkouts on Payhip, instant download.',
      subH: '📬 Free 10-page starter pack',
      subP: 'We are putting together a free 10-page printable starter pack. Join the list and we will email it to you first, plus one short email when new free sheets land. No spam, unsubscribe anytime.',
      subBtn: 'Email me the free pack',
      subDone: 'Thanks! Your email app should open — just hit send and you are on the list.',
      subPh: 'you@example.com'
    },
    zh: {
      foot: '更多免费打印页在 <strong>' + SITE + '</strong> —— 扫码打开',
      thanksH: '打印好了！想要现成的下一套？',
      thanksP: '不用自己生成：整套可打印活动包，家里和教室都能用。',
      bundleH: '🎁 两套一起拿',
      bundleP: '<strong>《糯糯和阿栗》圣诞亲子活动包</strong>（54 页，4–8 岁）+ <strong>数学练习册</strong>（600 题，5–10 岁，带全答案）。',
      bundlePack: '圣诞活动包 — $2.49 (50% off, was $4.99)',
      bundleMath: '数学练习册 — $6.99',
      bundleNote: 'Payhip 上两个链接分别下单，付款即下载。',
      subH: '📬 免费 10 页入门包',
      subP: '免费 10 页可打印入门包正在筹备。留下邮箱，上线第一时间发给你；以后有新免费打印页也会短邮件通知。不发垃圾邮件，随时退订。',
      subBtn: '把免费包发给我',
      subDone: '谢谢！邮箱应用应该已打开，点发送就订阅成功。',
      subPh: 'you@example.com'
    }
  };

  function lang() {
    try {
      if (window.pageLang) return window.pageLang();
      if ((localStorage.getItem('play-lang')||localStorage.getItem('printable-lang')) === 'zh') return 'zh';
    } catch (e) {}
    return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
  }
  function s(key) { return STR[lang()][key] || STR.en[key]; }

  var foot, zone, thanks, form, doneMsg;

  function render() {
    if (foot) foot.querySelector('.print-foot-text').innerHTML = s('foot');
    if (!zone) return;
    zone.querySelector('[data-cv="thanks-h"]').textContent = s('thanksH');
    zone.querySelector('[data-cv="thanks-p"]').textContent = s('thanksP');
    zone.querySelector('[data-cv="bundle-h"]').textContent = s('bundleH');
    zone.querySelector('[data-cv="bundle-p"]').innerHTML = s('bundleP');
    zone.querySelector('[data-cv="bundle-pack"]').textContent = s('bundlePack');
    zone.querySelector('[data-cv="bundle-math"]').textContent = s('bundleMath');
    zone.querySelector('[data-cv="bundle-note"]').textContent = s('bundleNote');
    zone.querySelector('[data-cv="sub-h"]').textContent = s('subH');
    zone.querySelector('[data-cv="sub-p"]').textContent = s('subP');
    zone.querySelector('[data-cv="sub-btn"]').textContent = s('subBtn');
    zone.querySelector('input[type=email]').placeholder = s('subPh');
    if (doneMsg && !doneMsg.hidden) doneMsg.textContent = s('subDone');
  }

  function init() {
    var main = document.querySelector('main');
    if (!main) return;

    // 1) Print footer (URL + QR), after the last print area.
    var areas = document.querySelectorAll('.print-area');
    if (areas.length) {
      foot = document.createElement('div');
      foot.className = 'print-foot';
      foot.innerHTML = '<img src="' + QR_SRC + '" alt="QR code: ' + SITE + '" width="56" height="56">' +
        '<span class="print-foot-text"></span>';
      var last = areas[areas.length - 1];
      last.parentNode.insertBefore(foot, last.nextSibling);
    }

    // 2-4) Conversion zone: post-print thanks + bundle + subscribe slot.
    zone = document.createElement('section');
    zone.className = 'convert-zone no-print';
    zone.id = 'convert-zone';
    zone.innerHTML =
      '<div class="convert-thanks" hidden>' +
        '<h2 data-cv="thanks-h"></h2><p data-cv="thanks-p"></p></div>' +
      '<div class="convert-grid">' +
        '<div class="convert-card convert-bundle">' +
          '<h2 data-cv="bundle-h"></h2><p data-cv="bundle-p"></p>' +
          '<p class="convert-actions">' +
            '<a class="btn" href="' + PACK_URL + '" rel="noopener" data-cv="bundle-pack"></a> ' +
            '<a class="btn secondary" href="' + MATH_URL + '" rel="noopener" data-cv="bundle-math"></a></p>' +
          '<p class="note" data-cv="bundle-note"></p></div>' +
        '<div class="convert-card convert-sub">' +
          '<h2 data-cv="sub-h"></h2><p data-cv="sub-p"></p>' +
          '<form class="convert-form">' +
            '<input type="email" required autocomplete="email">' +
            '<button class="btn" type="submit" data-cv="sub-btn"></button></form>' +
          '<p class="note convert-done" hidden></p></div>' +
      '</div>';
    var cards = main.querySelectorAll('.pack-card,.play-card');
    if (cards.length) {
      var anchor = cards[cards.length - 1];
      anchor.parentNode.insertBefore(zone, anchor.nextSibling);
    } else {
      main.appendChild(zone);
    }
    thanks = zone.querySelector('.convert-thanks');
    form = zone.querySelector('.convert-form');
    doneMsg = zone.querySelector('.convert-done');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = form.querySelector('input[type=email]').value;
      doneMsg.hidden = false;
      render();
      location.href = 'mailto:muse-gs32@muse.ai?subject=' +
        encodeURIComponent('Free 10-page printable starter pack') +
        '&body=' + encodeURIComponent(em);
    });

    // Reveal the post-print zone once printing finishes.
    window.addEventListener('afterprint', function () {
      thanks.hidden = false;
      zone.classList.add('convert-flash');
      setTimeout(function () {
        zone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
      setTimeout(function () { zone.classList.remove('convert-flash'); }, 4000);
    });

    render();
    document.addEventListener('langchange', render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
