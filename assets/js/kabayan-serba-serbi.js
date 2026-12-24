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
      note: "PPh, PPN, dan kondisi khusus belanja instansi.",
      color: "#0a66ff", tint: "#e6efff",
      icon: '<rect x="5" y="3" width="14" height="18" rx="2"></rect><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"></path>'
    },
    {
      label: "Converter XML Otomatis",
      href: "/converter-xml-coretax.html",
      note: "Ubah data Excel menjadi XML Coretax.",
      color: "#188038", tint: "#e8f6ef",
      icon: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"></path>'
    },
    {
      label: "Cek Lembaga Zakat/Sumbangan Keagamaan",
      href: "/badan-lembaga-per4pj2026.html",
      note: "Daftar badan atau lembaga sesuai PER-4/PJ/2026.",
      color: "#b26a00", tint: "#fdf3e2",
      icon: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"></path><path d="M9 12l2 2 4-4"></path>'
    },
    {
      label: "Cek NPPN",
      href: "/cek-norma-nppn.html",
      note: "Persentase norma penghitungan per KLU.",
      color: "#6a3fb5", tint: "#f1ebfb",
      icon: '<path d="M19 5L5 19"></path><circle cx="7" cy="7" r="2.5"></circle><circle cx="17" cy="17" r="2.5"></circle>'
    },
    {
      label: "Panduan Visual/Tutorial",
      href: "/panduan-visual.html",
      note: "Tata cara bergambar langkah demi langkah.",
      color: "#c2185b", tint: "#fde8ee",
      icon: '<rect x="3" y="4" width="18" height="13" rx="2"></rect><path d="M10 8.5v5l4-2.5z"></path><path d="M8 21h8"></path>'
    }
  ];

  var INDEX_URL = "/kalkulator.html";

  // Kartu sorotan di sisi kanan dropdown desktop. Ubah di sini bila ada
  // panduan atau alat baru yang ingin ditonjolkan.
  var FEATURED = {
    kicker: "Panduan terbaru",
    title: "Unduh Massal PDF Faktur",
    text: "14 langkah bergambar, dari login sampai file ZIP terunduh.",
    href: "/hotnews/2026/12/coretax-fitur-massal-efaktur-ebupot/#panduan-visual-unduh-massal-faktur",
    image: "/assets/unduh-massal-faktur/slide-06.webp"
  };

  function iconSvg(item, size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + item.icon + '</svg>';
  }

  var CSS = [
    ".kss-caret{display:inline-block;margin-left:.28em;font-size:.72em;line-height:1;transition:transform .18s ease;vertical-align:.08em}",
    "[data-serba-serbi][aria-expanded='true'] .kss-caret{transform:rotate(180deg)}",
    ".kss-panel{position:fixed;z-index:2147483000;width:min(740px,calc(100vw - 24px));box-sizing:border-box;padding:12px;display:flex;gap:12px;border-radius:26px;",
    "background:#fff;color:#141a2e;border:1px solid rgba(43,58,103,.1);box-shadow:0 30px 70px rgba(20,32,64,.16),0 4px 12px rgba(20,32,64,.06);",
    "opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .18s ease,transform .18s ease,visibility 0s linear .18s;font-family:inherit;text-align:left}",
    ".kss-panel.kss-open{opacity:1;visibility:visible;transform:none;transition:opacity .18s ease,transform .18s ease}",
    ".kss-list{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
    ".kss-head{padding:8px 12px 6px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#6b7488}",
    ".kss-panel a.kss-link{display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:16px;color:inherit;text-decoration:none;line-height:1.3}",
    ".kss-panel a.kss-link:hover,.kss-panel a.kss-link:focus-visible{background:#f3f6fc;outline:none}",
    ".kss-panel a.kss-link[aria-current='page']{background:#eaf0fb}",
    ".kss-ico{flex-shrink:0;width:42px;height:42px;border-radius:12px;display:grid;place-items:center}",
    ".kss-panel .kss-label{display:block;font-size:15px;font-weight:650;letter-spacing:-.01em}",
    ".kss-panel .kss-note{display:block;margin-top:2px;font-size:13px;font-weight:400;color:#6b7488}",
    ".kss-feat{width:232px;flex-shrink:0;box-sizing:border-box;padding:18px;display:flex;flex-direction:column;gap:10px;border-radius:18px;background:#2B3A67;color:#fff;text-decoration:none}",
    ".kss-feat:hover .kss-feat-cta{text-decoration:underline}",
    ".kss-feat-kicker{align-self:flex-start;padding:4px 10px;border-radius:999px;background:rgba(224,159,62,.22);color:#f6c27a;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}",
    ".kss-feat img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:#fff}",
    ".kss-feat-title{font-size:16.5px;font-weight:700;line-height:1.3}",
    ".kss-feat-text{font-size:13px;line-height:1.5;color:#c5cde3}",
    ".kss-all{margin-top:auto;font-size:14px;font-weight:700;color:#f6c27a!important;text-decoration:none}",
    ".kss-all:hover{text-decoration:underline}",
    "@media (max-width:820px){.kss-feat{display:none}}",
    "html[data-theme='dark'] .kss-panel{background:#161c2a;color:#f2f4f8;border-color:rgba(255,255,255,.09);box-shadow:0 30px 70px rgba(0,0,0,.55)}",
    "html[data-theme='dark'] .kss-panel .kss-note,html[data-theme='dark'] .kss-head{color:#9aa3b8}",
    "html[data-theme='dark'] .kss-panel a.kss-link:hover,html[data-theme='dark'] .kss-panel a.kss-link:focus-visible,html[data-theme='dark'] .kss-panel a.kss-link[aria-current='page']{background:rgba(255,255,255,.06)}",
    "html[data-theme='dark'] .kss-ico{filter:saturate(1.1) brightness(1.05)}",
    "html[data-theme='dark'] .kss-feat{background:#22305a}",
    /* Mobile: submenu selalu terlihat, menjorok di bawah Serba-Serbi */
    "nav .kss-sub{display:flex;flex-direction:column;gap:0;margin:-2px 0 6px 0;padding:0 0 0 14px;border-left:2px solid rgba(0,113,227,.35)}",
    "nav .kss-sub > a.kss-sub-link{display:block!important;padding:8px 10px!important;font-size:14px!important;font-weight:500!important;",
    "line-height:1.35!important;letter-spacing:0!important;min-height:0!important;border:0!important;background:none!important;opacity:.86;text-decoration:none}",
    "nav .kss-sub > a.kss-sub-link:hover,nav .kss-sub > a.kss-sub-link[aria-current='page']{opacity:1}",
    "nav .kss-sub > a.kss-sub-link[aria-current='page']{font-weight:700!important}",
    "nav .kss-sub > a.kss-sub-link{display:flex!important;align-items:center;gap:11px}",
    "nav .kss-sub .kss-ico{width:32px;height:32px;border-radius:9px}"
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
      var ico = document.createElement("span");
      ico.className = "kss-ico";
      ico.style.background = item.tint;
      ico.style.color = item.color;
      ico.innerHTML = iconSvg(item, 17);
      var txt = document.createElement("span");
      txt.textContent = item.label;
      a.appendChild(ico);
      a.appendChild(txt);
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

    var listBox = document.createElement("div");
    listBox.className = "kss-list";
    var head = document.createElement("div");
    head.className = "kss-head";
    head.textContent = "Serba-Serbi";
    listBox.appendChild(head);
    panel.appendChild(listBox);

    SUBMENU.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "kss-link";
      a.href = item.href;
      a.setAttribute("role", "menuitem");
      if (samePage(item.href)) a.setAttribute("aria-current", "page");
      var ico = document.createElement("span");
      ico.className = "kss-ico";
      ico.style.background = item.tint;
      ico.style.color = item.color;
      ico.innerHTML = iconSvg(item, 21);
      var body = document.createElement("span");
      var label = document.createElement("span");
      label.className = "kss-label";
      label.textContent = item.label;
      var note = document.createElement("span");
      note.className = "kss-note";
      note.textContent = item.note;
      body.appendChild(label);
      body.appendChild(note);
      a.appendChild(ico);
      a.appendChild(body);
      listBox.appendChild(a);
    });

    var feat = document.createElement("div");
    feat.className = "kss-feat";
    var fk = document.createElement("span");
    fk.className = "kss-feat-kicker";
    fk.textContent = FEATURED.kicker;
    var fl = document.createElement("a");
    fl.href = FEATURED.href;
    fl.setAttribute("role", "menuitem");
    fl.style.cssText = "display:flex;flex-direction:column;gap:10px;color:inherit;text-decoration:none";
    var fi = document.createElement("img");
    fi.src = FEATURED.image; fi.alt = ""; fi.loading = "lazy"; fi.width = 400; fi.height = 225;
    var ft = document.createElement("span");
    ft.className = "kss-feat-title";
    ft.textContent = FEATURED.title;
    var fx = document.createElement("span");
    fx.className = "kss-feat-text";
    fx.textContent = FEATURED.text;
    fl.appendChild(fi); fl.appendChild(ft); fl.appendChild(fx);
    var all = document.createElement("a");
    all.className = "kss-all";
    all.href = INDEX_URL;
    all.setAttribute("role", "menuitem");
    all.textContent = "Lihat semua Serba-Serbi \u2192";
    feat.appendChild(fk); feat.appendChild(fl); feat.appendChild(all);
    panel.appendChild(feat);
    document.body.appendChild(panel);

    var caret = document.createElement("span");
    caret.className = "kss-chev";
    caret.setAttribute("aria-hidden", "true");
    caret.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M6 9l6 6 6-6"></path></svg>';
    link.appendChild(caret);
    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", id);

    var closeTimer = null;
    var open = false;

    function place() {
      var r = link.getBoundingClientRect();
      var width = panel.offsetWidth || 740;
      // Rata kanan dengan kapsul header (seperti mockup), bila ada.
      var bar = link.closest(".kh-bar");
      var anchorRight = bar ? bar.getBoundingClientRect().right : r.right + 40;
      var left = Math.min(Math.max(12, anchorRight - width), window.innerWidth - width - 12);
      var top = r.bottom + 18;
      if (bar) {
        var br = bar.getBoundingClientRect();
        var compact = bar.closest(".kh-compact");
        var h = compact ? br.height - 10 : (parseFloat(getComputedStyle(bar).getPropertyValue("--kh-pill-h")) || 68);
        top = br.top + br.height / 2 + h / 2 + 14;
      }
      panel.style.left = left + "px";
      panel.style.top = top + "px";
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

  /* ---------- Tombol tema bulat di header ---------- */
  var THEME_KEY = "kabayan-theme";

  function applyTheme(next) {
    var root = document.documentElement;
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    root.dataset.theme = next;
    root.dataset.themeChoice = next;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#10151e" : "#ffffff";
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-option]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-option") === next));
    });
  }

  function buildThemeToggle() {
    var bar = document.querySelector(".kh-bar");
    if (!bar || bar.querySelector(".kh-theme")) return;
    // Hanya di halaman yang mendukung mode gelap, dan bila halaman belum
    // punya tombol tema sendiri.
    if (!document.documentElement.hasAttribute("data-theme")) return;
    if (document.querySelector('#themeToggle, .k5-theme-toggle, script[src*="kabayan-theme-v5"]')) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kh-theme";
    btn.innerHTML =
      '<svg class="kh-moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>' +
      '<svg class="kh-sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>';
    function label() {
      var dark = document.documentElement.dataset.theme === "dark";
      btn.setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
      btn.title = dark ? "Mode terang" : "Mode gelap";
    }
    btn.addEventListener("click", function () {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      label();
    });
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    label();
    bar.appendChild(btn);
  }

  /* ---------- Header pintar saat digulir ----------
   * Semua halaman: setelah digulir 40 px, kapsul menyusut (kelas kh-scrolled).
   * Halaman dengan atribut data-kh-autohide (artikel & Hot News): kapsul
   * bersembunyi saat menggulir ke bawah dan muncul lagi saat menggulir ke atas.
   */
  function smartHeader() {
    var header = document.querySelector("header.kh-header");
    if (!header) return;
    var autoHide = header.hasAttribute("data-kh-autohide");
    var lastY = window.scrollY || 0;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY || 0;
      header.classList.toggle("kh-scrolled", y > 40);
      if (autoHide) {
        if (y > lastY + 6 && y > 220 && !header.contains(document.activeElement)) {
          header.classList.add("kh-hidden");
        } else if (y < lastY - 6 || y < 140) {
          header.classList.remove("kh-hidden");
        }
      }
      if (Math.abs(y - lastY) > 6) lastY = y;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    // Tetap tampil saat dipakai dengan keyboard.
    header.addEventListener("focusin", function () { header.classList.remove("kh-hidden"); });
    update();
  }

  /* ---------- Dock gelap (Konsep E): ikon logo dan ikon menu ---------- */
  var DOCK_ICONS = {
    buku: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"></path><path d="M4 19V5"></path>',
    formulir: '<path d="M14 3H6v18h12V7z"></path><path d="M14 3v4h4M9 13h6M9 17h6"></path>',
    aplikasi: '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect>',
    artikel: '<path d="M4 4h16v16H4z"></path><path d="M8 8h8M8 12h8M8 16h5"></path>',
    serba: '<circle cx="12" cy="12" r="1.5"></circle><circle cx="5" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle>'
  };
  function decorateDock() {
    var brand = document.querySelector("header.kh-header .kh-brand");
    if (brand && !brand.querySelector(".kh-mark")) {
      if (!brand.getAttribute("aria-label")) brand.setAttribute("aria-label", "Kabayan — Beranda");
      var mark = document.createElement("span");
      mark.className = "kh-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML = '<svg width="26" height="22" viewBox="0 0 200 160" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="16" focusable="false"><path d="M12 74 L56 58 L100 16 L144 58 L188 74" stroke="#ffffff"></path><path d="M56 78 V144 H144 V78" stroke="#ffffff"></path><path d="M90 144 V112 H110 V144" stroke="#E09F3E"></path></svg>';
      brand.insertBefore(mark, brand.firstChild);
    }
    Array.prototype.forEach.call(document.querySelectorAll("header.kh-header .kh-menu > a"), function (a) {
      if (a.querySelector(".kh-ico") || a.classList.contains("kh-hot")) return;
      var href = (a.getAttribute("href") || "").toLowerCase();
      var key = a.hasAttribute("data-serba-serbi") ? "serba"
        : /buku/.test(href) ? "buku"
        : /formulir/.test(href) ? "formulir"
        : /aplikasi/.test(href) ? "aplikasi"
        : /artikel/.test(href) ? "artikel" : null;
      if (!key) return;
      var span = document.createElement("span");
      span.innerHTML = '<svg class="kh-ico" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + DOCK_ICONS[key] + "</svg>";
      a.insertBefore(span.firstChild, a.firstChild);
    });
  }

  function init() {
    decorateDock();
    smartHeader();
    buildThemeToggle();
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
