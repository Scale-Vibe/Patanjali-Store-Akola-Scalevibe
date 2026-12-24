/* Patanjali Store, Akola (MH) — Customer Service Worker (single worker for this scope)
 * Handles FCM data-only background pushes, notification clicks, and PWA installability.
 * No sensitive data in lock-screen payloads. Zero emojis.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Lightweight fetch passthrough so the app is installable without caching stale API/catalog data.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(fetch(req));
});

// Data-only FCM push handler: always draws exactly ONE notification with our own icons.
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = {};
  }
  const d = payload.data || payload || {};
  const title = String(d.title || 'Patanjali Store, Akola (MH)');
  const body = String(d.body || 'Aapke order ka naya update aaya hai.');
  const tag = String(d.tag || ('order-' + (d.type || 'update')));
  const url = String(d.url || './#track');

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: './akolacustomer.png',
      badge: './akolawhite.png',
      tag: tag,
      renotify: false,
      data: { url: url, type: d.type || '' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL((event.notification.data && event.notification.data.url) || './#track', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      for (let i = 0; i < clientsList.length; i++) {
        const c = clientsList[i];
        if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
          c.postMessage({ type: 'OPEN_TRACK' });
          return c.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
