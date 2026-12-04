/* PWA: manifest, service worker, ikon. Publik (tanpa login) agar app bisa dipasang ke HP. */
const ICON =
  'iVBORw0KGgoAAAANSUhEUgAAAMAAAADABAMAAACg8nE0AAAAD1BMVEX////j4+NMTEwREREFBQW/dG1XAAADIUlEQVR42u2ZsW7bMBCGfypFkSwiqU7N4oh+gKbpEzTPn2btFFruXvGkpV6i6yAZaYHIDGWxQ3FaDAcxPx7JI+8T1RfkfQoIQAACEIAABCAAAQhAAAIQgAAEIAABCEAAAlgFoExegGVaBfFu5u/mKXS20tkiUH5H3Pp8Q1TuAGBocgHU1Pc2F0DT+MldpkkeCADUzc5/JQCw0XaYkgABAFA5' +
  '/jGO2BPFAB90CkCN7dlu6lj5EI2A7ikx0QyKTTmtIo4PNe+TJplQ1Kg6D1YAVMiwVbjCbpigGBgp6wIMoGpT0svX2KN0YgReF93u2HYfJ1iTsorYNsNe6wdgGpy76J5RpeWBBfz9TwB2/F3vYoCQlsm9ocG3LynMYeVJ5hrwBBSbXNt1ZQBAOcoFoDsDqGqT78jsHUHVIR+AC3fO1MYB67QupaMABPBvALOZbE+dIisAlA+wFWcDqGcPBPpMef2g3efzg7Hr3mQCHIvxYZ9pDvTRD4KOKC3TIsC4PpUL4ZYA' +
  'qGFWB6tFEUzltOvMqFD622w/owvtRCarjSbQi1G9HistmmSCqlFRS2NxeqKRqCbORVDVxqod3mw4yX5g+2pT0tT2KcnUCyPw2nX+6Acn3ooUZskqYtvwXoOOftDP16jFsjyw4LAZ6OgHXLiVE60z1DbPGf1AGbBvMvoBOwMGkM8P+hoA1vCDi+sZ8CWurq8PGf3AZT70EaTwEoAA/gM/UCZ+mJzlB4PP+zKkfCQouqVc27V5JACH4jLXJLcEa8Er+MHrESh/qLY1iC8u88xBScoxbbmZ/CB+gRBS/aDShOCa' +
  '0Q9gYtdF87XfnB9YAnD0A+zi69Ukaqwe+9URAOhdfIhMoh/89f8UX0y6W7YXnXV1cNIPphRWjIjiLNwquNN/NGzixa+qk/zAgDSAkgpDAPr4PZpK9YP2E71cDrGLRmAoaau4Cr+Kj1fvvx+24/d4jXpIFhDPaEnpTOcBu4b9W14UnOkHxU22E40dQmerjGcybQOUpoxlS1BmlaqiwGIDltJRAAIQgAAEIAABCEAAAhCAAAQgAAEIQAACyPD8BmLCFGdyWH86AAAAAElFTkSuQmCC';

const MANIFEST = JSON.stringify({
  name: 'Ruang Kerja Task',
  short_name: 'Task',
  lang: 'id',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#f8f8f6',
  theme_color: '#111111',
  icons: [{ src: '/icons/app.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }]
});

const SW = `
const V = 'rkt-v1';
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
  if (p === '/icons/app.png') {
    const b = atob(ICON), a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new Response(a, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  }
  return null;
}
