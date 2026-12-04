/* PWA: manifest, service worker, ikon. Publik (tanpa login) agar app bisa dipasang ke HP. */
const ICON =
  'iVBORw0KGgoAAAANSUhEUgAAAMAAAADABAMAAACg8nE0AAAAElBMVEX////8/P3Bv89EQG4fGlIdGFDMH1qMAAAFXUlEQVR42u1azW7jNhCecVQgLRCRo8WiQC+O5fa0h7RpHmFfoc/ZN+gLtPF2z4Xl+FagqYb0Hnb3kEwPtjf+ESlSP6dSlyCWNJ++mSE585H4C4x7TSABJIAEkAASQAJIAAkgASSABJAAEsD/BiALe0wMQc1GDAAQUKHF0JAAjFSvmHf/ABKVxKgHA2B6XlYGUO8YcF3zrBSjBwJgquoVkhjeMQCCmk0xDUHIQuwvK0N7B+29pJYMIQhZiP0Faj6Pem1CEC7ehNiXT+c3PqH8/c239rLnOBBaLkiab2F+v1Y9XST2qSJ23lRLLdSLgc0Xlj3wdUWmDwNRf1jx3ccl/tiHga1anCxUrU13AM4r1eKB1kcyrwPuvQ7akpT3064M7NNa2udZWmrTDUBUpUJmqvxP6eaiIAIAYDfXnhnDzUAkiACA5A/SxUXmuSUBD5LZE4WJO4UCCQBI/r5LDK7CIrCNwk08AxtMAEBytzcnHd5puNxfkzlDHGPfonHVGC4GGOEhAMnXkS6K9BDYWsW5yDxFVojs8pGDAa5UlH23jyaO562JY2BriYtBpH0AjsoiW6lI+86smAxEAMBEZJGotQBAW31+9Bn2w01Emm4DJhzlpAgG9h9lAGBy7Tf5bMyh/bXWwQwMAADiz36A34/+U83rZtaYEbtPi3KRyW7CY2C3fzRGpA1yeJoKdLkkGMCuuiCINA61Zga6CwMV7iLTyUXNrzUBKNMNgUPHgdhuBC5CGXRLIsDR1RYJBeCuCKFpajoONDHjxqD5vaYsMvtq/OyL/E23ju6TaYAYZD6fVqc/zRCG1Oye708DNoNBAPYzxdmiPxlYdTxd9LEFwHzVcyQLwbjCrCY7svKrx2WAG6XHZYAjM1AzM3KQqWUcB5eOunFSwc0UR2WgCjPqBgXiDEfcoACAAA/pQAZN6g+qWztY4dX0perDVLfVfRgK0FC1o30hoJxRCk1TanDQqy8RYHZGW3fOIrUpvxDAOBdlIQ9qe6f2P4pTSApvQFCdzHF2PrUHtbdzuQjucI4mFVS2/MnqF5XBPVcFdzgH9pHElrcvlb94VIbwwgtxu62CGpiLcsYH5PO1Ky9sMIC6egeAGsQwFFTqQ/v2UW9cw0BhsJRQChsGIEKayaF9EZa4BqQxTYtCVgAAOANgPEqOfC0XjrGSRcg5BsuXbcsjbn+5N1TIBoshSLuijs51LaeH7A8x6wE2F3H20UkAcYq9Cy/JV9HNRBYDYB/du1KqaB4HkzgCbjESVW8G4iOA9rp3I26v3nnUVNemaTgAq4VnL0iV2NNFQkvPpg5uVM+6SOyTd1eUXPreJNR+XvkEeVXYXqWj2Pzet+uFm2mv2pQxX3h3rhU526uQgxtAz4uVd08XS+xa/IoBgurfB799T2GceT8dAAlqrsyR/TMs9drqLgAEAFAzr/D4++mMwFvs0h+YGoChNkB8ZP9MhFGvPaeZfHKO+g0AgE4li1MRBjd32KnD0XhtAZid7TLvCfgkAA8A8u2vTbPDCSO9eWs7Hv+53Fyt25vDz3de6c2XRSjzh1ahXF34m0PvVEGbsu0IlD5oTTqMZKX4we8g+31Ld+uf7NDcet9HKW9sr05fb0qFHvtFaXUvAFSvSkG3/XmrRtW2HiDPbx0IKJPD3q3rMbiv+bvLj5/1+Tk4+li8mVrdXwwhnkNl6KQ3I+FiHmA/ZEUjnlO1gkMIEsZ5qewwZx2BuNBUMaAG3nWGUMxKsUOd1gRinBPzindzHc6o0EOeNwUSLoq64C0D1IU+ag0HULyQAIqivQVKx6ITQAJIAAkgASSABJAAEkACSAAJIAGMef0H+Q0WzufbTpoAAAAASUVORK5CYII=';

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
