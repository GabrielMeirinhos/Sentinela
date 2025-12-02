const CACHE_NAME = 'sentinela-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/mqtt.html',
  '/backend.html',
  '/styles.css',
  '/login.js',
  '/mqtt.js',
  '/backend.js',
  '/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
