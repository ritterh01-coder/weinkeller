// Weinkeller Offline-Speicher, Version 1c53fb9fd05a
const C = 'weinkeller-1c53fb9fd05a';
const KERN = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'data.enc'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(KERN))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // Netz zuerst (neue Noten), sonst Speicher
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true})));
  } else if (u.host.endsWith('fonts.googleapis.com') || u.host.endsWith('fonts.gstatic.com') || u.host === 'cdnjs.cloudflare.com') {
    e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; })));
  }
});
