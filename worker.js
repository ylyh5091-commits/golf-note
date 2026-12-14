// Always the newest files when the server answers; the last ones kept here when it does not.
const KEPT = 'golf-note-files';
const FILES = ['./', 'app.webmanifest', 'icon.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(KEPT).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const kept = await caches.open(KEPT);
    try {
      const answer = await fetch(e.request);
      if (answer.ok) await kept.put(e.request, answer.clone());
      return answer;
    } catch {
      return (await kept.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === 'navigate' ? await kept.match('./') : undefined) ?? Response.error();
    }
  })());
});
