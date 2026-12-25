/* Kabayan: daftar isi melayang untuk artikel di layar kecil (≤960px).
   Di layar besar, daftar isi sudah menempel di samping. Di ponsel/tablet,
   daftar isi ada di atas artikel sehingga tidak terlihat saat membaca.
   Skrip ini menampilkan tombol kecil di bawah layar: "Bagian 05/11 · judul",
   dan bila diketuk membuka daftar isi lengkap. Mengikuti tautan aktif yang
   sudah diatur oleh skrip daftar isi bawaan layout (#articleToc a.is-active). */
(() => {
  const toc = document.getElementById("articleToc");
  if (!toc || !window.matchMedia) return;
  const mq = window.matchMedia("(max-width: 960px)");

  const css = `
  .ktm{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:60;translate:-50% 0;display:flex;align-items:center;gap:10px;max-width:min(520px,calc(100vw - 28px));padding:8px 14px 8px 8px;border:1px solid rgba(17,24,39,.1);border-radius:999px;background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 12px 34px rgba(16,24,40,.16);color:#111318;font:600 13px/1.2 Inter,system-ui,sans-serif;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;transform:translateY(12px)}
  .ktm.is-on{opacity:1;pointer-events:auto;transform:none}
  .ktm-n{flex:none;display:grid;place-items:center;min-width:42px;height:30px;padding:0 8px;border-radius:999px;background:#0a66ff;color:#fff;font-size:11px;font-weight:800;letter-spacing:.04em}
  .ktm-t{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .ktm-i{flex:none;margin-left:2px;color:#0a66ff;font-size:14px}
  .ktm-sheet{position:fixed;inset:0;z-index:70;display:none}
  .ktm-sheet.is-open{display:block}
  .ktm-bg{position:absolute;inset:0;background:rgba(9,13,20,.45);animation:ktmFade .2s ease}
  .ktm-panel{position:absolute;left:0;right:0;bottom:0;max-height:min(72vh,620px);overflow:auto;padding:10px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:24px 24px 0 0;background:#fff;box-shadow:0 -18px 50px rgba(0,0,0,.2);animation:ktmUp .26s cubic-bezier(.2,.7,.2,1)}
  .ktm-grip{width:42px;height:5px;margin:0 auto 12px;border-radius:9px;background:#d8dee8}
  .ktm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
  .ktm-head b{font-size:12px;font-weight:800;letter-spacing:.12em;color:#0a66ff}
  .ktm-close{border:0;background:#f0f3f8;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer;color:#333}
  .ktm-list a{display:flex;gap:12px;padding:12px 4px;border-bottom:1px solid #eef1f5;color:#2a313c;text-decoration:none;font-size:15px;line-height:1.35}
  .ktm-list a span{flex:none;width:24px;color:#8a94a3;font-size:12px;font-weight:800;padding-top:2px}
  .ktm-list a.is-active{color:#0a4fd1;font-weight:700}.ktm-list a.is-active span{color:#0a66ff}
  .ktm:focus-visible,.ktm-close:focus-visible,.ktm-list a:focus-visible{outline:3px solid rgba(10,102,255,.4);outline-offset:2px}
  @keyframes ktmUp{from{transform:translateY(30px);opacity:0}}
  @keyframes ktmFade{from{opacity:0}}
  @media (prefers-reduced-motion:reduce){.ktm,.ktm-bg,.ktm-panel{transition:none;animation:none}}
  @media print{.ktm,.ktm-sheet{display:none!important}}
  :root[data-theme="dark"] .ktm{border-color:rgba(255,255,255,.12);background:rgba(22,28,38,.88);color:#eef2f8}
  :root[data-theme="dark"] .ktm-n{background:#5b9bff;color:#0b1220}
  :root[data-theme="dark"] .ktm-i{color:#83b5ff}
  :root[data-theme="dark"] .ktm-panel{background:#151c27}
  :root[data-theme="dark"] .ktm-grip{background:#334055}
  :root[data-theme="dark"] .ktm-close{background:#222c3b;color:#dfe6f0}
  :root[data-theme="dark"] .ktm-list a{border-bottom-color:#243042;color:#c9d3e1}
  :root[data-theme="dark"] .ktm-list a.is-active{color:#a9c8ff}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const pill = document.createElement("button");
  pill.type = "button"; pill.className = "ktm";
  pill.setAttribute("aria-haspopup", "dialog");
  pill.innerHTML = '<span class="ktm-n">01/01</span><span class="ktm-t"></span><span class="ktm-i" aria-hidden="true">☰</span>';
  const sheet = document.createElement("div");
  sheet.className = "ktm-sheet";
  sheet.innerHTML = '<div class="ktm-bg"></div><div class="ktm-panel" role="dialog" aria-modal="true" aria-label="Daftar isi artikel"><div class="ktm-grip"></div><div class="ktm-head"><b>DALAM ARTIKEL INI</b><button class="ktm-close" type="button" aria-label="Tutup daftar isi">✕</button></div><nav class="ktm-list"></nav></div>';
  document.body.append(pill, sheet);
  const list = sheet.querySelector(".ktm-list");

  const links = () => [...toc.querySelectorAll("a[href^='#']")];
  const label = a => (a.textContent || "").replace(/^\s*\d+\s*/, "").trim();
  const pad = n => String(n).padStart(2, "0");

  const update = () => {
    const ls = links();
    if (!ls.length) return;
    let i = ls.findIndex(a => a.classList.contains("is-active") || a.classList.contains("active"));
    if (i < 0) i = 0;
    pill.querySelector(".ktm-n").textContent = pad(i + 1) + "/" + pad(ls.length);
    pill.querySelector(".ktm-t").textContent = label(ls[i]);
    pill.setAttribute("aria-label", "Daftar isi. Bagian " + (i + 1) + " dari " + ls.length + ": " + label(ls[i]));
  };

  /* Tampil hanya saat sedang membaca isi artikel: setelah daftar isi bawaan
     lewat dari layar, dan sebelum bagian penutup. */
  const body = document.getElementById("articleContent") || toc.closest("article") || document.body;
  let tocVisible = true, inArticle = false;
  const sync = () => pill.classList.toggle("is-on", mq.matches && !tocVisible && inArticle && !sheet.classList.contains("is-open"));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => { tocVisible = es[0].isIntersecting; sync(); }).observe(toc);
    new IntersectionObserver(es => { inArticle = es[0].isIntersecting; sync(); }, { rootMargin: "-30% 0px -30% 0px" }).observe(body);
  }
  mq.addEventListener ? mq.addEventListener("change", sync) : mq.addListener(sync);

  new MutationObserver(update).observe(toc, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
  update();

  let lastFocus = null;
  const open = () => {
    const ls = links();
    list.innerHTML = "";
    ls.forEach((a, i) => {
      const x = document.createElement("a");
      x.href = a.getAttribute("href");
      x.innerHTML = '<span>' + pad(i + 1) + '</span>';
      x.append(document.createTextNode(label(a)));
      if (a.classList.contains("is-active") || a.classList.contains("active")) x.classList.add("is-active");
      list.appendChild(x);
    });
    lastFocus = document.activeElement;
    sheet.classList.add("is-open"); sync();
    const act = list.querySelector(".is-active") || list.querySelector("a");
    if (act) { act.scrollIntoView({ block: "center" }); act.focus({ preventScroll: true }); }
  };
  const close = () => { sheet.classList.remove("is-open"); sync(); if (lastFocus) lastFocus.focus({ preventScroll: true }); };
  pill.addEventListener("click", open);
  sheet.querySelector(".ktm-bg").addEventListener("click", close);
  sheet.querySelector(".ktm-close").addEventListener("click", close);
  list.addEventListener("click", e => { if (e.target.closest("a")) { sheet.classList.remove("is-open"); sync(); } });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet.classList.contains("is-open")) close(); });
})();
