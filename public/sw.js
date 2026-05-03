const CACHE = 'luxora-v4'
const STATIC = ['/', '/hotels', '/map', '/bookings', '/wishlist']

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => {
        // Only cache in production, not dev
        return Promise.resolve()
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)

  // Skip ALL dev server requests - Vite HMR, websockets, local dev
  if (
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1' ||
    url.port === '5173' ||
    url.protocol === 'ws:' ||
    url.protocol === 'wss:' ||
    e.request.url.includes('@vite') ||
    e.request.url.includes('@react-refresh') ||
    e.request.url.includes('__vite') ||
    e.request.method !== 'GET'
  ) {
    return  // Let browser handle it normally
  }

  // Only cache in production for same-origin requests
  if (url.origin !== self.location.origin) return

  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request.clone()).then(res => {
        if (res && res.ok && res.status === 200) {
          const clone = res.clone()
          caches.open(CACHE).then(c => c.put(e.request, clone))
        }
        return res
      }).catch(() => cached || new Response('Offline', { status: 503 }))
      return cached || network
    })
  )
})

self.addEventListener('push', e => {
  const data = e.data?.json() || { title: 'Luxora', body: 'New notification' }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [100, 50, 100],
    data: { url: data.url || '/' }
  }))
})

self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(clients.openWindow(e.notification.data?.url || '/'))
})
