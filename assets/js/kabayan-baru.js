/* Kabayan: label "Baru" untuk Hot News dan artikel yang terbit sejak
   kunjungan terakhir pengunjung. Semua data hanya disimpan di perangkat
   pengunjung (localStorage), tidak dikirim ke mana pun.

   Pemakaian:
   - Item daftar: beri atribut data-baru="hotnews|artikel" dan data-date="YYYY-MM-DD"
     (opsional data-url bila item bukan <a>).
   - Halaman daftar yang "menandai sudah dilihat": <body data-baru-lihat="hotnews">.
   - Halaman isi (satu tulisan): <body data-baru-baca> menandai tulisan ini sudah dibaca.

   Aturan:
   - Kunjungan pertama: tulisan 7 hari terakhir dianggap baru.
   - Berikutnya: tulisan bertanggal setelah kunjungan terakhir ke halaman daftarnya.
   - Tulisan yang sudah dibuka tidak lagi diberi label.
   - Label tetap sama selama satu sesi, jadi tidak hilang saat halaman dimuat ulang. */
(() => {
  const ls = (() => { try { const s = window.localStorage; s.setItem("kb-t", "1"); s.removeItem("kb-t"); return s; } catch (e) { return null; } })();
  if (!ls) return;
  let ss = null; try { ss = window.sessionStorage; } catch (e) {}

  const pad = n => String(n).padStart(2, "0");
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const norm = u => { try { return new URL(u, location.href).pathname.replace(/index\.html$/, "").replace(/\/$/, ""); } catch (e) { return u; } };

  const READ = "kb-baca";
  const read = (() => { try { return new Set(JSON.parse(ls.getItem(READ) || "[]")); } catch (e) { return new Set(); } })();
  const saveRead = () => { try { ls.setItem(READ, JSON.stringify([...read].slice(-200))); } catch (e) {} };

  const body = document.body;
  if (body && body.hasAttribute("data-baru-baca")) { read.add(norm(location.href)); saveRead(); }

  /* Batas "baru" per bagian, dikunci per sesi. */
  const since = key => {
    const sk = "kb-sejak-" + key;
    let v = ss && ss.getItem(sk);
    if (!v) {
      v = ls.getItem("kb-lihat-" + key) || "first:" + daysAgo(7);
      if (ss) ss.setItem(sk, v);
    }
    return v;
  };
  const isNew = (key, date) => {
    const v = since(key);
    return v.startsWith("first:") ? date >= v.slice(6) : date > v;
  };

  const SLOT_END = "time, .latest-date";            /* label di belakang tanggal */
  const SLOT_START = ".article-card-top, .featured-meta"; /* label di depan */
  document.querySelectorAll("[data-baru][data-date]").forEach(el => {
    const key = el.getAttribute("data-baru"), date = el.getAttribute("data-date");
    const url = el.getAttribute("data-url") || el.getAttribute("href") || (el.querySelector("a[href]") || {}).href;
    if (!date || !isNew(key, date) || (url && read.has(norm(url)))) return;
    if (el.querySelector(".kb-baru")) return;
    const tag = document.createElement("span");
    tag.className = "kb-baru";
    tag.textContent = "Baru";
    const end = el.querySelector(SLOT_END), start = el.querySelector(SLOT_START);
    if (start) start.prepend(tag);
    else if (end) end.append(tag);
    else el.prepend(tag);
    el.classList.add("is-baru");
  });

  /* Tandai bagian ini sudah dilihat (berlaku mulai kunjungan berikutnya). */
  const seen = body && body.getAttribute("data-baru-lihat");
  if (seen) seen.split(/\s+/).forEach(k => { since(k); ls.setItem("kb-lihat-" + k, today()); });

  /* Saat tulisan diklik, catat sebagai sudah dibaca. */
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-baru] a[href], a[data-baru][href]");
    if (a) { read.add(norm(a.href)); saveRead(); }
  }, true);

  if (!document.getElementById("kb-baru-style")) {
    const st = document.createElement("style");
    st.id = "kb-baru-style";
    st.textContent = ".kb-baru{display:inline-flex;align-items:center;gap:4px;width:max-content;padding:2px 8px 2px 7px;border-radius:999px;background:#e2473c;color:#fff;font-size:10px;font-weight:800;letter-spacing:.06em;line-height:1.5;text-transform:uppercase;vertical-align:middle}" +
      ".kb-baru::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.9}" +
      "time:has(.kb-baru),.latest-date:has(.kb-baru){display:inline-flex!important;align-items:center;gap:8px;flex-wrap:wrap}" +
      "time .kb-baru,.latest-date .kb-baru{font-size:9px;padding:1px 7px 1px 6px}" +
      ".featured-meta .kb-baru,.article-card-top .kb-baru{margin-right:6px}" +
      ":root[data-theme='dark'] .kb-baru{background:#ff6b5f;color:#1a0d0b}";
    document.head.appendChild(st);
  }
})();
