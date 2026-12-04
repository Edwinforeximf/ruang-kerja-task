/* PWA: manifest, service worker, ikon. Publik (tanpa login) agar app bisa dipasang ke HP. */
const ICON =
  'iVBORw0KGgoAAAANSUhEUgAAAMAAAADABAMAAACg8nE0AAAAD1BMVEX////9/f7h4Og+OmodGFAl7WPhAAAEiUlEQVR42u2azXLjNgzHATkzWx/WJNS9dPYSObeeuskTdKav32T3ASLZxz1EpLyHpj0YPay7iW1+gBQ9k85Qh4yTcfjTHwAhABT+AZe9GqiACqiACqiACqiACqiACqiACqiACqgA4XUl/ypbAwaAADVdAGAMD98/AGCHpMsCeBgtEAB//9lDS11JwDhukNj8pwAIxpFbXQww3v9Y/mAvIOjtWpcB8NAfL39AjPYTlQhT7nsy1uF1XD2YEgAzkHsdnlYPdj5gvCffffK0urdzAYH1ZYQIgEcK2ZmnlZkXRY9bDt/AZPF6hoJxq2IxRr3NB3Cvok40ESMFTfQ0cTzQpymY+EIK9l+UIBewfsg1Ua+tJFPZ95s8wH5rQJTKsc8D9Apkl1ltcpy837IQANO36wwFo1QAALy36QD+klAO4JAOGGUhdAgkY5MBhiFBwsqmOjnBxQAA0+46UUGKi4MSGl8aTqwQ0aaZiDecBrDTdZKCRAsBsC+xewCpFgJgm2KiZAv504VbgdHJCkClmGjkdBPtrdxEhyCNVp7mOFC13AeWz/4/HqjuzexWoA0AQrTFGDjuhCu/C3AdWX8/nDhBS52cvgv82aJx7hmbRTBSE3He+ra5dCPOUkBypgvlOxfAXlpB9iVUwLYkwBVFE+etPzVCBW93XsRvZOJlsm3kCg+XD3Tu+uqNmMgW3WlXSemXoODUkfnP0z8tfi861kRdwmEBwNkYTWMhJ1uxpMKpgi8MQMwJ0xQFU1SBngegQjtZe25U0WWfB5gVRCkm2unLHlCoD5d9ZGKeAKeTPS4WAGaEKU4dlDokctb5aqEFNyEzEaHLAxIBrkCWRRGqn/Wr+Vb5KFKvBfif2SgDnH+NdrfZRYFLgToxJdlOv55jeHWSUIE++dWsO9ljR9rGHn2P1HRzFEGjTQJchX1FYJqj+wfe+h9I0mRHn+mlsFifnCiybZLyuVPBS8GyJjob2O5SotQNuGMLxn1wHLCQWoifBwQtsPsRz9a7N5GSdrLnARk4VGA988j9MHH2ZSJsdIEmMDRlmAp0maFDBd0VADwFDhU8KaRJE+BvQD0uSAM8hk5Fpvnle/DQQnWzAcGjU29hmbAPxuCpi6+2lysYH0KTNrWeWzrySDan9JaaiCOH797KtRGvHxxFqm5eXcSP2+Dhe6D0FpnIPIXXB93MAbDpp/D6yF1+h8N2HDDycoIONCehWQWCATYDUGSSivwpr0fr2VgAOpkbMfc/PsUFBMc5+w2QYyy17xMEBBXcbJUJlQMHy6lvOhOAv30WzJFwugs5aBE6CVru4TneWX78JbvDwTY+YKFdeIQRVADL/ddY9/Z8p+eMEm5gMuLuMCfZ4dpQcP2mm9llNrcBAqrdenYb2/oJqHa30SBYRG9hqQf6yRWt9E6wvgAASz38rZ/PuwHzj2B9CQCW+i97KoLe2fZXXWri1eLTBl9lVdRg8IbKvW8KpNvevIw12UDbUdGZHbbIZnjZHYS69FCQgFoDYFBf6K1lACSqr6ZXQAVUQAVUQAVUQAVUQAVUQAX8rwH/AlpvlZ2dZbiGAAAAAElFTkSuQmCC';

const MANIFEST = JSON.stringify({
  name: 'QuickPro Marketing Task',
  short_name: 'QuickPro Task',
  lang: 'id',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#f8f8f6',
  theme_color: '#1d1850',
  icons: [{ src: '/icons/qp.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }]
});

const SW = `
const V = 'rkt-v2';
const STATIC = ['/styles.css', '/app.js', '/backend.js'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || STATIC.indexOf(u.pathname) < 0) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)); }
    return res;
  }).catch(() => caches.match(r)));
});
`;

export function handlePwa(p) {
  if (p === '/manifest.webmanifest') return new Response(MANIFEST, { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
  if (p === '/sw.js') return new Response(SW, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'service-worker-allowed': '/' } });
  if (p === '/icons/qp.png' || p === '/icons/app.png') {
    const b = atob(ICON), a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new Response(a, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  }
  return null;
}
