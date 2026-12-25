/* Kabayan: maskot berkedip + gerakan khas tiap menu.

   Berkedip: gambar maskot ditukar sesaat ke versi "-terpejam" (ukuran dan
   posisi sama persis), lalu kembali. Berlaku untuk .hero-mascot dan
   .closing-mascot yang gambarnya punya versi terpejam.

   Gerakan: hanya .hero-mascot. Dijalankan lewat properti rotate/translate/scale
   sehingga tidak bentrok dengan animasi transform yang sudah ada di tiap halaman.

   Semua berhenti saat maskot tidak terlihat, tab disembunyikan, atau
   pengunjung memilih "kurangi gerakan". Gambar terpejam dimuat setelah
   halaman selesai, hanya untuk maskot yang terlihat, dalam resolusi yang
   sama dengan yang tampil (srcset), dan dilewati dalam mode hemat data. */
(() => {
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const root = document.documentElement;
  const NAMES = "pengetahuan-minimal|artikel|buku|formulir|aplikasi|pengetahuan|berita|serbaserbi";
  const reOpen = new RegExp("kabayan-(" + NAMES + ")(WHITE)?\\.webp");
  const reClosed = new RegExp("kabayan-(" + NAMES + ")-terpejam(WHITE)?\\.webp");
  const isDark = () => root.dataset.theme === "dark";
  const rand = (a, b) => a + Math.random() * (b - a);

  /* Gerakan per menu: [keyframes, durasi ms, jeda min, jeda maks]. */
  const ease = "cubic-bezier(.45,.05,.35,1)";
  const GERAK = {
    buku:       [[{ rotate: "0deg" }, { rotate: "-2.2deg" }, { rotate: "1.8deg" }, { rotate: "-1deg" }, { rotate: "0deg" }], 2600, 3500, 6000],
    formulir:   [[{ rotate: "0deg" }, { rotate: "-3.2deg", offset: .3 }, { rotate: "-3.2deg", offset: .7 }, { rotate: "0deg" }], 2000, 4500, 7000],
    aplikasi:   [[{ translate: "0 0" }, { translate: "0 -16px", offset: .22 }, { translate: "0 0", offset: .42 }, { translate: "0 -8px", offset: .6 }, { translate: "0 0", offset: .78 }, { translate: "0 0" }], 1300, 4500, 7000],
    artikel:    [[{ rotate: "0deg", translate: "0 0" }, { rotate: "2.6deg", translate: "8px 0", offset: .35 }, { rotate: "2.6deg", translate: "8px 0", offset: .7 }, { rotate: "0deg", translate: "0 0" }], 2200, 4500, 7000],
    pengetahuan:[[{ rotate: "0deg", translate: "0 0" }, { rotate: "2.6deg", translate: "8px 0", offset: .35 }, { rotate: "2.6deg", translate: "8px 0", offset: .7 }, { rotate: "0deg", translate: "0 0" }], 2200, 4500, 7000],
    berita:     [[{ scale: "1 1", translate: "0 0" }, { scale: "1.03 .96", translate: "0 0", offset: .15 }, { scale: ".98 1.03", translate: "0 -12px", offset: .38 }, { scale: "1 1", translate: "0 0", offset: .6 }, { scale: "1.015 .985", translate: "0 0", offset: .72 }, { scale: "1 1", translate: "0 0" }], 1200, 4000, 6500],
    serbaserbi: [[{ translate: "0 0" }, { translate: "-9px 0", offset: .25 }, { translate: "9px 0", offset: .65 }, { translate: "0 0" }], 2200, 4000, 6500]
  };

  const mascots = [...document.querySelectorAll("img.hero-mascot, img.closing-mascot")]
    .filter(img => reOpen.test(img.getAttribute("src") || "") || reClosed.test(img.getAttribute("src") || ""));
  if (!mascots.length) return;

  const reOpenG = new RegExp(reOpen.source, "g"), reClosedG = new RegExp(reClosed.source, "g");
  const closedOf = v => v.replace(reOpenG, (m, n, w) => "kabayan-" + n + "-terpejam" + (w || "") + ".webp");
  const openOfStr = v => v.replace(reClosedG, (m, n) => "kabayan-" + n + (isDark() ? "WHITE" : "") + ".webp");
  /* Saat kembali membuka mata, ikuti tema yang berlaku sekarang. */
  const openAttrs = img => {
    const light = img.getAttribute("data-src-light"), dark = img.getAttribute("data-src-dark");
    const sl = img.getAttribute("data-srcset-light"), sd = img.getAttribute("data-srcset-dark");
    const srcset = img.getAttribute("srcset");
    return {
      src: (light || dark) ? (isDark() ? (dark || light) : (light || dark)) : openOfStr(img.getAttribute("src")),
      srcset: (sl || sd) ? (isDark() ? (sd || sl) : (sl || sd)) : (srcset ? openOfStr(srcset) : null)
    };
  };
  const apply = (img, a) => {
    if (a.srcset && img.getAttribute("srcset") !== a.srcset) img.setAttribute("srcset", a.srcset);
    if (img.getAttribute("src") !== a.src) img.setAttribute("src", a.src);
  };

  /* Versi terpejam baru dimuat setelah halaman selesai, supaya tidak berebut
     jaringan dengan isi halaman. Dilewati bila pengunjung memakai mode hemat data. */
  const conn = navigator.connection || {};
  if (conn.saveData) return;
  let allowLoad = document.readyState === "complete";
  const ready = new Map();   /* url terpejam -> sudah dimuat */
  const preload = url => {
    if (!allowLoad || !url || ready.has(url)) return;
    ready.set(url, false);
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ready.set(url, true));
    im.src = url;
  };
  /* Muat versi terpejam dengan resolusi yang sama dengan yang sedang tampil. */
  const want = img => closedOf(img.currentSrc || img.src || "");
  const prep = img => { if (!reClosed.test(img.currentSrc || "")) preload(want(img)); };

  const state = new Map();
  const visible = img => state.get(img).inView && !document.hidden;

  const shut = (img, ms) => new Promise(res => {
    if (reClosed.test(img.getAttribute("src") || "")) return res();
    const cur = want(img);
    prep(img);
    if (!ready.get(cur)) return res();
    const open = openAttrs(img);
    apply(img, { src: closedOf(open.src), srcset: open.srcset ? closedOf(open.srcset) : null });
    setTimeout(() => { apply(img, openAttrs(img)); res(); }, ms);
  });

  const blinkLoop = img => {
    const st = state.get(img);
    clearTimeout(st.blinkT);
    st.blinkT = setTimeout(async () => {
      if (visible(img)) {
        await shut(img, 120);
        if (Math.random() < .2) { await new Promise(r => setTimeout(r, 140)); await shut(img, 110); }
      }
      blinkLoop(img);
    }, rand(2800, 5600));
  };

  const moveLoop = (img, g) => {
    const st = state.get(img);
    clearTimeout(st.moveT);
    st.moveT = setTimeout(() => {
      const paused = img.closest(".is-paused");
      if (visible(img) && !paused && img.animate) {
        img.animate(g[0], { duration: g[1], easing: ease });
      }
      moveLoop(img, g);
    }, rand(g[2], g[3]));
  };

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(list => list.forEach(e => { const st = state.get(e.target); if (st) { st.inView = e.isIntersecting; if (e.isIntersecting) prep(e.target); } }), { threshold: .2 })
    : null;

  mascots.forEach(img => {
    state.set(img, { inView: !io });
    if (io) io.observe(img);
    blinkLoop(img);

    if (!img.classList.contains("hero-mascot")) return;
    const m = (img.getAttribute("src") || "").match(reOpen);
    const g = m && GERAK[m[1]];
    if (!g) return;           /* Beranda: tetap memakai anggukan yang sudah ada. */
    img.style.transformOrigin = "50% 100%";
    setTimeout(() => moveLoop(img, g), 1800);
  });

  const prepAll = () => mascots.forEach(img => { if (state.get(img).inView) prep(img); });
  const start = () => {
    allowLoad = true;
    (window.requestIdleCallback || (f => setTimeout(f, 600)))(prepAll);
    if (io) mascots.forEach(img => { io.unobserve(img); io.observe(img); });
  };
  if (allowLoad) start(); else window.addEventListener("load", () => setTimeout(start, 400), { once: true });

  /* Ganti tema: kembalikan mata terbuka dan siapkan versi terpejam yang baru. */
  new MutationObserver(() => mascots.forEach(img => {
    if (reClosed.test(img.getAttribute("src") || "")) apply(img, openAttrs(img));
    setTimeout(() => prep(img), 300);
  })).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
