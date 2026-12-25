/* Kabayan service worker.
   - Halaman (HTML): ambil dari jaringan dulu; bila jaringan lambat (>4 dtk)
     atau offline, tampilkan salinan terakhir yang tersimpan.
   - CSS, JS, gambar, font: tampilkan dari simpanan perangkat agar instan,
     sambil memperbarui salinannya di latar belakang.
   - Tidak menyentuh permintaan ke situs lain, Saung Kabayan (login),
     dashboard peserta, atau file unduhan (PDF, Excel, ZIP, dll.).

   Darurat: untuk mematikan, ganti isi file ini dengan versi yang hanya
   memanggil self.registration.unregister(). */
const VERSION = "kabayan-v1";
const PAGES = VERSION + "-pages";
const ASSETS = VERSION + "-assets";
const MAX_PAGES = 40;
const MAX_ASSETS = 220;
const SKIP_PATH = /^\/(saung|saung-kabayan|dashboard-peserta)/;
const DOWNLOAD = /\.(pdf|xlsx?|xlsm|docx?|zip|rar|exe|msi|apk|mp4|mov)$/i;

const OFFLINE = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sedang offline | Kabayan</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#f5f7fb;color:#111318;text-align:center;padding:24px">
<div><p style="font-size:44px;margin:0">📡</p><h1 style="font-size:22px;margin:8px 0">Koneksi sedang terputus</h1>
<p style="margin:0 0 18px;color:#5f6b79">Halaman ini belum pernah dibuka di perangkat ini, jadi belum tersimpan.<br>Halaman yang pernah Anda buka tetap bisa dibaca.</p>
<a href="/" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#0a66ff;color:#fff;text-decoration:none;font-weight:700">Coba lagi ke Beranda</a></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (!key.startsWith(VERSION)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

const trim = async (name, max) => {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
};

const pageFirst = async (event) => {
  const req = event.request;
  const cache = await caches.open(PAGES);
  const fromNet = fetch(req).then(res => {
    if (res.ok && res.type === "basic") {
      cache.put(req, res.clone()).then(() => trim(PAGES, MAX_PAGES));
    }
    return res;
  });
  /* Jaringan lambat: setelah 4 detik pakai salinan tersimpan bila ada. */
  const slow = new Promise(resolve => setTimeout(async () => resolve(await cache.match(req, { ignoreSearch: true })), 4000));
  try {
    const res = await Promise.race([fromNet, slow.then(r => r || fromNet)]);
    event.waitUntil(fromNet.catch(() => {}));
    return res;
  } catch (e) {
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    return new Response(OFFLINE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};

const assetSWR = async (event) => {
  const req = event.request;
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(req);
  const fromNet = fetch(req).then(res => {
    if (res.ok && res.type === "basic") {
      cache.put(req, res.clone()).then(() => trim(ASSETS, MAX_ASSETS));
    }
    return res;
  });
  if (cached) {
    event.waitUntil(fromNet.catch(() => {}));
    return cached;
  }
  return fromNet;
};

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (SKIP_PATH.test(url.pathname) || DOWNLOAD.test(url.pathname) || url.pathname === "/sw.js") return;

  if (req.mode === "navigate") {
    event.respondWith(pageFirst(event));
    return;
  }
  if (["style", "script", "image", "font"].includes(req.destination)) {
    event.respondWith(assetSWR(event));
  }
});
