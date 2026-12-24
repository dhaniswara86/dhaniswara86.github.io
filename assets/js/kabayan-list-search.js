/*
 * Pencarian daftar yang menempel — Kabayan
 * ------------------------------------------------------------------
 * 1. Menambahkan kelas .is-stuck pada setiap [data-kls-sticky] saat
 *    elemen itu sedang menempel di bawah header.
 * 2. KabayanListSearch.keepInView(bar, list): setelah daftar disaring
 *    dan menyusut, gulir ke awal daftar agar hasil tetap terlihat.
 */
(function () {
  "use strict";

  function stickyTop(el) {
    return parseFloat(getComputedStyle(el).top) || 74;
  }

  function watchStuck(el) {
    var sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "height:1px;margin-bottom:-1px;pointer-events:none";
    el.parentNode.insertBefore(sentinel, el);
    el._klsSentinel = sentinel;
    var ticking = false;
    function check() {
      ticking = false;
      el.classList.toggle("is-stuck", sentinel.getBoundingClientRect().top < stickyTop(el) - 1);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
    }, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    check();
  }

  function keepInView(bar, list) {
    if (!bar) return;
    // Posisi alami bilah (sebelum menempel) dibaca dari penandanya.
    var anchor = bar._klsSentinel;
    var top;
    if (anchor) {
      top = anchor.getBoundingClientRect().top + window.scrollY - stickyTop(bar);
    } else if (list) {
      top = list.getBoundingClientRect().top + window.scrollY - stickyTop(bar) - bar.offsetHeight - 16;
    } else {
      return;
    }
    // "instant": html{scroll-behavior:smooth} membuat gulir beranimasi, dan
    // animasi itu bisa terputus ketika halaman menyusut saat hasil disaring.
    function jump() {
      var t = anchor ? anchor.getBoundingClientRect().top + window.scrollY - stickyTop(bar) : top;
      if (window.scrollY > t + 1) window.scrollTo({ top: Math.max(0, t), behavior: "instant" });
    }
    if (window.scrollY > top) {
      jump();
      window.requestAnimationFrame(jump);
    }
  }

  window.KabayanListSearch = { keepInView: keepInView };

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-kls-sticky]"), watchStuck);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
