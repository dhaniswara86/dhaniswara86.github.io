/* Kabayan: maskot berkedip + gerakan khas tiap menu.

   Berkedip: gambar maskot ditukar sesaat ke versi "-terpejam" (ukuran dan
   posisi sama persis), lalu kembali. Berlaku untuk .hero-mascot dan
   .closing-mascot yang gambarnya punya versi terpejam.

   Gerakan: hanya .hero-mascot. Dijalankan lewat properti rotate/translate/scale
   sehingga tidak bentrok dengan animasi transform yang sudah ada di tiap halaman.

   Semua berhenti saat maskot tidak terlihat, tab disembunyikan, atau
   pengunjung memilih "kurangi gerakan". */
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

  const closedOf = src => src.replace(reOpen, (m, n, w) => "kabayan-" + n + "-terpejam" + (w || "") + ".webp");
  /* Saat kembali membuka mata, ikuti tema yang berlaku sekarang. */
  const openOf = img => {
    const light = img.getAttribute("data-src-light"), dark = img.getAttribute("data-src-dark");
    if (light || dark) return isDark() ? (dark || light) : (light || dark);
    return img.getAttribute("src").replace(reClosed, (m, n) => "kabayan-" + n + (isDark() ? "WHITE" : "") + ".webp");
  };

  const ready = new Map();   /* src terpejam -> sudah dimuat */
  const preload = src => {
    if (ready.has(src)) return;
    ready.set(src, false);
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ready.set(src, true));
    im.src = src;
  };

  const state = new Map();
  const visible = img => state.get(img).inView && !document.hidden;

  const shut = (img, ms) => new Promise(res => {
    const open = img.getAttribute("src");
    if (reClosed.test(open)) return res();
    const closed = closedOf(open);
    preload(closed);
    if (!ready.get(closed)) return res();
    img.setAttribute("src", closed);
    setTimeout(() => { img.setAttribute("src", openOf(img)); res(); }, ms);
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
    ? new IntersectionObserver(list => list.forEach(e => { const st = state.get(e.target); if (st) st.inView = e.isIntersecting; }), { threshold: .2 })
    : null;

  mascots.forEach(img => {
    state.set(img, { inView: !io });
    if (io) io.observe(img);
    preload(closedOf(img.getAttribute("src")));
    blinkLoop(img);

    if (!img.classList.contains("hero-mascot")) return;
    const m = (img.getAttribute("src") || "").match(reOpen);
    const g = m && GERAK[m[1]];
    if (!g) return;           /* Beranda: tetap memakai anggukan yang sudah ada. */
    img.style.transformOrigin = "50% 100%";
    setTimeout(() => moveLoop(img, g), 1800);
  });

  /* Ganti tema: siapkan versi terpejam yang baru. */
  new MutationObserver(() => mascots.forEach(img => {
    const src = img.getAttribute("src");
    if (reClosed.test(src)) img.setAttribute("src", openOf(img));
    preload(closedOf(img.getAttribute("src")));
  })).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
