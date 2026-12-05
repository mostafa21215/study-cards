/* Service worker: التطبيق يفتح من غير نت، والتحديث يوصل أول ما يبقى فيه نت. */
const VERSION = 'b8fc37d9eb90';
const CACHE = 'cards-' + VERSION;
const SHELL = [
    './',
    './index.html',
    './app.js',
    './app.css',
    './kit.css',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png',
    './icon-maskable-512.png',
    './apple-touch-icon-180.png',
    './favicon-64.png',
    './GT-America-Standard-Regular.woff2',
    './GT-America-Standard-Medium.woff2',
    './GT-America-Standard-Bold.woff2',
    './SeasonMix-Regular.woff2',
    './SeasonMix-Medium.woff2'
];

self.addEventListener('install', (e) => {
    e.waitUntil((async () => {
        const c = await caches.open(CACHE);
        await c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (e) => {
    e.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        e.respondWith((async () => {
            try {
                const fresh = await fetch(req);
                const c = await caches.open(CACHE);
                c.put('./index.html', fresh.clone());
                return fresh;
            } catch (err) {
                const c = await caches.open(CACHE);
                return (await c.match('./index.html')) || Response.error();
            }
        })());
        return;
    }

    e.respondWith((async () => {
        const c = await caches.open(CACHE);
        const hit = await c.match(req, { ignoreSearch: true });
        if (hit) return hit;
        const res = await fetch(req);
        if (res && res.status === 200) c.put(req, res.clone());
        return res;
    })());
});
