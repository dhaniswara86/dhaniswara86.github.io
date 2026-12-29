/* Statistik Kabayan (GoatCounter)
 * ------------------------------------------------------------------
 * Satu skrip untuk semua halaman:
 * - mencatat kunjungan halaman ke dhaniswara86.goatcounter.com
 *   (hanya path, tanpa query string/hash, tanpa cookie);
 * - mencatat aktivitas penting sebagai "event":
 *     unduh/<nama-file>        klik tautan PDF/Excel/Word/ZIP
 *     bagikan/<saluran>        WhatsApp, Telegram, salin tautan, bagikan lainnya
 *     keluar/<domain>          klik ke situs lain (misalnya Coretax, DJP)
 *     alat/<nama>/<aksi>       pemakaian alat (dipanggil lewat window.kabayanTrack)
 * GoatCounter tidak menghitung kunjungan dari localhost.
 */
(function () {
  "use strict";
  if (window.__kabayanStats) return;
  window.__kabayanStats = true;

  var ENDPOINT = "https://dhaniswara86.goatcounter.com/count";
  var cleanPath = (location.pathname || "/").replace(/\/index\.html$/, "/");

  window.goatcounter = window.goatcounter || {};
  window.goatcounter.path = function () { return cleanPath; };

  if (!document.querySelector("script[data-goatcounter]")) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", ENDPOINT);
    (document.head || document.documentElement).appendChild(s);
  }

  /* Antrean event sampai count.js siap. */
  var queue = [];
  var sent = {};
  var timer = null;
  function flush() {
    var gc = window.goatcounter;
    if (!gc || typeof gc.count !== "function") return false;
    while (queue.length) {
      try { gc.count(queue.shift()); } catch (e) {}
    }
    return true;
  }
  function schedule() {
    if (timer) return;
    var tries = 0;
    timer = setInterval(function () {
      if (flush() || ++tries > 40) { clearInterval(timer); timer = null; }
    }, 500);
  }
  function slug(v) {
    return String(v || "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "lainnya";
  }

  /**
   * Catat satu event.
   * @param {string} name   misalnya "alat/hitung-spt/hasil"
   * @param {object} [opt]  { once: true } = sekali per muat halaman; { title: "..." }
   */
  window.kabayanTrack = function (name, opt) {
    opt = opt || {};
    if (!name) return;
    if (opt.once) {
      if (sent[name]) return;
      sent[name] = true;
    }
    queue.push({ path: name, title: opt.title || (document.title + " — " + cleanPath), event: true });
    if (!flush()) schedule();
  };

  /* "X kali dibaca" pada elemen [data-kb-views] (artikel & Hot News).
   * Memakai penghitung publik GoatCounter; tampil bila sudah ≥ MIN_VIEWS. */
  var MIN_VIEWS = 10;
  function showViews() {
    var boxes = document.querySelectorAll("[data-kb-views]");
    if (!boxes.length || !window.fetch || /^(localhost|127\.)/.test(location.hostname)) return;
    fetch(ENDPOINT.replace(/\/count$/, "") + "/counter/" + encodeURIComponent(cleanPath) + ".json", { credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var n = d ? parseInt(String(d.count || "").replace(/[^\d]/g, ""), 10) : 0;
        if (!n || n < MIN_VIEWS) return;
        var text = new Intl.NumberFormat("id-ID").format(n) + " kali dibaca";
        Array.prototype.forEach.call(boxes, function (b) {
          var t = b.querySelector("[data-kb-views-n]") || b;
          t.textContent = text;
          b.hidden = false;
        });
      })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showViews); else showViews();

  var DOWNLOAD = /\.(pdf|xlsx?|docx?|pptx?|zip|rar|csv)(?:$|[?#])/i;
  var SHARE = [
    [/(^|\.)wa\.me$|api\.whatsapp\.com$|web\.whatsapp\.com$/i, "whatsapp"],
    [/^t\.me$|telegram\.me$/i, "telegram"],
    [/facebook\.com$/i, "facebook", /sharer/],
    [/(^|\.)x\.com$|twitter\.com$/i, "x", /intent|share/],
    [/linkedin\.com$/i, "linkedin", /share/]
  ];

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a[href], button, [data-track]") : null;
    if (!el) return;

    var custom = el.getAttribute("data-track");
    if (custom) { window.kabayanTrack(custom); return; }

    if (el.matches("#copyLinkButton, [data-copy]")) { window.kabayanTrack("bagikan/salin-tautan"); return; }
    if (el.matches("#nativeShareButton")) { window.kabayanTrack("bagikan/lainnya"); return; }
    if (el.tagName !== "A") return;

    var url;
    try { url = new URL(el.getAttribute("href"), location.href); } catch (err) { return; }
    if (!/^https?:$/.test(url.protocol)) return;

    for (var i = 0; i < SHARE.length; i++) {
      var r = SHARE[i];
      if (r[0].test(url.hostname) && (!r[2] || r[2].test(url.pathname + url.search))) {
        window.kabayanTrack("bagikan/" + r[1]);
        return;
      }
    }
    if (el.hasAttribute("download") || DOWNLOAD.test(url.pathname)) {
      var file = decodeURIComponent(url.pathname.split("/").pop() || "");
      window.kabayanTrack("unduh/" + slug(file));
      return;
    }
    if (url.hostname && url.hostname !== location.hostname && !/(^|\.)dhaniswara86\.id$/i.test(url.hostname)) {
      window.kabayanTrack("keluar/" + url.hostname.replace(/^www\./, ""));
    }
  }, true);
})();
