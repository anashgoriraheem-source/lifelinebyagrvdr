/// <reference lib="webworker" />

/**
 * Service worker for Lifeline PWA offline-first capability.
 * Caches critical medical content for offline access.
 *
 * This is registered in index.html via the Netlify Start plugin or
 * can be used with Workbox for more advanced caching strategies.
 */

const CACHE_NAME = 'lifeline-v1'

const sw = self as unknown as ServiceWorkerGlobalScope
const OFFLINE_URL = '/offline'

// Critical content to cache for offline access
const OFFLINE_URLS = [
  '/',
  '/monitor',
  '/contacts',
  '/offline',
  // First-aid guides (HTML will be generated from the guides)
  // Emergency numbers
  // Academy content will be added later
]

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS)
    }).catch((err) => {
      console.error('Failed to cache offline URLs:', err)
    })
  )
})

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key)
          }
        })
      )
    })
  )
})

sw.addEventListener('fetch', (event) => {
  // Don't cache API routes or third-party requests
  if (event.request.url.includes('/api/') ||
      event.request.url.includes('https://') ||
      event.request.url.includes('http://')) {
    // For API requests, use network-first
    if (event.request.url.includes('/api/')) {
      event.respondWith(
        fetch(event.request).catch(() => {
          return new Response(JSON.stringify({ error: 'Network unavailable' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          })
        })
      )
    }
    return
  }

  // For navigation requests, use cache-first with network fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((response) => {
        // Cache the response for offline use
        const responseClone = response.clone()
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone).catch(() => {
            // Ignore cache errors in offline fallback
          })
        })
        return response
      }).catch(() => {
        // If network fails, try cache
        return caches.match(OFFLINE_URL).then((cached) => {
          return cached || new Response('Lifeline is offline. Some features may not be available.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain' }
          })
        })
      })
    )
    return
  }

  // For other requests, cache-first strategy
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse
      }
      return fetch(event.request).then((networkResponse) => {
        // Don't cache non-GET requests
        if (event.request.method !== 'GET') {
          return networkResponse
        }
        // Clone and cache
        const responseClone = networkResponse.clone()
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone).catch(() => {
            // Ignore cache errors
          })
        })
        return networkResponse
      }).catch(() => {
        // Final fallback to offline page
        return caches.match(OFFLINE_URL).then((cached) => cached || new Response('Offline', { status: 503 }))
      })
    })
  )
})