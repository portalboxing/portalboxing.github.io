// Mode offline. Berkas ini dibuat oleh site.py; jangan diubah dengan tangan.
// INTI disimpan saat dipasang, NANTI (enam lawan) diunduh diam-diam sesudahnya, KAMERA hanya kalau kamera dipakai.
const VERSI = '90f6c7aa9d';
const INTI = {
 "index.html": "87be6654175e",
 "ring3d.js": "4d033f5a2267",
 "three.module.min.js": "e2b5ee6bccd3",
 "three.core.min.js": "61ba0df005b0",
 "clips.json": "36b73652b36e",
 "sarung.bin": "cf7dd0557ae0",
 "bump.jpg": "8b4782ee9357",
 "hair.png": "520e294f8982",
 "bra.png": "12e921c74085",
 "trunk.png": "f121c401f0c9",
 "shirt.png": "5ef66c31d98a",
 "pelatih.bin": "06dba2cfff8f",
 "pelatih.jpg": "ecc6c3ea1c1c",
 "font/anton-latin-400-normal.woff2": "5868ee5347e6",
 "font/barlow-latin-500-normal.woff2": "2bb52fb4fc06",
 "font/barlow-latin-600-normal.woff2": "87bea23eaaae",
 "font/barlow-latin-700-normal.woff2": "988f33884418",
 "manifest.webmanifest": "a03f05ed2eb8",
 "ikon/ikon-192.png": "1210962976d0",
 "ikon/ikon-512.png": "7669b90101a4",
 "ikon/favicon.png": "89cae12559c9"
};
const NANTI = {
 "bagas.bin": "fe2bca528e03",
 "bagas.jpg": "6430ff5eb256",
 "raka.bin": "ee9ba9c24c18",
 "raka.jpg": "2a6fa8c8fb76",
 "togar.bin": "7e061495a2fd",
 "togar.jpg": "b0b5fe5e798e",
 "kenji.bin": "cc40d54f099f",
 "kenji.jpg": "6e3a6692ec23",
 "diego.bin": "a39c4fcf9728",
 "diego.jpg": "68f198a19ffd",
 "sari.bin": "66694a3efa29",
 "sari.jpg": "dbbb23fb5693"
};
const KAMERA = {
 "pose-worker.js": "4d0b5b15fd2e",
 "vision.js": "de6e7d53d322",
 "vision_wasm.js": "4a97e2520ba5",
 "pose.wasm": "f00ec4731faa",
 "pose.task": "59929e1d1ee9"
};
const SEMUA = { ...INTI, ...NANTI, ...KAMERA };
const SIMPAN = 'sb-' + VERSI;
const alamat = f => new URL(f, self.registration.scope).href;
const kunci = f => alamat(f) + '?h=' + SEMUA[f];
// berkas yang tidak berubah disalin dari simpanan lama, jadi pembaruan hanya mengunduh yang baru
const ambil = async (c, f) => {
  if (await c.match(kunci(f))) return;
  const lama = await caches.match(kunci(f));
  if (lama) return c.put(kunci(f), lama);
  const r = await fetch(alamat(f), { cache: 'no-cache' });
  if (!r.ok) throw Error(f + ' ' + r.status);
  await c.put(kunci(f), r);
};
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SIMPAN);
  await Promise.all(Object.keys(INTI).map(f => ambil(c, f)));
  for (const f of Object.keys({ ...NANTI, ...KAMERA })) { const l = await caches.match(kunci(f)); if (l) await c.put(kunci(f), l); }
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sb-') && k !== SIMPAN) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => {
  if (e.data === 'pakai') self.skipWaiting();
  if (e.data === 'lengkapi') e.waitUntil((async () => { const c = await caches.open(SIMPAN); for (const f of Object.keys(NANTI)) try { await ambil(c, f); } catch (x) { return; } })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), dasar = self.registration.scope;
  if (e.request.method !== 'GET' || !u.href.startsWith(dasar)) return;
  const f = u.href.slice(dasar.length).split(/[?#]/)[0] || 'index.html';
  if (!(f in SEMUA)) return;
  e.respondWith((async () => {
    const c = await caches.open(SIMPAN), ada = await c.match(kunci(f));
    if (ada) return ada;
    const r = await fetch(e.request);
    if (r.ok && r.status === 200) e.waitUntil(c.put(kunci(f), r.clone()));
    return r;
  })());
});
