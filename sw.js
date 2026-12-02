// Lumora service worker: offline support and self-updating.
//
// How updates work: every release changes VERSION below. Browsers re-check this file
// in the background; when its bytes change, the new worker downloads the complete new
// version into a fresh cache while the current one keeps running. The page is then
// told an update is ready and switches over (immediately when idle, or when the user
// agrees if they have work open). Old caches are deleted afterwards.

const VERSION = '1.6.0';
const CACHE = `lumora-${VERSION}`;

// Everything the app needs to run offline. `npm test` checks this list is complete.
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/geo/LICENSE.txt',
  './assets/geo/countries-110m.json',
  './assets/geo/us-states-albers.json',
  './assets/logo-32.png',
  './assets/logo-64.png',
  './assets/logo-192.png',
  './assets/logo-512.png',
  './src/app.js',
  './src/version.js',
  './src/worker.js',
  './src/core/analyses-more.js',
  './src/core/analyses.js',
  './src/core/ask.js',
  './src/core/challenges.js',
  './src/core/chartspec.js',
  './src/core/clean.js',
  './src/core/codegen.js',
  './src/core/combine.js',
  './src/core/csv.js',
  './src/core/drivers.js',
  './src/core/encoding.js',
  './src/core/forecast.js',
  './src/core/formula.js',
  './src/core/geo.js',
  './src/core/goals.js',
  './src/core/forms.js',
  './src/core/health.js',
  './src/core/holidays.js',
  './src/core/infer.js',
  './src/core/insights.js',
  './src/core/learn.js',
  './src/core/links.js',
  './src/core/overview.js',
  './src/core/pack.js',
  './src/core/palette.js',
  './src/core/project.js',
  './src/core/recipe.js',
  './src/core/route.js',
  './src/core/samples.js',
  './src/core/sharelink.js',
  './src/core/significance.js',
  './src/core/stats.js',
  './src/core/templates.js',
  './src/core/story.js',
  './src/core/transform.js',
  './src/core/versions.js',
  './src/core/crypto.js',
  './src/core/dictionary.js',
  './src/core/backup.js',
  './src/core/i18n.js',
  './src/core/xlsx.js',
  './src/core/xlsxwrite.js',
  './src/ui/analyses-ui.js',
  './src/ui/charts.js',
  './src/ui/dom.js',
  './src/ui/export.js',
  './src/ui/forms-ui.js',
  './src/ui/loader.js',
  './src/ui/native.js',
  './src/ui/storage.js',
  './src/ui/updates.js',
  './src/vendor/qrcode.js',
];

self.addEventListener('install', (event) => {
  // `cache: 'reload'` skips the browser's HTTP cache so we never store a stale file.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_FILES.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lumora-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'GET_VERSION') event.source?.postMessage({ type: 'VERSION', version: VERSION });
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Page loads (including ?sample=… links) always get this version's index.html.
    if (request.mode === 'navigate') {
      return (await cache.match('./index.html')) ?? fetch(request);
    }
    return (await cache.match(request, { ignoreSearch: true })) ?? fetch(request);
  })());
});
