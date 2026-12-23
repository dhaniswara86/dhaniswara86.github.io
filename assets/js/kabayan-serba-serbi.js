/*
 * Menu Serba-Serbi Kabayan
 * ------------------------------------------------------------------
 * Mengubah setiap tautan menu yang memiliki atribut
 * data-serba-serbi menjadi:
 *   - dropdown di navigasi desktop (muncul saat kursor diarahkan,
 *     saat tautan difokus dengan keyboard, atau saat diketuk pertama
 *     kali di perangkat sentuh);
 *   - daftar submenu bertingkat di navigasi mobile.
 *
 * Daftar submenu cukup diubah di SUBMENU di bawah ini; seluruh
 * halaman otomatis mengikuti.
 */
(function () {
  "use strict";

  var SUBMENU = [
    {
      label: "Kalkulator Instansi Pemerintah",
      href: "/pajak-instansi-satu-pintu.html",
      note: "PPh, PPN, dan kondisi khusus belanja instansi."
    },
    {
      label: "Converter XML Otomatis",
      href: "/converter-xml-coretax.html",
      note: "Ubah data Excel menjadi XML Coretax."
    },
    {
      label: "Cek Lembaga Zakat/Sumbangan Keagamaan",
      href: "/badan-lembaga-per4pj2026.html",
      note: "Daftar badan atau lembaga sesuai PER-4/PJ/2026."
    },
    {
      label: "Cek NPPN",
      href: "/cek-norma-nppn.html",
      note: "Persentase norma penghitungan per KLU."
    },
    {
      label: "Panduan Visual/Tutorial",
      href: "/panduan-visual.html",
      note: "Tata cara bergambar langkah demi langkah."
    }
  ];

  var INDEX_URL = "/kalkulator.html";

  var CSS = [
    ".kss-caret{display:inline-block;margin-left:.28em;font-size:.72em;line-height:1;transition:transform .18s ease;vertical-align:.08em}",
    "[data-serba-serbi][aria-expanded='true'] .kss-caret{transform:rotate(180deg)}",
    ".kss-panel{position:fixed;z-index:2147483000;min-width:300px;max-width:360px;padding:8px;border-radius:16px;",
    "background:#fff;color:#1d1d1f;border:1px solid rgba(0,0,0,.08);box-shadow:0 18px 48px rgba(15,23,42,.16),0 2px 6px rgba(15,23,42,.06);",
    "opacity:0;visibility:hidden;transform:translateY(-4px);transition:opacity .16s ease,transform .16s ease,visibility 0s linear .16s;",
    "font-family:inherit;text-align:left}",
    ".kss-panel.kss-open{opacity:1;visibility:visible;transform:none;transition:opacity .16s ease,transform .16s ease}",
    ".kss-panel a.kss-link{display:block;padding:10px 12px;border-radius:10px;color:inherit;text-decoration:none;line-height:1.3}",
    ".kss-panel a.kss-link:hover,.kss-panel a.kss-link:focus-visible{background:rgba(0,113,227,.08);outline:none}",
    ".kss-panel a.kss-link[aria-current='page']{background:rgba(0,113,227,.1)}",
    ".kss-panel .kss-label{display:block;font-size:14px;font-weight:600;letter-spacing:-.01em}",
    ".kss-panel .kss-note{display:block;margin-top:2px;font-size:12px;font-weight:400;color:#6e6e73}",
    ".kss-panel .kss-all{display:block;margin-top:4px;padding:10px 12px 6px;border-top:1px solid rgba(0,0,0,.08);",
    "font-size:13px;font-weight:600;color:#0066cc;text-decoration:none}",
    ".kss-panel .kss-all:hover{text-decoration:underline}",
    "html[data-theme='dark'] .kss-panel{background:#1c1c1e;color:#f5f5f7;border-color:rgba(255,255,255,.1);box-shadow:0 18px 48px rgba(0,0,0,.5)}",
    "html[data-theme='dark'] .kss-panel .kss-note{color:#a1a1a6}",
    "html[data-theme='dark'] .kss-panel a.kss-link:hover,html[data-theme='dark'] .kss-panel a.kss-link:focus-visible{background:rgba(41,151,255,.16)}",
    "html[data-theme='dark'] .kss-panel .kss-all{color:#2997ff;border-top-color:rgba(255,255,255,.1)}",
    /* Mobile: submenu selalu terlihat, menjorok di bawah Serba-Serbi */
    "nav .kss-sub{display:flex;flex-direction:column;gap:0;margin:-2px 0 6px 0;padding:0 0 0 14px;border-left:2px solid rgba(0,113,227,.35)}",
    "nav .kss-sub > a.kss-sub-link{display:block!important;padding:8px 10px!important;font-size:14px!important;font-weight:500!important;",
    "line-height:1.35!important;letter-spacing:0!important;min-height:0!important;border:0!important;background:none!important;opacity:.86;text-decoration:none}",
    "nav .kss-sub > a.kss-sub-link:hover,nav .kss-sub > a.kss-sub-link[aria-current='page']{opacity:1}",
    "nav .kss-sub > a.kss-sub-link[aria-current='page']{font-weight:700!important}"
  ].join("");

  function injectStyle() {
    if (document.getElementById("kss-style")) return;
    var style = document.createElement("style");
    style.id = "kss-style";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function samePage(href) {
    try {
      var target = new URL(href, location.origin).pathname.replace(/\/index\.html$/, "/");
      var here = location.pathname.replace(/\/index\.html$/, "/");
      return target === here;
    } catch (e) {
      return false;
    }
  }

  function isMobileNav(link) {
    var nav = link.closest("nav, .mobile-menu, .mobile-nav");
    if (!nav) return false;
    var hint = (nav.className || "") + " " + (nav.id || "") + " " + (nav.getAttribute("aria-label") || "");
    return /mobile|seluler/i.test(hint);
  }

  function buildMobile(link) {
    if (link.nextElementSibling && link.nextElementSibling.classList.contains("kss-sub")) return;
    var wrap = document.createElement("div");
    wrap.className = "kss-sub";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "Submenu Serba-Serbi");
    SUBMENU.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "kss-sub-link";
      a.href = item.href;
      a.textContent = item.label;
      if (samePage(item.href)) a.setAttribute("aria-current", "page");
      wrap.appendChild(a);
    });
    link.insertAdjacentElement("afterend", wrap);
  }

  var panelCount = 0;

  function buildDesktop(link) {
    if (link.getAttribute("data-kss-ready")) return;
    link.setAttribute("data-kss-ready", "1");

    var id = "kssPanel" + (++panelCount);
    var panel = document.createElement("div");
    panel.className = "kss-panel";
    panel.id = id;
    panel.setAttribute("role", "menu");
    panel.setAttribute("aria-label", "Serba-Serbi");

    SUBMENU.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "kss-link";
      a.href = item.href;
      a.setAttribute("role", "menuitem");
      if (samePage(item.href)) a.setAttribute("aria-current", "page");
      var label = document.createElement("span");
      label.className = "kss-label";
      label.textContent = item.label;
      var note = document.createElement("span");
      note.className = "kss-note";
      note.textContent = item.note;
      a.appendChild(label);
      a.appendChild(note);
      panel.appendChild(a);
    });

    var all = document.createElement("a");
    all.className = "kss-all";
    all.href = INDEX_URL;
    all.textContent = "Lihat semua Serba-Serbi \u203A";
    panel.appendChild(all);
    document.body.appendChild(panel);

    var caret = document.createElement("span");
    caret.className = "kss-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "\u25BE";
    link.appendChild(caret);
    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", id);

    var closeTimer = null;
    var open = false;

    function place() {
      var r = link.getBoundingClientRect();
      var width = panel.offsetWidth || 320;
      var left = Math.min(Math.max(8, r.left + r.width / 2 - width / 2), window.innerWidth - width - 8);
      panel.style.left = left + "px";
      panel.style.top = (r.bottom + 10) + "px";
    }

    function show() {
      clearTimeout(closeTimer);
      if (open) return;
      open = true;
      place();
      panel.classList.add("kss-open");
      link.setAttribute("aria-expanded", "true");
    }

    function hide() {
      clearTimeout(closeTimer);
      open = false;
      panel.classList.remove("kss-open");
      link.setAttribute("aria-expanded", "false");
    }

    function hideSoon() {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(hide, 180);
    }

    link.addEventListener("mouseenter", show);
    link.addEventListener("mouseleave", hideSoon);
    panel.addEventListener("mouseenter", show);
    panel.addEventListener("mouseleave", hideSoon);

    // Perangkat sentuh: ketukan pertama membuka menu, ketukan kedua
    // membuka halaman Serba-Serbi.
    var lastPointer = "mouse";
    link.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType || "mouse"; });
    link.addEventListener("click", function (e) {
      if (lastPointer !== "mouse" && !open) {
        e.preventDefault();
        show();
      }
    });

    link.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || ((e.key === " " || e.key === "Spacebar") && !open)) {
        e.preventDefault();
        show();
        var first = panel.querySelector("a");
        if (first) first.focus();
      } else if (e.key === "Escape") {
        hide();
      }
    });

    panel.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(panel.querySelectorAll("a"));
      var i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (i <= 0) link.focus(); else items[i - 1].focus(); }
      else if (e.key === "Escape") { e.preventDefault(); hide(); link.focus(); }
    });

    panel.addEventListener("focusout", function (e) {
      if (!panel.contains(e.relatedTarget) && e.relatedTarget !== link) hideSoon();
    });
    link.addEventListener("blur", function (e) {
      if (!panel.contains(e.relatedTarget)) hideSoon();
    });

    document.addEventListener("click", function (e) {
      if (open && !panel.contains(e.target) && !link.contains(e.target)) hide();
    });
    window.addEventListener("scroll", function () { if (open) hide(); }, { passive: true });
    window.addEventListener("resize", function () { if (open) place(); });
  }

  function init() {
    var links = document.querySelectorAll("a[data-serba-serbi]");
    if (!links.length) return;
    injectStyle();
    Array.prototype.forEach.call(links, function (link) {
      if (isMobileNav(link)) buildMobile(link);
      else buildDesktop(link);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
