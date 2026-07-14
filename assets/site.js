/* La Taverna d'en Reymond — shared behaviour: i18n, nav, reveal-on-scroll */
(function () {
  'use strict';

  /* ---------- language ---------- */
  var LANG_KEY = 'taverna-lang';

  function currentLang() {
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored === 'ca' || stored === 'es') return stored;
    } catch (e) { /* private mode */ }
    return 'ca';
  }

  function lookup(dict, path) {
    var parts = path.split('.');
    var node = dict;
    for (var i = 0; i < parts.length; i++) {
      if (node == null) return null;
      node = node[parts[i]];
    }
    return typeof node === 'string' ? node : null;
  }

  function applyLang(lang) {
    var dict = (window.I18N && window.I18N[lang]) || {};
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = lookup(dict, el.getAttribute('data-i18n'));
      if (val != null) el.innerHTML = val;
    });
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.textContent = lang === 'ca' ? 'ES' : 'CA';
    });
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }

  window.setLang = function (lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    applyLang(lang);
  };

  window.getLang = currentLang;

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyLang(currentLang());

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.setLang(currentLang() === 'ca' ? 'es' : 'ca');
      });
    });

    /* mobile nav */
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', function () {
        toggle.classList.toggle('open');
        links.classList.toggle('open');
      });
      links.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          toggle.classList.remove('open');
          links.classList.remove('open');
        });
      });
    }

    /* header shadow on scroll */
    var header = document.querySelector('.site-header');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('scrolled', window.scrollY > 12);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* reveal on scroll */
    var revealEls = document.querySelectorAll('.reveal, .reveal-pending');
    if ('IntersectionObserver' in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            entry.target.classList.remove('reveal-pending');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.16 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('visible');
        el.classList.remove('reveal-pending');
      });
    }
  });
})();
