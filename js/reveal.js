/* Nur Bangla Web — scroll reveal.
 *
 * Adds .in-view to .reveal elements when they scroll into view, so cards
 * and rows animate in as the user scrolls (like banglamotionpro.com).
 * Works for dynamically rendered content too: a MutationObserver watches
 * main.content for rows/cards inserted via innerHTML (timetable, surah /
 * book / hadith / dua lists, ayah blocks, detail views) and observes them
 * as soon as they appear. Elements already visible on load reveal at once.
 * Each element reveals once (unobserved after revealing).
 *
 * Exposed as window.NurReveal = { scan, reveal } for manual re-scans.
 */

(function () {
  'use strict';

  // Stagger delay is capped at 150ms in CSS (transition-delay), so keep the
  // finish timer in step with it (was 400ms when the cap was 300ms).
  var DELAY_CAP = 150;

  function delayOf(el) {
    var raw = el.style.getPropertyValue('--reveal-delay') || '';
    var ms = parseInt(raw, 10);
    if (isNaN(ms)) return 0;
    return Math.min(Math.max(ms, 0), DELAY_CAP);
  }

  // After the entrance finishes, drop the stagger delay (and restore the
  // element's snappy hover transitions) so later interactions never lag.
  function finishReveal(el) {
    el.classList.add('revealed');
    el.style.removeProperty('--reveal-delay');
  }

  function revealEl(el) {
    if (!el || el.classList.contains('in-view')) return;
    el.classList.add('in-view');
    var wait = delayOf(el) + 700; // transition (0.6s) + delay, plus margin
    setTimeout(function () { finishReveal(el); }, wait);
  }

  // No IntersectionObserver (very old browser): show everything at once.
  if (!('IntersectionObserver' in window)) {
    var all = document.querySelectorAll('.reveal');
    for (var a = 0; a < all.length; a++) {
      all[a].classList.add('in-view', 'revealed');
    }
    window.NurReveal = { scan: function () {}, reveal: revealEl };
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        io.unobserve(entry.target);
        revealEl(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  function observe(el) {
    if (!el || el.__nurRevealObserved) return;
    el.__nurRevealObserved = true;
    io.observe(el);
  }

  function scan(root) {
    var scope = root || document;
    var els = scope.querySelectorAll('.reveal:not(.in-view)');
    for (var i = 0; i < els.length; i++) observe(els[i]);
  }

  // Initial scan (static cards + anything already rendered).
  scan(document);

  // Watch for content rendered later (innerHTML re-renders on tab switches,
  // searches, reader/detail views). childList only — class changes from
  // revealing do not re-trigger this observer.
  var content = document.querySelector('main.content');
  if (content && ('MutationObserver' in window)) {
    var mo = new MutationObserver(function (mutations) {
      for (var m = 0; m < mutations.length; m++) {
        var nodes = mutations[m].addedNodes;
        for (var n = 0; n < nodes.length; n++) {
          var node = nodes[n];
          if (node.nodeType !== 1) continue; // elements only
          if (node.classList && node.classList.contains('reveal')) observe(node);
          if (node.querySelectorAll) scan(node);
        }
      }
    });
    mo.observe(content, { childList: true, subtree: true });
  }

  window.NurReveal = { scan: scan, reveal: revealEl };
})();
