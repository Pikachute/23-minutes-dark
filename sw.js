/* Made by tests/package.js. Keeps a full copy of the game on the device so it runs with no signal. */
const CACHE = 'dark23-7f61614898', FILES = ["./","index.html","manifest.webmanifest","css/game.css","js/audio.js","js/cast.js","js/engine.js","js/story.js","js/world-kit.js","js/world.js","lib/CopyShader.js","lib/EffectComposer.js","lib/LuminosityHighPassShader.js","lib/Reflector.js","lib/RenderPass.js","lib/ShaderPass.js","lib/three.min.js","lib/UnrealBloomPass.js","fonts/fonts.css","fonts/LibreCaslonDisplay-1.woff2","fonts/LibreCaslonText-2.woff2","fonts/LibreCaslonText-3.woff2","fonts/LibreCaslonText-4.woff2","fonts/PublicSans-5.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dark23-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
