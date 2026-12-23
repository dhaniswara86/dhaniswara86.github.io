/* Kabayan: ganti maskot ke versi WHITE saat mode gelap aktif.
   Berlaku untuk kabayan-{buku,kalkulator,pengetahuan,berita,aplikasi,formulir,serbaserbi}.webp

   Untuk menentukan gambar per tema secara eksplisit, beri atribut
   data-src-light dan data-src-dark pada <img>. Gambar seperti ini
   tidak ikut aturan otomatis WHITE di atas. */
(() => {
  const root = document.documentElement;
  const re = /kabayan-(buku|kalkulator|pengetahuan|berita|aplikasi|formulir|serbaserbi)(WHITE)?\.webp/;
  const isDark = () => root.dataset.theme === "dark";
  const fix = img => {
    const light = img.getAttribute("data-src-light");
    const dark = img.getAttribute("data-src-dark");
    if (light || dark) {
      const want = isDark() ? (dark || light) : (light || dark);
      if (img.getAttribute("src") !== want) img.setAttribute("src", want);
      return;
    }
    const src = img.getAttribute("src");
    if (!src) return;
    const m = src.match(re);
    if (!m) return;
    const want = src.replace(re, "kabayan-" + m[1] + (isDark() ? "WHITE" : "") + ".webp");
    if (want !== src) img.setAttribute("src", want);
  };
  const all = () => document.querySelectorAll("img").forEach(fix);

  /* Ganti segera saat gambar masuk ke halaman agar tidak sempat tampil versi terang. */
  const early = new MutationObserver(list => {
    for (const r of list) r.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.tagName === "IMG") fix(n);
      else if (n.querySelectorAll) n.querySelectorAll("img").forEach(fix);
    });
  });
  early.observe(root, { childList: true, subtree: true });

  /* Ikuti perubahan tema (tombol Terang/Gelap atau tema perangkat). */
  new MutationObserver(all).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { all(); setTimeout(() => early.disconnect(), 0); });
  } else { all(); early.disconnect(); }
})();
