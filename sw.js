// 一度開けばオフラインでも使えるように、公開するファイルを端末に保存する

const PREFIX = 'shabelog-';
// ASSETS の中身から決まる版。npm run update-sw で更新する
const VERSION = 'ea0c979760f9';
const CACHE = PREFIX + VERSION;
const ASSETS = [
    './',
    './style.css',
    './themes.js',
    './script.js',
    './manifest.json',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE)
            // ブラウザが持つ古い写しではなく、サーバーの最新を保存する
            .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            // 同じドメインの別アプリの保存は消さない
            .then(keys => Promise.all(keys
                .filter(key => key.startsWith(PREFIX) && key !== CACHE)
                .map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    event.respondWith(
        caches.open(CACHE)
            .then(cache => cache.match(event.request, { ignoreSearch: true }))
            .then(cached => cached || fetch(event.request))
    );
});
