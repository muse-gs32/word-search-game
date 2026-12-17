// Shared Chinese/English toggle for printable pages.
// Page defines window.I18N = { en: {key: text}, zh: {key: text} } and
// marks elements with data-i18n="key" (text) or data-i18n-html="key".
// Sets <html lang> so nav-i18n.js keeps the top nav in sync, remembers
// the choice in localStorage, exposes window.t(key) for dynamic strings
// and fires a 'langchange' event so pages can re-render.
(function () {
  var KEY = 'play-lang';
  var dict = window.I18N || { en: {}, zh: {} };
  var lang = 'en';
  try { if ((localStorage.getItem(KEY)||localStorage.getItem('printable-lang')) === 'zh') lang = 'zh'; } catch (e) {}

  window.t = function (key) {
    return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || key;
  };
  window.pageLang = function () { return lang; };

  // Optional text-node dictionary: window.I18N_TEXT = { 'English': '中文' }
  var textNodes = null;
  function collectText() {
    textNodes = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /SCRIPT|STYLE/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('header.site')) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      textNodes.push({ node: n, orig: n.nodeValue, key: n.nodeValue.replace(/\s+/g, ' ').trim() });
    }
  }
  function applyText() {
    var map = window.I18N_TEXT || {};
    if (!textNodes) collectText();
    textNodes.forEach(function (item) {
      if (lang === 'zh' && map[item.key]) {
        var lead = item.orig.match(/^\s*/)[0], tail = item.orig.match(/\s*$/)[0];
        item.node.nodeValue = lead + map[item.key] + tail;
      } else {
        item.node.nodeValue = item.orig;
      }
    });
  }

  function apply() {
    applyText();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = window.t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = window.t(el.getAttribute('data-i18n-html'));
    });
    var btn = document.getElementById('lang-toggle');
    if (btn) btn.textContent = lang === 'zh' ? 'EN' : '中文';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function init() {
    var btn = document.getElementById('lang-toggle');
    if (!btn) {
      var h1 = document.querySelector('main h1');
      if (h1) {
        btn = document.createElement('button');
        btn.className = 'btn ghost lang-toggle no-print';
        btn.id = 'lang-toggle';
        btn.type = 'button';
        h1.parentNode.insertBefore(btn, h1);
      }
    }
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        lang = lang === 'zh' ? 'en' : 'zh';
        apply();
      });
    }
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
