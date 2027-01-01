const CACHE_PREFIX = 'kiveliq-'
const SHELL_CACHE = `${CACHE_PREFIX}shell-v3`
const DATA_CACHE = `${CACHE_PREFIX}data-v1`

const SCOPE_URL = new URL(self.registration.scope)
const APP_SHELL_URL = new URL('./index.html', SCOPE_URL).toString()
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './trail.svg'
]

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE)
    const requests = SHELL.map(path => new Request(new URL(path, SCOPE_URL), { cache: 'reload' }))
    await cache.addAll(requests)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const currentCaches = new Set([SHELL_CACHE, DATA_CACHE])
    const cacheNames = await caches.keys()

    await Promise.all(cacheNames
      .filter(name => name.startsWith(CACHE_PREFIX) && !currentCaches.has(name))
      .map(name => caches.delete(name)))

    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== SCOPE_URL.origin || !url.pathname.startsWith(SCOPE_URL.pathname)) return

  const isListingsRequest = url.pathname.endsWith('/listings.json')
  event.respondWith(networkFirst(
    event,
    isListingsRequest ? DATA_CACHE : SHELL_CACHE,
    isListingsRequest,
    request.mode === 'navigate' ? APP_SHELL_URL : null
  ))
})

async function networkFirst(event, cacheName, bypassHttpCache, fallbackUrl) {
  const { request } = event
  let networkResponse
  let networkError

  try {
    const networkRequest = bypassHttpCache
      ? new Request(request, { cache: 'no-store' })
      : request
    networkResponse = await fetch(networkRequest)

    if (networkResponse.ok) {
      event.waitUntil(storeSuccessfulResponse(cacheName, request, networkResponse.clone()))
      return networkResponse
    }
  } catch (error) {
    networkError = error
  }

  const cache = await caches.open(cacheName)
  const cachedResponse = await cache.match(request)
  if (cachedResponse) return cachedResponse

  if (fallbackUrl) {
    const appShell = await cache.match(fallbackUrl)
    if (appShell) return appShell
  }

  if (networkResponse) return networkResponse
  throw networkError || new TypeError('Network request failed and no cached response is available.')
}

async function storeSuccessfulResponse(cacheName, request, response) {
  if (!response.ok) return

  try {
    const cache = await caches.open(cacheName)
    await cache.put(request, response)
  } catch (error) {
    // A cache write failure must not prevent the live response from reaching the page.
    console.warn('Kiveliq could not update its offline cache.', error)
  }
}
