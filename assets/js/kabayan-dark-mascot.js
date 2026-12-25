/* Kabayan: ganti maskot ke versi WHITE saat mode gelap aktif.
   Berlaku untuk kabayan-{buku,kalkulator,pengetahuan,berita,aplikasi,formulir,serbaserbi}.webp

   Untuk menentukan gambar per tema secara eksplisit, beri atribut
   data-src-light dan data-src-dark (serta data-srcset-light/-dark bila
   memakai srcset) pada <img>. Gambar seperti ini tidak ikut aturan
   otomatis WHITE di atas. */
(() => {
  const root = document.documentElement;
  const re = /kabayan-(buku|kalkulator|pengetahuan|berita|aplikasi|formulir|serbaserbi)(WHITE)?\.webp/g;
  const isDark = () => root.dataset.theme === "dark";
  const set = (img, attr, want) => { if (want && img.getAttribute(attr) !== want) img.setAttribute(attr, want); };
  const fix = img => {
    const light = img.getAttribute("data-src-light");
    const dark = img.getAttribute("data-src-dark");
    if (light || dark) {
      const sl = img.getAttribute("data-srcset-light"), sd = img.getAttribute("data-srcset-dark");
      /* srcset lebih dulu agar browser tidak sempat memuat versi lain. */
      if (sl || sd) set(img, "srcset", isDark() ? (sd || sl) : (sl || sd));
      set(img, "src", isDark() ? (dark || light) : (light || dark));
      return;
    }
    const swap = v => v.replace(re, (m, name) => "kabayan-" + name + (isDark() ? "WHITE" : "") + ".webp");
    const srcset = img.getAttribute("srcset");
    if (srcset) set(img, "srcset", swap(srcset));
    const src = img.getAttribute("src");
    if (src) set(img, "src", swap(src));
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
