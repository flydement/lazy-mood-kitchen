/**
 * 一锅治愈所 · Lazy Mood Kitchen Service Worker（v8.0）
 * - 静态图片资源（assets/*.jpg）：缓存优先，离线秒开
 * - HTML / CSS / JS：网络优先、失败回退缓存，确保 GitHub Pages 升级即时生效且厨房断网可用
 */

const CACHE_NAME = 'lazy-mood-kitchen-v8.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/main.css',
  './src/main.js',
  './src/ui/icons.js',
  './src/data/catalog.js',
  './src/data/recipesExtra.js',
  './src/data/recipesV5.js',
  './src/data/recipesV6.js',
  './src/data/recipesV7.js',
  './src/data/recipesV8.js',
  './src/data/sauces.js',
  './src/engine/matcher.js',
  './src/audio/kitchenAudio.js',
  './src/canvas/recipeCard.js',
  './src/store/storage.js',
  './assets/dish_baked_rice.jpg',
  './assets/dish_hot_soup.jpg',
  './assets/dish_microwave_egg.jpg',
  './assets/dish_noodle_bowl.jpg',
  './assets/dish_onepot_rice.jpg',
  './assets/dish_pan_fried.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 图片采用缓存优先
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((resp) => {
            if (resp && resp.ok) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return resp;
          })
      )
    );
    return;
  }

  // 代码与页面采用网络优先，断网回退缓存
  event.respondWith(
    fetch(request)
      .then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
  );
});
