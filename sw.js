// Keeps the tracker working without internet.
// The page itself: newest version from the network first, the saved copy when offline or after 3 seconds of waiting.
// Fonts and icons: the saved copy first. Change the number in CACHE when a font or an icon changes.
const CACHE = "attendance-1";
const FILES = ["./", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "fonts/geist-mono.woff2", "fonts/orbitron.woff2"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("attendance-") && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    const net = fetch(r).then(async a => { if (a.ok) await (await caches.open(CACHE)).put("./", a.clone()); return a; });
    const saved = () => caches.open(CACHE).then(c => c.match("./"));
    e.waitUntil(net.catch(() => {}));
    e.respondWith(Promise.race([net, new Promise(done => setTimeout(done, 3000))]).catch(() => {}).then(async a => a || await saved() || net));
  } else e.respondWith(caches.open(CACHE).then(c => c.match(r)).then(a => a || fetch(r)));
});
